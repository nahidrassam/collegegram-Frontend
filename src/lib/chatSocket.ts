import { getToken } from "./auth";
import type { SendMessageRequest, SendMessageResponse } from "@/types/message";

export type ChatConnectionStatus = "connecting" | "connected" | "disconnected";

export function connectChatSocket(options: {
  onStatus: (status: ChatConnectionStatus) => void;
  onSync: (otherUserId?: number) => void;
}) {
  let socket: WebSocket;
  let stopped = false;
  let ready = false;
  let attempts = 0;
  let reconnectTimer: ReturnType<typeof setTimeout>;
  const pending = new Map<string, {
    resolve: (response: SendMessageResponse) => void;
    reject: (error: Error) => void;
    timer: ReturnType<typeof setTimeout>;
  }>();

  function connect() {
    const token = getToken();
    if (stopped || !token) return;
    options.onStatus("connecting");
    const url = new URL("/api/chat/ws", window.location.origin);
    url.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    socket = new WebSocket(url);
    socket.onopen = () => {
      if (stopped) socket.close();
      else socket.send(JSON.stringify({ event: "authenticate", token }));
    };
    socket.onmessage = (event) => {
      let data;
      try { data = JSON.parse(event.data); } catch { return; }
      if (data.event === "ready") {
        ready = true;
        attempts = 0;
        options.onStatus("connected");
        options.onSync();
      } else if (data.event === "conversation:updated") {
        options.onSync(data.otherUserId);
      } else if (data.event === "message:sent" || data.event === "error") {
        const request = pending.get(data.requestId);
        if (!request) return;
        clearTimeout(request.timer);
        pending.delete(data.requestId);
        if (data.event === "message:sent") request.resolve(data.data);
        else request.reject(new Error(data.message));
      }
    };
    socket.onclose = (event) => {
      ready = false;
      for (const request of pending.values()) {
        clearTimeout(request.timer);
        request.reject(new Error("ارتباط قطع شد؛ وضعیت ارسال پیام را بررسی کن"));
      }
      pending.clear();
      if (stopped) return;
      options.onStatus("disconnected");
      if (event.code !== 4401) {
        reconnectTimer = setTimeout(connect, Math.min(1000 * 2 ** attempts++, 15000));
      }
    };
    socket.onerror = () => socket.close();
  }
  connect();

  return {
    send(message: SendMessageRequest): Promise<SendMessageResponse> {
      if (!ready || socket.readyState !== WebSocket.OPEN) {
        return Promise.reject(new Error("ارتباط چت برقرار نیست؛ کمی بعد دوباره تلاش کن"));
      }
      const requestId = crypto.randomUUID();
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(requestId);
          reject(new Error("تأیید ارسال دریافت نشد؛ وضعیت پیام را بررسی کن"));
        }, 15000);
        pending.set(requestId, { resolve, reject, timer });
        socket.send(JSON.stringify({ event: "message:send", requestId,
          receiver_id: message.receiver_id,
          message: { ...message, reply_to_id: message.reply_to_id ?? undefined } }));
      });
    },
    close() {
      stopped = true;
      clearTimeout(reconnectTimer);
      socket?.close();
    },
  };
}

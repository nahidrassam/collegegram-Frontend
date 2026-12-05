import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { MESSAGES_UPDATED_EVENT } from "@/lib/messageEvents";
import {
  GetAConversation,
  GetAllConversations,
  sendMessage,
  markConversationRead,
} from "@/api/message";
import type {
  Conversation,
  Message,
  MessageRecipient,
  SendMessageRequest,
} from "@/types/message";
import { ConversationsList } from "./ConversationList";
import { useIsMobile } from "@/hooks/use-mobile";
import { ChatPanel } from "./ChatPanel";
import { getCurrentUserId } from "@/lib/auth";
import { SquarePen } from "lucide-react";
import { NewMessageModal } from "../messages/NewMessageModal";
import { connectChatSocket, type ChatConnectionStatus } from "@/lib/chatSocket";

export function ConversationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedUserId = Number(searchParams.get("user"));
  const selectedUserId =
    Number.isSafeInteger(requestedUserId) && requestedUserId > 0
      ? requestedUserId
      : undefined;
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const selectedConversation =
    loadedConversation?.otherUser.id === selectedUserId
      ? loadedConversation
      : (conversations.find(
          (conversation) => conversation.otherUser.id === selectedUserId,
        ) ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesUserId, setMessagesUserId] = useState<number>();
  const [messagesError, setMessagesError] = useState("");
  const currentUserId = getCurrentUserId();
  const isMobile = useIsMobile();
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] =
    useState<ChatConnectionStatus>("connecting");
  const [listVersion, setListVersion] = useState(0);
  const [messagesVersion, setMessagesVersion] = useState(0);
  const chatSocket = useRef<ReturnType<typeof connectChatSocket> | null>(null);
  const selectedUserIdRef = useRef(selectedUserId);

  useEffect(() => {
    selectedUserIdRef.current = selectedUserId;
  }, [selectedUserId]);

  useEffect(() => {
    const connection = connectChatSocket({
      onStatus: setConnectionStatus,
      onSync: (otherUserId) => {
        setListVersion((version) => version + 1);
        if (
          otherUserId === undefined ||
          otherUserId === selectedUserIdRef.current
        ) {
          setMessagesVersion((version) => version + 1);
        }
      },
    });
    chatSocket.current = connection;
    return () => {
      connection.close();
      chatSocket.current = null;
    };
  }, []);

  function handleBackToList() {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("user");
        return next;
      },
      { replace: true },
    );
    setSelectedConversation(null);
    setMessages([]);
    setMessagesError("");
  }
  function handleSelectConversation(conversation: Conversation) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set("user", String(conversation.otherUser.id));
        return next;
      },
      { replace: true },
    );
    setSelectedConversation(conversation);
    setMessages([]);
    setMessagesError("");
    setMessagesLoading(true);
    setMessagesVersion((version) => version + 1);
  }

  useEffect(() => {
    if (selectedUserId === undefined) return;
    const userId = selectedUserId;
    let cancelled = false;
    async function loadMessages() {
      try {
        const result = await GetAConversation(userId);
        if (cancelled) return;
        const fetched = result.alllMessages;

        if (fetched) {
          setSelectedConversation({
            id: fetched.id,
            user_low_id: fetched.user_low_id,
            user_high_id: fetched.user_high_id,
            created_at: fetched.created_at,
            updated_at: fetched.updated_at,
            otherUser: fetched.otherUser,
            lastMessage: fetched.messages[0] ?? null,
          });
        }

        setMessages([...(fetched?.messages ?? [])].reverse());
        setMessagesError("");
      } catch (error) {
        if (cancelled) return;
        setMessagesError(
          error instanceof Error ? error.message : "دریافت پیام‌ها ناموفق بود",
        );
      } finally {
        if (!cancelled) {
          setMessagesUserId(userId);
          setMessagesLoading(false);
        }
      }
    }
    void loadMessages();
    return () => {
      cancelled = true;
    };
  }, [selectedUserId, messagesVersion]);

  useEffect(() => {
    if (
      selectedUserId === undefined ||
      messagesUserId !== selectedUserId ||
      messagesLoading
    )
      return;
    const unreadMessages = messages.filter(
      (message) => message.sender_id === selectedUserId && !message.is_seen,
    );
    if (unreadMessages.length === 0) return;
    const throughMessageId = Math.max(
      ...unreadMessages.map((message) => message.id),
    );
    let cancelled = false;
    let pending = false;
    async function markRead() {
      if (
        cancelled ||
        pending ||
        document.visibilityState !== "visible" ||
        window.location.pathname !== "/conversations"
      )
        return;
      pending = true;
      try {
        const result = await markConversationRead(
          selectedUserId!,
          throughMessageId,
        );
        if (cancelled) return;
        setMessages((current) =>
          current.map((message) =>
            message.sender_id === selectedUserId &&
            message.id <= throughMessageId
              ? { ...message, is_seen: true }
              : message,
          ),
        );
        if (result.count > 0) setListVersion((version) => version + 1);
      } catch {
        // Keep messages unread and retry when the tab becomes active or chat syncs.
      } finally {
        pending = false;
      }
    }
    void markRead();
    document.addEventListener("visibilitychange", markRead);
    window.addEventListener("focus", markRead);
    window.addEventListener("popstate", markRead);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", markRead);
      window.removeEventListener("focus", markRead);
      window.removeEventListener("popstate", markRead);
    };
  }, [selectedUserId, messagesUserId, messagesLoading, messages]);

  function handleOpenConversation(recipient: MessageRecipient) {
    const conversation: Conversation = {
      id: recipient.id,
      user_low_id: currentUserId ?? 0,
      user_high_id: recipient.id,
      created_at: "",
      updated_at: "",
      otherUser: {
        id: recipient.id,
        user_name: recipient.user_name,
        profile:
          recipient.display_name !== null || recipient.profile_pic !== null
            ? {
                display_name: recipient.display_name,
                profile_pic: recipient.profile_pic,
              }
            : null,
      },
      lastMessage: null,
    };

    void handleSelectConversation(conversation);
  }

  async function handleSendMessage(request: SendMessageRequest) {
    if (!selectedConversation) return;

    const response =
      request.type === "TEXT"
        ? await chatSocket.current!.send(request)
        : await sendMessage(request);
    const sentMessage = response.messages.messages[0];

    if (!sentMessage) {
      throw new Error("پیام ارسال شد، اما پاسخ پیام را نداشت");
    }

    if (selectedUserIdRef.current !== request.receiver_id) return;
    setMessages((current) =>
      current.some((message) => message.id === sentMessage.id)
        ? current
        : [...current, sentMessage],
    );

    // بک‌اند در پاسخ، گفت‌وگو را با شناسهٔ واقعی‌اش برمی‌گرداند؛ برای گفت‌وگوهای
    // تازه‌ساخته‌شده که هنوز شناسهٔ واقعی ندارند، این شناسه را همین‌جا به‌روز می‌کنیم.
    const updatedConversation: Conversation = {
      id: response.messages.id,
      user_low_id: response.messages.user_low_id,
      user_high_id: response.messages.user_high_id,
      created_at: response.messages.created_at,
      updated_at: response.messages.updated_at,
      otherUser: selectedConversation.otherUser,
      lastMessage: sentMessage,
    };
    setSelectedConversation(updatedConversation);
    setListVersion((version) => version + 1);
    setMessagesVersion((version) => version + 1);

    setConversations((current) => {
      const exists = current.some(
        (conversation) => conversation.id === updatedConversation.id,
      );

      const next = exists
        ? current.map((conversation) =>
            conversation.id === updatedConversation.id
              ? updatedConversation
              : conversation,
          )
        : [updatedConversation, ...current];

      return next.sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      );
    });
  }
  useEffect(() => {
    let cancelled = false;
    async function loadConversations() {
      try {
        const result = await GetAllConversations();
        if (cancelled) return;
        setConversations(result.conversations);
        setError("");
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "گفت‌وگوها بارگذاری نشدند",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadConversations();
    const refresh = () => {
      setListVersion((version) => version + 1);
      setMessagesVersion((version) => version + 1);
    };
    window.addEventListener(MESSAGES_UPDATED_EVENT, refresh);
    return () => {
      cancelled = true;
      window.removeEventListener(MESSAGES_UPDATED_EVENT, refresh);
    };
  }, [listVersion]);

  if (loading) return <div>در حال بارگذاری گفت‌وگوها...</div>;
  if (error) return <div role="alert">{error}</div>;
  // if (conversations.length === 0) return <div>هنوز گفت‌وگویی نداری.</div>;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="flex min-h-0 flex-1 w-full">
        <div className={isMobile ? "w-full min-w-0" : "w-[320px] shrink-0"}>
          <div
            dir="rtl"
            className="flex items-center justify-between gap-2 pe-4"
          >
            <h1 className="space-y-4 p-4 shrink-0 text-lg font-bold text-[25px] text-[#292522]">
              پیام‌ها
            </h1>

            <button
              type="button"
              onClick={() => setIsComposerOpen(true)}
              aria-label="پیام جدید"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F7F3EF] text-[#1F1A17] transition-colors hover:bg-[#F9DCCF]"
            >
              <SquarePen aria-hidden="true" className="size-5" />
            </button>
          </div>
          {!(isMobile && selectedConversation) && (
            <ConversationsList
              conversations={conversations}
              selectedId={selectedConversation?.id ?? null}
              onSelect={handleSelectConversation}
              currentUserId={currentUserId}
              isMobile={isMobile}
            />
          )}
        </div>
        {(!isMobile || selectedConversation) && (
          <ChatPanel
            key={selectedUserId ?? "empty"}
            connectionStatus={connectionStatus}
            conversation={selectedConversation}
            messages={messagesUserId === selectedUserId ? messages : []}
            messagesLoading={
              messagesLoading ||
              (selectedUserId !== undefined &&
                messagesUserId !== selectedUserId)
            }
            messagesError={
              messagesUserId === selectedUserId ? messagesError : ""
            }
            onBack={handleBackToList}
            currentUserId={currentUserId}
            onSendMessage={handleSendMessage}
            isMobile={isMobile}
          />
        )}
      </div>
      <NewMessageModal
        open={isComposerOpen}
        onOpenChange={setIsComposerOpen}
        onOpenConversation={handleOpenConversation}
      />
    </div>
  );
}

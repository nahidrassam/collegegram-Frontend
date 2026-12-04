import { useCallback, useEffect, useState } from "react";
import { MESSAGES_UPDATED_EVENT } from "@/lib/messageEvents";
import {
  GetAConversation,
  GetAllConversations,
  sendMessage,
} from "@/api/message";
import type {
  Conversation,
  Message,
  SendMessageRequest,
} from "@/types/message";
import { ConversationsList } from "./ConversationList";
import { useIsMobile } from "@/hooks/use-mobile";
import { ChatPanel } from "./ChatPanel";
import { getCurrentUserId } from "@/lib/auth";
import { SquarePen } from "lucide-react";
import { NewMessageModal } from "../messages/NewMessageModal";

export function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState("");
  const currentUserId = getCurrentUserId();
  const isMobile = useIsMobile();
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  function handleBackToList() {
    setSelectedConversation(null);
    setMessages([]);
    setMessagesError("");
  }
  async function handleSelectConversation(conversation: Conversation) {
    setSelectedConversation(conversation);
    setMessages([]);
    setMessagesError("");
    setMessagesLoading(true);

    try {
      const result = await GetAConversation(conversation.otherUser.id);
      setMessages([...(result.alllMessages?.messages ?? [])].reverse());
    } catch (error) {
      setMessagesError(
        error instanceof Error ? error.message : "دریافت پیام‌ها ناموفق بود",
      );
    } finally {
      setMessagesLoading(false);
    }
  }

  async function handleSendMessage(request: SendMessageRequest) {
    if (!selectedConversation) return;

    const response = await sendMessage(request);
    const sentMessage = response.messages.messages[0];

    if (!sentMessage) {
      throw new Error("پیام ارسال شد، اما پاسخ پیام را نداشت");
    }

    setMessages((current) => [...current, sentMessage]);

    setConversations((current) =>
      current
        .map((conversation) =>
          conversation.id === selectedConversation.id
            ? {
                ...conversation,
                lastMessage: sentMessage,
                updated_at: sentMessage.sent_at,
              }
            : conversation,
        )
        .sort(
          (a, b) =>
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
        ),
    );
  }
  useEffect(() => {
    async function loadConversations() {
      try {
        const result = await GetAllConversations();
        setConversations(result.conversations);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "گفت‌وگوها بارگذاری نشدند",
        );
      } finally {
        setLoading(false);
      }
    }

    loadConversations();
  }, []);

  const loadConversations = useCallback(async () => {
    try {
      const result = await GetAllConversations();
      setConversations(result.conversations);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "گفت‌وگوها بارگذاری نشدند");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConversations();

    window.addEventListener(MESSAGES_UPDATED_EVENT, loadConversations);

    return () => {
      window.removeEventListener(MESSAGES_UPDATED_EVENT, loadConversations);
    };
  }, [loadConversations]);

  if (loading) return <div>در حال بارگذاری گفت‌وگوها...</div>;
  if (error) return <div role="alert">{error}</div>;
  // if (conversations.length === 0) return <div>هنوز گفت‌وگویی نداری.</div>;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="flex min-h-0 flex-1 w-full">
        <div className={isMobile ? "w-full min-w-0" : "w-[320px] shrink-0"}>
          <div dir="rtl" className="flex items-center justify-between gap-2 pe-4">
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
            conversation={selectedConversation}
            messages={messages}
            messagesLoading={messagesLoading}
            messagesError={messagesError}
            onBack={handleBackToList}
            currentUserId={currentUserId}
            onSendMessage={handleSendMessage}
            isMobile={isMobile}
          />
        )}
      </div>
      <NewMessageModal open={isComposerOpen} onOpenChange={setIsComposerOpen} />
    </div>
  );
}

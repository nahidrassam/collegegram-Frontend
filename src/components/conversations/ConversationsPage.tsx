import { useEffect, useState } from "react";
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

  if (loading) return <div>در حال بارگذاری گفت‌وگوها...</div>;
  if (error) return <div role="alert">{error}</div>;
  if (conversations.length === 0) return <div>هنوز گفت‌وگویی نداری.</div>;

  return (
    <div>
      <h1 className="text-lg font-bold text-[#292522]">پیام‌ها</h1>

      <div className="flex min-h-[calc(100dvh-40px)] w-full">
        <div className="flex h-full min-h-0 w-full">
          {!(isMobile && selectedConversation) && (
            <ConversationsList
              conversations={conversations}
              selectedId={selectedConversation?.id ?? null}
              onSelect={handleSelectConversation}
            />
          )}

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
      </div>
    </div>
  );
}

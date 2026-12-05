import type { Conversation } from "@/types/message";
import { useState } from "react";

interface conversationListProps {
  conversations: Conversation[];
  selectedId: number | null;
  onSelect: (conversation: Conversation) => void;
  currentUserId: number | null;
  isMobile: boolean;
}

function formatTime(date: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}
export function ConversationsList({
  conversations,
  selectedId,
  onSelect,
  currentUserId,
  isMobile,
}: conversationListProps) {
  const [search, setSearch] = useState("");

  const filteredConversations = conversations.filter((conversation) => {
    return (
      conversation.otherUser.profile?.display_name
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      conversation.otherUser.user_name
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  });

  function getLastMessagePreview(
    conversation: Conversation,
    currentUserId: number | null,
  ): string {
    const lastMessage = conversation.lastMessage;

    if (!lastMessage) {
      return "هنوز پیامی نیست";
    }

    const isMine =
      currentUserId !== null && lastMessage.sender_id === currentUserId;
    const prefix = isMine ? "شما: " : "";

    switch (lastMessage.type) {
      case "TEXT":
        return `${prefix}${lastMessage.text ?? "پیام متنی"}`;

      case "IMAGE":
        return `${prefix}عکس`;

      case "POST":
        return isMine ? "شما: یک پست فرستادید" : "یک پست فرستاد";

      case "STORY_REPLY":
        return isMine
          ? "شما: به یک استوری پاسخ دادید"
          : "به یک استوری پاسخ داد";
    }
  }
  return (
    <aside
      dir="rtl"
      className={
        isMobile
          ? "fixed flex h-full w-full shrink-0 flex-col border-l border-[#F0E2D9] bg-white"
          : "flex h-full w-[320px] shrink-0 flex-col border-l border-[#F0E2D9] bg-white"
      }
    >
      {/* Header */}
      <div className="space-y-4 p-4">
        <h1>گفت‌وگوهای جمع صمیمی</h1>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جست‌وجوی گفت‌وگو..."
          className="h-10 w-full rounded-full border border-[#F0E2D9] bg-[#F8F5F2] px-4 text-sm outline-none focus:border-[#B94418]"
        />

        {/* Conversation Items */}
        <div className="flex-1 overflow-y-auto px-2">
          {filteredConversations.length === 0 ? (
            <p className="mt-6 text-center text-sm text-gray-500">
              گفت‌وگویی پیدا نشد.
            </p>
          ) : (
            filteredConversations.map((conversation) => {
              const user = conversation.otherUser;

              const name = user.profile?.display_name || user.user_name;

              const isSelected = selectedId === conversation.id;

              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => onSelect(conversation)}
                  className={`mb-1 flex w-full items-center gap-3 rounded-xl p-3 text-right transition ${
                    isSelected ? "bg-[#FAE4D9]" : "hover:bg-[#FAF6F2]"
                  }`}
                >
                  {/* Profile */}
                  {user.profile?.profile_pic ? (
                    <img
                      src={user.profile.profile_pic}
                      alt={name}
                      className="h-11 w-11 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8D6CB] font-bold text-[#8C3A20]">
                      {name.charAt(0)}
                    </div>
                  )}

                  {/* User Information */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm font-bold text-[#292522]">
                          {name}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] text-[#968B83]">
                        {conversation.lastMessage
                          ? formatTime(conversation.lastMessage.sent_at)
                          : ""}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate text-xs text-[#81766F]">
                        {getLastMessagePreview(conversation, currentUserId)}
                      </p>
                      {(conversation.unreadCount ?? 0) > 0 && (
                        <span
                          aria-label={`${conversation.unreadCount} پیام خوانده‌نشده`}
                          className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white"
                        >
                          {conversation.unreadCount!.toLocaleString("fa-IR")}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}

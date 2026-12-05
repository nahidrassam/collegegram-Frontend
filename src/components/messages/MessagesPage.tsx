// import { useCallback, useEffect, useState } from "react";
// import { SquarePen } from "lucide-react";
// import { getConversations } from "@/api/messages";
// import { toAbsoluteUrl, formatRelativeTime } from "@/lib/feed";
// import { getCurrentUserId } from "@/lib/auth";
// import { MESSAGES_UPDATED_EVENT } from "@/lib/messageEvents";
// import unknownFace from "@/assets/unknown-face.jpg";
// import type { ConversationListItem, SentMessageData } from "@/types/message";
// import { NewMessageModal } from "./NewMessageModal";

// function lastMessagePreview(message: SentMessageData | null): string | null {
//   if (!message) return null;

//   switch (message.type) {
//     case "TEXT":
//       return message.text ?? null;
//     case "IMAGE":
//       return message.text ?? "عکس";
//     case "POST":
//       return message.text ?? "پست";
//     case "STORY_REPLY":
//       return message.text ?? "پاسخ به استوری";
//     default:
//       return null;
//   }
// }

// export function MessagesPage() {
//   const [conversations, setConversations] = useState<ConversationListItem[]>(
//     [],
//   );
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [isComposerOpen, setIsComposerOpen] = useState(false);

//   const loadConversations = useCallback(() => {
//     getConversations()
//       .then((list) => {
//         setConversations(list);
//         setError(null);
//       })
//       .catch((loadError: unknown) => {
//         setError(
//           loadError instanceof Error
//             ? loadError.message
//             : "خطا در دریافت پیام‌ها",
//         );
//       })
//       .finally(() => {
//         setIsLoading(false);
//       });
//   }, []);

//   useEffect(() => {
//     loadConversations();
//     window.addEventListener(MESSAGES_UPDATED_EVENT, loadConversations);

//     return () => {
//       window.removeEventListener(MESSAGES_UPDATED_EVENT, loadConversations);
//     };
//   }, [loadConversations]);

//   const currentUserId = getCurrentUserId();

//   return (
//     <div dir="rtl" className="flex min-h-0 w-full flex-col gap-6 px-6 py-4">
//       <header className="flex items-center justify-between gap-4">
//         <h1 className="text-xl font-bold text-[#292524]">پیام‌ها</h1>

//         <button
//           type="button"
//           onClick={() => setIsComposerOpen(true)}
//           aria-label="پیام جدید"
//           className="flex size-10 items-center justify-center rounded-full bg-[#F7F3EF] text-[#1F1A17] transition-colors hover:bg-[#F9DCCF]"
//         >
//           <SquarePen aria-hidden="true" className="size-5" />
//         </button>
//       </header>

//       {isLoading ? (
//         <p className="py-8 text-center text-sm text-[#78716C]">
//           در حال بارگذاری پیام‌ها...
//         </p>
//       ) : error ? (
//         <div role="alert" className="py-8 text-center">
//           <p className="mb-4 text-sm text-[#B3261E]">{error}</p>
//           <button
//             type="button"
//             onClick={loadConversations}
//             className="rounded-full bg-[#B94418] px-5 py-2.5 text-sm font-bold text-white"
//           >
//             تلاش دوباره
//           </button>
//         </div>
//       ) : conversations.length === 0 ? (
//         <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
//           <p className="text-[15px] font-bold text-[#1F1A17]">
//             هنوز پیامی نداری
//           </p>
//           <p className="max-w-[320px] text-[13px] text-[#78716C]">
//             از دکمه‌ی مداد بالای صفحه، پیام جدیدی شروع کن.
//           </p>
//         </div>
//       ) : (
//         <ul className="flex flex-col">
//           {conversations.map((conversation) => {
//             const recipient = conversation.recipient;
//             const avatar =
//               toAbsoluteUrl(recipient.profile_pic) ?? unknownFace;
//             const preview = lastMessagePreview(conversation.lastMessage);
//             const isFromMe =
//               conversation.lastMessage?.sender_id === currentUserId;

//             return (
//               <li
//                 key={conversation.id}
//                 className="flex items-center gap-3 border-b border-[#EBE2DA] px-1 py-3 last:border-b-0"
//               >
//                 <img
//                   src={avatar}
//                   alt=""
//                   className="size-12 shrink-0 rounded-full object-cover"
//                 />

//                 <div className="min-w-0 flex-1 text-right">
//                   <p className="truncate text-sm font-semibold text-[#1F1A17]">
//                     {recipient.display_name || recipient.user_name}
//                   </p>
//                   {preview ? (
//                     <p className="truncate text-sm text-[#78716C]">
//                       {isFromMe ? "شما: " : ""}
//                       {preview}
//                     </p>
//                   ) : (
//                     <p className="truncate text-sm text-[#A8A29E]">
//                       گفتگو را شروع کن
//                     </p>
//                   )}
//                 </div>

//                 {conversation.lastMessage && (
//                   <span className="shrink-0 text-xs text-[#A8A29E]">
//                     {formatRelativeTime(conversation.lastMessage.sent_at)}
//                   </span>
//                 )}
//               </li>
//             );
//           })}
//         </ul>
//       )}

//       <NewMessageModal
//         open={isComposerOpen}
//         onOpenChange={setIsComposerOpen}
//       />
//     </div>
//   );
// }

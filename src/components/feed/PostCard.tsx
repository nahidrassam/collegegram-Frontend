import { useState } from "react";
import { Bookmark, Heart, MessageCircle, Send } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { cn } from "@/lib/utils";
import { getCurrentUserId } from "@/lib/auth";
import { copyPostLink } from "@/lib/postLink";
import { deletePost } from "@/api/posts";
import {
  formatCount,
  formatRelativeTime,
  postDisplayName,
  resolveProfilePic,
} from "@/lib/feed";
import type { HomeFeedPost } from "@/types/homefeed";
import type { UpdatedPost } from "@/types/editpost";
import { PostMediaCarousel } from "./PostMediaCarousel";
import { PostOptionsMenu } from "@/components/posts/PostOptionsMenu";
import EditPostModal from "@/components/posts/EditPostModal";
import unknownFace from "@/assets/unknown-face.jpg";

interface PostCardProps {
  post: HomeFeedPost;
  onToggleLike: (postId: number) => void;
  onToggleSave: (postId: number) => void;
  onOpenShare: () => void;
  isSaving?: boolean;
  onPostUpdated?: (post: UpdatedPost) => void;
  onPostDeleted: (postId: number) => void;
}

export function PostCard({
  post,
  onToggleLike,
  onToggleSave,
  onOpenShare,
  isSaving = false,
  onPostUpdated,
  onPostDeleted,
}: PostCardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUserId = getCurrentUserId();
  const isOwner = currentUserId !== null && currentUserId === post.user.id;
  const avatar = resolveProfilePic(post.user.profile) || unknownFace;
  const displayName = postDisplayName(post);
  const username = post.user.user_name;
  const [isEditOpen, setIsEditOpen] = useState(false);

  return (
    <article className="overflow-hidden rounded-2xl border border-[#EBE2DA] bg-white">
      <header className="flex items-center gap-3 px-4 py-3">
        <Link to={`/profile/${username}`} className="shrink-0">
          <img
            src={avatar}
            alt={displayName}
            className="size-9 rounded-full object-cover"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col">
          <Link
            to={`/profile/${username}`}
            className="truncate text-[14px] font-bold text-[#1F1A17] hover:underline"
          >
            {displayName}
          </Link>
          <span className="text-[11px] text-[#78716C]">
            {formatRelativeTime(post.created_at)}
          </span>
        </div>

        <PostOptionsMenu
          isOwner={isOwner}
          onEdit={() => setIsEditOpen(true)}
          onCopyLink={() => copyPostLink(post.id)}
          onDelete={async () => {
            await deletePost(post.id);
            onPostDeleted(post.id);
          }}
        />
      </header>

      <PostMediaCarousel
        media={post.media}
        onOpenPost={() =>
          navigate(`/posts/${post.id}`, {
            state: { backgroundLocation: location },
          })
        }
      />

      <div className="flex flex-col gap-2 px-4 py-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            aria-label={post.isLiked ? "حذف لایک" : "لایک"}
            className="flex size-8 items-center justify-center rounded-full transition hover:bg-[#F6F2EE]"
          >
            <Heart
              className={cn(
                "size-6 transition-colors",
                post.isLiked
                  ? "fill-[#D43A0C] text-[#D43A0C]"
                  : "text-[#1F1A17]",
              )}
            />
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(`/posts/${post.id}`, {
                state: { backgroundLocation: location },
              })
            }
            aria-label="دیدگاه"
            className="flex size-8 items-center justify-center rounded-full transition hover:bg-[#F6F2EE]"
          >
            <MessageCircle className="size-6 text-[#1F1A17]" />
          </button>

          <button
            type="button"
            onClick={onOpenShare}
            disabled={post.is_close_friends}
            aria-label="اشتراک‌گذاری"
            title={
              post.is_close_friends
                ? "پست‌های کلوز فرند قابل ارسال نیستند"
                : undefined
            }
            className="flex size-8 items-center justify-center rounded-full transition hover:bg-[#F6F2EE] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="size-6 text-[#1F1A17]" />
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(post.id)}
            disabled={isSaving}
            aria-label={post.isSaved ? "حذف از ذخیره‌شده‌ها" : "ذخیره"}
            aria-pressed={post.isSaved}
            className="ms-auto flex size-8 items-center justify-center rounded-full transition hover:bg-[#F6F2EE] disabled:cursor-wait disabled:opacity-60"
          >
            <Bookmark
              className={cn(
                "size-6",
                post.isSaved
                  ? "fill-[#1F1A17] text-[#1F1A17]"
                  : "text-[#1F1A17]",
              )}
            />
          </button>
        </div>

        {post.likeCount > 0 && (
          <p className="text-[14px] font-bold text-[#1F1A17]">
            {formatCount(post.likeCount)} پسند
          </p>
        )}

        {post.caption && (
          <p className="text-[14px] leading-6 text-[#1F1A17]">
            <Link
              to={`/profile/${username}`}
              className="font-bold hover:underline"
            >
              {displayName}
            </Link>{" "}
            {post.caption}
          </p>
        )}

        {post.hashtags.length > 0 && (
          <p className="flex flex-wrap gap-x-2 text-[14px] font-medium text-[#B94418]">
            {post.hashtags.map((h) => (
              <span key={h.hashtag.id}>#{h.hashtag.name}</span>
            ))}
          </p>
        )}
      </div>

      <EditPostModal
        isOpen={isEditOpen}
        postId={post.id}
        onClose={() => setIsEditOpen(false)}
        onPostUpdated={onPostUpdated}
      />
    </article>
  );
}

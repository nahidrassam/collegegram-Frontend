import type { FollowerRelation, FollowingRelation } from "@/types/follow";
import { Link } from "react-router";
type FollowUser = FollowerRelation["follower"] | FollowingRelation["following"];

interface FollowListItemProps {
  follower: FollowUser;
  requesterId: number;
  buttonTitle: string;
  buttonColor: string;
  isBlockedByRequester: boolean;
  onFollowHandler?: (userId: number) => void;
  onUnblockHandler?: (userId: number) => void;
}

export default function FollowListItem({
  follower: { id, user_name, profile },
  requesterId,
  buttonTitle,
  buttonColor,
  isBlockedByRequester,
  onFollowHandler,
  onUnblockHandler,
}: FollowListItemProps) {
  const actionTitle = isBlockedByRequester ? "رفع مسدودی" : buttonTitle;
  const ButtonStyle = `shrink-0 rounded-full border border-[#E6E2DC] px-4 py-2 text-sm font-medium bg-[${buttonColor}]`;
  const userSummary = (
    <>
      <img
        src={
          profile?.profile_pic
            ? `/${profile.profile_pic.replace(/^\/+/, "")}`
            : "/src/assets/unknown-face.jpg"
        }
        alt={`تصویر ${user_name}`}
        className="h-12 w-12 shrink-0 rounded-full object-cover"
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#1C1917]">
          {profile?.display_name ?? user_name ?? "کاربر"}
        </p>
        <div className="flex min-w-0 gap-3">
          {profile?.bio && (
            <p className="min-w-0 flex-1 truncate text-sm text-[#57534E]">
              {profile.bio}
            </p>
          )}
          {user_name && (
            <p
              className={`truncate text-sm text-[#57534E] ${
                profile?.bio ? "max-w-[40%] shrink-0" : "min-w-0 flex-1"
              }`}
            >
              {user_name}@
            </p>
          )}
        </div>
      </div>
    </>
  );
  const userSummaryClassName =
    "flex min-w-0 flex-1 items-center gap-3 border-b border-[#E6E2DC] px-2 py-3 transition-colors hover:bg-[#F8F7F4]";

  return (
    <div className="flex w-full min-w-0 items-center justify-between gap-3 bg-white">
      {user_name ? (
        <Link
          to={`/profile/${encodeURIComponent(user_name)}`}
          aria-label={`مشاهده پروفایل ${profile?.display_name ?? user_name}`}
          className={userSummaryClassName}
        >
          {userSummary}
        </Link>
      ) : (
        <div className={userSummaryClassName}>{userSummary}</div>
      )}

      {requesterId !== id && (
        <button
          onClick={() => {
            if (!id || !user_name) return;
            if (isBlockedByRequester) onUnblockHandler?.(id);
            else onFollowHandler?.(id);
          }}
          className={ButtonStyle}
        >
          {actionTitle}
        </button>
      )}
    </div>
  );
}

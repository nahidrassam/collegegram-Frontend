import { followRequest } from "@/api/follow";
import type { FollowerRelation, FollowingRelation } from "@/types/follow";
type FollowUser = FollowerRelation["follower"] | FollowingRelation["following"];

interface FollowListItemProps {
  follower: FollowUser;
  requesterId: number;
  buttonTitle: string;
  buttonColor: string;
  onFollowHandler?: (userId: number) => void;
}

export default function FollowListItem({
  follower: { id, user_name, profile },
  requesterId,
  buttonTitle,
  buttonColor,
  onFollowHandler,
}: FollowListItemProps) {
  const ButtonStyle = `shrink-0 rounded-full border border-[#E6E2DC] px-4 py-2 text-sm font-medium bg-[${buttonColor}]`;
  return (
    <div className=" bg-white flex w-full items-center justify-between">
      <div className="flex items-center gap-3 border-b border-[#E6E2DC] px-2 py-3 transition-colors hover:bg-[#F8F7F4]">
        <img
          src={
            profile?.profile_pic
              ? `/${profile.profile_pic.replace(/^\/+/, "")}`
              : "/src/assets/unknown-face.jpg"
          }
          alt={`تصویر ${user_name}`}
          className="h-12 w-12 shrink-0 rounded-full object-cover"
        />

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#1C1917]">
            {profile?.display_name ?? user_name ?? "کاربر"}
          </p>
          <div className="flex  gap-3">
            {profile?.bio && (
              <p className="truncate text-sm text-[#57534E]">{profile.bio}</p>
            )}
            {user_name && (
              <p className="truncate text-sm text-[#57534E]">{user_name}@</p>
            )}
          </div>
        </div>
      </div>

      {requesterId !== id && (
        <button
          onClick={() => {
            if (id) onFollowHandler?.(id);
          }}
          className={ButtonStyle}
        >
          {buttonTitle}
        </button>
      )}
    </div>
  );
}

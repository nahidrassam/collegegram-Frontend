import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { getStoryFeed, storyUrl } from "@/api/stories";
import { userProfileInfo } from "@/api/profile";
import { readProfile } from "@/lib/utils";
import type { StoryFeedGroup } from "@/types/story";
import unknownFace from "@/assets/unknown-face.jpg";
import { StoryViewer } from "./StoryViewer";
import StoryCreationModal from "./StoryCreationModal";

function authorName(group: StoryFeedGroup): string {
  return group.author.display_name || group.author.user_name;
}

function groupSeen(group: StoryFeedGroup): boolean {
  return group.stories.every((story) => story.isViewed);
}

export function StoriesBar() {
  const [groups, setGroups] = useState<StoryFeedGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewerGroupIndex, setViewerGroupIndex] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [myAvatar, setMyAvatar] = useState<string | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const feed = await getStoryFeed();
      setGroups(feed);
    } catch {
      // نوار استوری یک بخش سبک است؛ خطا بی‌صدا نادیده گرفته می‌شود.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // آواتار کاربر برای دایره‌ی «استوری شما»
  useEffect(() => {
    userProfileInfo()
      .then((data) => setMyAvatar(readProfile(data).picture))
      .catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="flex gap-4 overflow-hidden px-4 md:px-0">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex w-16 shrink-0 flex-col items-center gap-2">
            <div className="size-16 animate-pulse rounded-full bg-[#EBE2DA]" />
            <div className="h-3 w-12 animate-pulse rounded-full bg-[#EBE2DA]" />
          </div>
        ))}
      </div>
    );
  }

  const ownGroup = groups.find((group) => group.isOwnStory);
  const ownHasUnseen = ownGroup ? !groupSeen(ownGroup) : false;
  const ownAvatar = ownGroup
    ? storyUrl(ownGroup.author.profile_pic) || unknownFace
    : myAvatar || unknownFace;

  return (
    <>
      <div className="scrollbar-hide flex gap-4 overflow-x-auto px-4 md:px-0">
        {/* دایره‌ی «استوری شما» — همیشه نمایش داده می‌شود */}
        <div className="flex w-16 shrink-0 flex-col items-center gap-2">
          <div className="relative">
            {ownGroup ? (
              <button
                type="button"
                onClick={() =>
                  setViewerGroupIndex(
                    groups.findIndex((group) => group.isOwnStory),
                  )
                }
                aria-label="استوری‌های شما"
                className="block"
              >
                <span
                  className={cn(
                    "block rounded-full p-[2.5px]",
                    ownHasUnseen
                      ? "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]"
                      : "bg-[#D6CFC7]",
                  )}
                >
                  <span className="block rounded-full border-2 border-white bg-white">
                    <img
                      src={ownAvatar}
                      alt="استوری شما"
                      className="size-14 rounded-full object-cover"
                    />
                  </span>
                </span>
              </button>
            ) : (
              <span className="block rounded-full bg-[#D6CFC7] p-[2.5px]">
                <span className="block rounded-full border-2 border-white bg-white">
                  <img
                    src={ownAvatar}
                    alt="استوری شما"
                    className="size-14 rounded-full object-cover"
                  />
                </span>
              </span>
            )}

            {/* دکمه‌ی افزودن استوری */}
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              aria-label="افزودن استوری"
              className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full border-2 border-white bg-[#BC4318] text-[15px] font-bold leading-none text-white"
            >
              +
            </button>
          </div>

          <span className="w-full truncate text-center text-[12px] text-[#57534E]">
            استوری شما
          </span>
        </div>

        {groups.map((group, index) => {
          if (group.isOwnStory) return null;

          const seen = groupSeen(group);
          const hasUnseenCloseFriendsStory = group.stories.some(
            (story) => story.isCloseFriends && !story.isViewed,
          );
          const avatar = storyUrl(group.author.profile_pic) || unknownFace;
          const name = authorName(group);

          return (
            <button
              key={group.author.id}
              type="button"
              onClick={() => setViewerGroupIndex(index)}
              aria-label={`استوری‌های ${name}`}
              className="flex w-16 shrink-0 flex-col items-center gap-2"
            >
              <span
                className={cn(
                  "block rounded-full p-[2.5px]",
                  hasUnseenCloseFriendsStory
                    ? "bg-[#2BAE66]"
                    : seen
                      ? "bg-[#D6CFC7]"
                      : "bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF]",
                )}
              >
                <span className="block rounded-full border-2 border-white bg-white">
                  <img
                    src={avatar}
                    alt={name}
                    className="size-14 rounded-full object-cover"
                  />
                </span>
              </span>

              <span className="w-full truncate text-center text-[12px] text-[#57534E]">
                {name}
              </span>
            </button>
          );
        })}
      </div>

      {viewerGroupIndex !== null && (
        <StoryViewer
          groups={groups}
          initialGroupIndex={viewerGroupIndex}
          onClose={() => {
            setViewerGroupIndex(null);
            void load();
          }}
        />
      )}

      <StoryCreationModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onPublish={() => {
          setIsCreateOpen(false);
          void load();
        }}
      />
    </>
  );
}

export default StoriesBar;

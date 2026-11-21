import { Tag, LayoutGrid } from "lucide-react";
import type { PostDetails, ProfileViewMode } from "@/types/profile";
import { OwnerPostContainer } from "../littleComponent/OwnerPostContainer";
import { PublicPostContainer } from "../littleComponent/PublicPostContainer";
import { PrivatePostContainer } from "../littleComponent/PrivatePostContainer";
import { BlockedPostContainer } from "../littleComponent/‌‌BlockedPostContainer";

interface Props {
  posts: PostDetails[];
  mode: ProfileViewMode;
}

export function PostContainer({ posts, mode }: Props) {
  const showPublicProfileTabs = mode === "public" || mode === "following";

  const renderContent = () => {
    switch (mode) {
      case "owner":
        return <OwnerPostContainer posts={posts} />;
      case "public":
      case "following":
        return <PublicPostContainer posts={posts} />;
      case "locked":
      case "requested":
        return <PrivatePostContainer />;
      case "blocked":
        return <BlockedPostContainer />;
    }
  };

  return (
    <section className="flex flex-1 flex-col">
      {showPublicProfileTabs && (
        <div className="flex flex-row w- max-w-[698px] justify-around space-x-2 py-4">
          <button
            type="button"
            aria-pressed="true"
            className="flex flex-row items-center gap-2 text-[13px] text-[#1F1A17]"
          >
            <LayoutGrid className="w-[18px]" />
            <span>پست</span>
          </button>
          <button
            type="button"
            disabled
            title="فعلاً در دسترس نیست"
            className="flex flex-row items-center gap-2 text-[13px] text-[#A8A29E] disabled:cursor-not-allowed"
          >
            <Tag className="w-[18px]" />
            <span>تگ‌شده</span>
          </button>
        </div>
      )}
      {renderContent()}
    </section>
  );
}

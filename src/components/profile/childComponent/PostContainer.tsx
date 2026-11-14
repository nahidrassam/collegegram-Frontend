import { Bookmark, Tag, LayoutGrid } from "lucide-react";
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
      <div className="flex flex-row w- max-w-[698px] justify-around space-x-2 py-4">
        <a
          href="#"
          className="flex flex-row space-x-2 text-[#78716C] text-[13px]"
        >
          <LayoutGrid className="w-[18px]" />
          <label>پست</label>
        </a>
        <a
          href="#"
          className="flex flex-row space-x-2 text-[#78716C] text-[13px]"
        >
          <Bookmark className="w-[18px]" />
          <label>ذخیره شده</label>
        </a>
        <a
          href="#"
          className="flex flex-row space-x-2 text-[#78716C] text-[13px]"
        >
          <Tag className="w-[18px]" />
          <label>تگ شده</label>
        </a>
      </div>
      {renderContent()}
    </section>
  );
}

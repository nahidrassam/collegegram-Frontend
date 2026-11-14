import type { PostDetails } from "@/types/profile";
import { Image } from "lucide-react";

interface Props {
  posts: PostDetails[];
}

export function PublicPostContainer({ posts }: Props) {
  if (posts.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <Image className="text-[#57534E]" />
        <h1 className="text-[16px] font-bold">
          این کاربرهنوز پستی منتشر نکرده است
        </h1>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-3 gap-3">
      {posts.map((post) => {
        const cover = post.media[0]?.image_url;
        return cover ? (
          <img
            key={post.id}
            src={cover}
            alt={post.caption}
            className="aspect-square w-full object-cover"
          />
        ) : null;
      })}
    </div>
  );
}

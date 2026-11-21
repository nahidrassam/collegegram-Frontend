import type { PostDetails } from "@/types/profile";
import { Image } from "lucide-react";
import { Link, useLocation } from "react-router";

interface Props {
  posts: PostDetails[];
}

export function PublicPostContainer({ posts }: Props) {
  const location = useLocation();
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
          <Link
            key={post.id}
            to={`/posts/${post.id}`}
            state={{ backgroundLocation: location }}
            aria-label={`مشاهده پست ${post.id}`}
            className="block"
          >
            <img
              src={cover}
              alt={post.caption}
              className="aspect-square w-full object-cover"
            />
          </Link>
        ) : null;
      })}
    </div>
  );
}

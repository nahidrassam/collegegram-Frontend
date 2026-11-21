import { Bookmark, Tag, LayoutGrid, Image } from "lucide-react";
import ButtonComponent from "../../shared/ButtonComponent";
import type { PostsInfo } from "@/types/profile";
import { Link, useLocation, useOutletContext } from "react-router";
import type { NewPostOutletContext } from "@/types/newpost";

interface Props {
  posts: PostsInfo | null;
}

export function OwnerPostContainer({ posts }: Props) {
  const { openModal } = useOutletContext<NewPostOutletContext>();
  const location = useLocation();
  const renderPosts = function () {
    if (!posts || posts.data.length === 0) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <Image className="text-[#57534E]" />
          <h1 className="text-[16px] font-bold">هنوز پستی منتشر نشده</h1>
          <p className="text-[13px] text-[#57534E]">
            اولین پستت را بساز، یک عکس از میز کار کافی است
          </p>
          <ButtonComponent
            onClick={openModal}
            title="ساخت اولین پست"
            isdisable={false}
          />
        </div>
      );
    } else {
      return (
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
          <div className="grid grid-cols-3 gap-3">
            {posts.data.map((post) => {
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
        </div>
      );
    }
  };

  return (
    <section className="flex flex-1 flex-col min-h-0">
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
      {renderPosts()}
    </section>
  );
}

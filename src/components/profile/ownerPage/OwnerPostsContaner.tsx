import { useRef, useState } from "react";
import { Bookmark, Tag, LayoutGrid, Image } from "lucide-react";
import { getSavedPosts } from "@/api/savedPosts";
import ButtonComponent from "../../shared/ButtonComponent";
import type { PostDetails, PostsInfo, SavedPostDetails } from "@/types/profile";
import { Link, useLocation, useOutletContext } from "react-router";
import type { NewPostOutletContext } from "@/types/newpost";

interface Props {
  posts: PostsInfo | null;
}

export function OwnerPostContainer({ posts }: Props) {
  const { openModal } = useOutletContext<NewPostOutletContext>();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<"posts" | "saved">("posts");
  const [savedPosts, setSavedPosts] = useState<SavedPostDetails[] | null>(null);
  const [savedPage, setSavedPage] = useState(0);
  const [savedTotalCount, setSavedTotalCount] = useState(0);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedLoadingMore, setSavedLoadingMore] = useState(false);
  const [savedError, setSavedError] = useState<string | null>(null);
  const [savedMoreError, setSavedMoreError] = useState<string | null>(null);
  const savedRequestInFlight = useRef(false);

  const loadSavedPosts = async (page = 1, append = false) => {
    if (savedRequestInFlight.current) return;

    savedRequestInFlight.current = true;
    if (append) {
      setSavedLoadingMore(true);
      setSavedMoreError(null);
    } else {
      setSavedLoading(true);
      setSavedError(null);
    }

    try {
      const result = await getSavedPosts(page);
      setSavedPosts((current) =>
        append ? [...(current ?? []), ...result.data.posts] : result.data.posts,
      );
      setSavedPage(result.pagination.page);
      setSavedTotalCount(result.data.totalCount);
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "دریافت پست‌های ذخیره‌شده انجام نشد";
      if (append) setSavedMoreError(message);
      else setSavedError(message);
    } finally {
      savedRequestInFlight.current = false;
      if (append) setSavedLoadingMore(false);
      else setSavedLoading(false);
    }
  };

  const renderPostGrid = (items: PostDetails[]) => (
    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
      <div className="grid grid-cols-3 gap-3">
        {items.map((post) => {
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

  const renderPosts = () => {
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
    }

    return renderPostGrid(posts.data);
  };

  const renderSavedPosts = () => {
    if (savedLoading) {
      return (
        <p className="p-6 text-center text-sm text-[#78716C]" role="status">
          در حال دریافت پست‌های ذخیره‌شده…
        </p>
      );
    }

    if (savedError) {
      return (
        <div
          className="flex flex-1 flex-col items-center justify-center gap-3"
          role="alert"
        >
          <p className="text-sm text-[#B3261E]">{savedError}</p>
          <button
            type="button"
            onClick={() => void loadSavedPosts()}
            className="text-sm font-bold text-[#B94418]"
          >
            تلاش دوباره
          </button>
        </div>
      );
    }

    if (!savedPosts?.length) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-[#78716C]">
          <Bookmark aria-hidden="true" />
          <p className="text-sm">هنوز پستی ذخیره نکرده‌اید.</p>
        </div>
      );
    }

    const hasMoreSavedPosts = savedPosts.length < savedTotalCount;

    return (
      <>
        {renderPostGrid(savedPosts)}
        {hasMoreSavedPosts && (
          <div className="shrink-0 px-4 py-3 text-center">
            {savedMoreError && (
              <p role="alert" className="mb-2 text-sm text-[#B3261E]">
                {savedMoreError}
              </p>
            )}
            <button
              type="button"
              disabled={savedLoadingMore}
              onClick={() => void loadSavedPosts(savedPage + 1, true)}
              className="text-sm font-bold text-[#B94418] disabled:opacity-60"
            >
              {savedLoadingMore ? "در حال دریافت…" : "نمایش پست‌های بیشتر"}
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <section className="flex flex-1 flex-col min-h-0">
      <div className="flex flex-row w- max-w-[698px] justify-around space-x-2 py-4">
        <button
          type="button"
          aria-pressed={activeTab === "posts"}
          onClick={() => setActiveTab("posts")}
          className={`flex flex-row items-center gap-2 text-[13px] ${activeTab === "posts" ? "text-[#1F1A17]" : "text-[#78716C]"}`}
        >
          <LayoutGrid className="w-[18px]" />
          <span>پست</span>
        </button>
        <button
          type="button"
          aria-pressed={activeTab === "saved"}
          disabled={savedLoading}
          onClick={() => {
            setActiveTab("saved");
            void loadSavedPosts();
          }}
          className={`flex flex-row items-center gap-2 text-[13px] disabled:opacity-60 ${activeTab === "saved" ? "text-[#1F1A17]" : "text-[#78716C]"}`}
        >
          <Bookmark className="w-[18px]" />
          <span>ذخیره‌شده</span>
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
      {activeTab === "posts" ? renderPosts() : renderSavedPosts()}
    </section>
  );
}

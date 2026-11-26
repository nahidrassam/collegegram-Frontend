import { useCallback, useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { getPosts } from "@/api/profile";
import { toAbsoluteUrl } from "@/lib/feed";
import type { PostDetails } from "@/types/profile";
import EditPostModal from "./EditPostModal";

function EditPostTestPage() {
  const [posts, setPosts] = useState<PostDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getPosts();
      setPosts(result.data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "دریافت پست‌ها با خطا مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  return (
    <div dir="rtl" className="mx-auto w-full max-w-[698px] p-4">
      <h1 className="mb-2 text-lg font-bold">تست ویرایش پست</h1>
      <p className="mb-6 text-sm text-[#70655E]">
        این صفحه فقط برای تست مودال ویرایش پست است و بعد از اتصال به منوی اصلی
        حذف می‌شود.
      </p>

      {loading && (
        <p className="text-sm text-[#70655E]">در حال دریافت پست‌ها…</p>
      )}

      {error && (
        <div className="mb-4 flex items-center gap-3">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => void loadPosts()}
            className="rounded-full bg-[#B94418] px-4 py-2 text-xs font-bold text-white"
          >
            تلاش دوباره
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <p className="text-sm text-[#70655E]">
          هنوز پستی برای ویرایش نداری.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {posts.map((post) => {
          const cover = toAbsoluteUrl(post.media[0]?.image_url);

          return (
            <button
              key={post.id}
              type="button"
              onClick={() => setSelectedPostId(post.id)}
              className="group overflow-hidden rounded-2xl border border-[#EBE9E4] bg-white text-right"
            >
              {cover ? (
                <img
                  src={cover}
                  alt=""
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square items-center justify-center bg-[#F8F7F4] text-xs text-[#70655E]">
                  بدون رسانه
                </div>
              )}

              <div className="flex items-center justify-between gap-2 p-3">
                <span className="line-clamp-1 text-xs text-[#1F1A17]">
                  {post.caption}
                </span>

                <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#B94418]">
                  <Pencil size={14} aria-hidden="true" />
                  ویرایش
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <EditPostModal
        isOpen={selectedPostId !== null}
        postId={selectedPostId ?? 0}
        onClose={() => setSelectedPostId(null)}
        onPostUpdated={() => void loadPosts()}
      />
    </div>
  );
}

export default EditPostTestPage;

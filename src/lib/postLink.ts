export async function copyPostLink(postId: number): Promise<void> {
  if (!Number.isSafeInteger(postId) || postId < 1) {
    throw new Error("شناسه‌ی پست معتبر نیست");
  }

  if (!navigator.clipboard?.writeText) {
    throw new Error("قابلیت کپی لینک در این مرورگر در دسترس نیست");
  }

  const postUrl = new URL(`/posts/${postId}`, window.location.origin);
  await navigator.clipboard.writeText(postUrl.toString());
}

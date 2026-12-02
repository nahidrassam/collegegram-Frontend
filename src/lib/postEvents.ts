export const POST_DELETED_EVENT = "post-deleted";

export function notifyPostDeleted(postId: number): void {
  window.dispatchEvent(
    new CustomEvent<number>(POST_DELETED_EVENT, { detail: postId }),
  );
}

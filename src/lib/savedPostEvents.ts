export const SAVED_POST_STATE_CHANGED_EVENT = "saved-post:state-changed";

export interface SavedPostStateChange {
  postId: number;
  isSaved: boolean;
}

export function notifySavedPostStateChanged(
  detail: SavedPostStateChange,
): void {
  if (!Number.isSafeInteger(detail.postId) || detail.postId < 1) return;

  window.dispatchEvent(
    new CustomEvent<SavedPostStateChange>(
      SAVED_POST_STATE_CHANGED_EVENT,
      { detail },
    ),
  );
}

export function subscribeToSavedPostState(
  listener: (detail: SavedPostStateChange) => void,
): () => void {
  const handleEvent = (event: Event) => {
    const detail = (event as CustomEvent<SavedPostStateChange>).detail;
    if (!detail || !Number.isSafeInteger(detail.postId) || detail.postId < 1) {
      return;
    }

    listener(detail);
  };

  window.addEventListener(SAVED_POST_STATE_CHANGED_EVENT, handleEvent);
  return () =>
    window.removeEventListener(SAVED_POST_STATE_CHANGED_EVENT, handleEvent);
}

import { useCallback, useEffect, useRef, useState } from "react";
import { savePost, unsavePost } from "@/api/savedPosts";
import { notifySavedPostStateChanged } from "@/lib/savedPostEvents";
import type { ShareToastTone } from "./SharePostToast";

interface Options {
  postId: number;
  initialIsSaved: boolean;
  showToast: (message: string, tone?: ShareToastTone) => void;
}

export function useSharePostModalActions({
  postId,
  initialIsSaved,
  showToast,
}: Options) {
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [isSaving, setIsSaving] = useState(false);
  const [isCopying, setIsCopying] = useState(false);

  const saveLock = useRef(false);
  const copyLock = useRef(false);
  const currentPostId = useRef(postId);
  const previousPostId = useRef(postId);
  currentPostId.current = postId;
  const postLink = new URL(
    `/posts/${postId}`,
    window.location.origin,
  ).toString();

  useEffect(() => {
    if (previousPostId.current !== postId) {
      previousPostId.current = postId;
      setIsSaved(initialIsSaved);
      return;
    }

    if (!saveLock.current) setIsSaved(initialIsSaved);
  }, [initialIsSaved, postId]);

  const copyLink = useCallback(async () => {
    if (copyLock.current) return;

    copyLock.current = true;
    setIsCopying(true);

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }

      await navigator.clipboard.writeText(postLink);
      showToast("لینک پست کپی شد");
    } catch {
      showToast("کپی لینک انجام نشد؛ دسترسی مرورگر را بررسی کن.", "error");
    } finally {
      copyLock.current = false;
      setIsCopying(false);
    }
  }, [postLink, showToast]);

  const toggleSave = useCallback(async () => {
    if (saveLock.current) return;

    saveLock.current = true;
    setIsSaving(true);

    const requestPostId = postId;
    const previousState = isSaved;
    setIsSaved(!previousState);

    try {
      const response = previousState
        ? await unsavePost(requestPostId)
        : await savePost(requestPostId);

      const nextState = response.data.isSaved;
      if (currentPostId.current === requestPostId) setIsSaved(nextState);
      notifySavedPostStateChanged({ postId: requestPostId, isSaved: nextState });
      showToast(
        nextState ? "پست ذخیره شد" : "پست از ذخیره‌شده‌ها حذف شد",
      );
    } catch {
      if (currentPostId.current === requestPostId) {
        setIsSaved(previousState);
      }
      showToast("ذخیره‌ی پست انجام نشد؛ دوباره تلاش کن.", "error");
    } finally {
      saveLock.current = false;
      setIsSaving(false);
    }
  }, [isSaved, postId, showToast]);

  return { postLink, isSaved, isSaving, isCopying, copyLink, toggleSave };
}

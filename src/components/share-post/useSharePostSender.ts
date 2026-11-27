import { useCallback, useEffect, useRef, useState } from "react";
import { sharePost } from "@/api/sharePost";
import type { ShareRecipientResult } from "@/types/sharePost";

export function useSharePostSender(postId: number, open: boolean) {
  const [isSending, setIsSending] = useState(false);
  const [results, setResults] = useState<ShareRecipientResult[] | null>(null);
  const requestLock = useRef(false);
  const requestVersion = useRef(0);
  const currentPostId = useRef(postId);
  currentPostId.current = postId;

  useEffect(() => {
    requestVersion.current += 1;
    setResults(null);
  }, [postId, open]);

  const send = useCallback(
    async (recipientIds: number[]) => {
      if (requestLock.current || recipientIds.length === 0) return null;

      requestLock.current = true;
      setIsSending(true);
      setResults(null);
      const requestPostId = postId;
      const requestId = ++requestVersion.current;

      try {
        const response = await sharePost({
          postId: requestPostId,
          recipientIds,
        });
        if (
          currentPostId.current !== requestPostId ||
          requestVersion.current !== requestId
        ) {
          return null;
        }

        setResults(response.data.results);
        return response.data.results;
      } catch (error) {
        if (
          currentPostId.current !== requestPostId ||
          requestVersion.current !== requestId
        ) {
          return null;
        }

        throw error;
      } finally {
        requestLock.current = false;
        setIsSending(false);
      }
    },
    [postId],
  );

  const clearResults = useCallback(() => {
    setResults(null);
  }, []);

  return { isSending, results, send, clearResults };
}

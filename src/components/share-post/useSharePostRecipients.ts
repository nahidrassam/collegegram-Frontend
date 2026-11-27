import { useEffect, useRef, useState } from "react";
import { getShareRecipients } from "@/api/sharePost";
import type { ShareRecipient } from "@/types/sharePost";

export function useSharePostRecipients(open: boolean) {
  const [recipients, setRecipients] = useState<ShareRecipient[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestRef = useRef<Promise<ShareRecipient[]> | null>(null);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setSelectedIds([]);
      return;
    }

    let active = true;
    setError(null);

    if (hasLoadedRef.current) return;

    setIsLoading(true);

    const request =
      requestRef.current ??
      (requestRef.current = getShareRecipients());

    request
      .then((result) => {
        if (!active) return;
        setRecipients(result);
        hasLoadedRef.current = true;
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "دریافت مخاطبان با خطا روبه‌رو شد",
        );
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
        requestRef.current = null;
      });

    return () => {
      active = false;
    };
  }, [open]);

  function toggleRecipient(id: number) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    );
  }

  const selectedRecipients = selectedIds
    .map((id) => recipients.find((recipient) => recipient.id === id))
    .filter((recipient): recipient is ShareRecipient => recipient !== undefined);

  return {
    recipients,
    selectedIds,
    selectedRecipients,
    isLoading,
    error,
    toggleRecipient,
  };
}

import { useEffect, useRef, useState } from "react";
import { getMessageRecipients } from "@/api/messages";
import type { MessageRecipient } from "@/types/message";

export function useNewMessageRecipients(open: boolean) {
  const [recipients, setRecipients] = useState<MessageRecipient[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestRef = useRef<Promise<MessageRecipient[]> | null>(null);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!open || hasLoadedRef.current) return;

    let active = true;
    setIsLoading(true);

    const request =
      requestRef.current ??
      (requestRef.current = getMessageRecipients());

    request
      .then((result) => {
        if (!active) return;
        setError(null);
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

  return { recipients, isLoading, error };
}

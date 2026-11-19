import { useCallback, useEffect, useState } from "react";
import { getNotifications } from "@/api/notifications";
import type { NotificationItem } from "@/types/notification";

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  const reloadNotifications = useCallback(() => {
    setReloadVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadNotifications() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getNotifications(controller.signal);

        if (controller.signal.aborted) return;

        if (!response.success) {
          throw new Error("دریافت اعلان‌ها ناموفق بود.");
        }

        setNotifications(response.result);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "دریافت اعلان‌ها ناموفق بود.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadNotifications();

    return () => {
      controller.abort();
    };
  }, [reloadVersion]);

  return {
    notifications,
    isLoading,
    error,
    reloadNotifications,
  };
}

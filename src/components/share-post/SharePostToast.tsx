import { useCallback, useEffect, useRef, useState } from "react";

export type ShareToastTone = "success" | "error";

interface ShareToast {
  message: string;
  tone: ShareToastTone;
}

export function useSharePostToast() {
  const [toast, setToast] = useState<ShareToast | null>(null);
  const [visible, setVisible] = useState(false);
  const fadeTimer = useRef<number | null>(null);
  const removeTimer = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (fadeTimer.current !== null) {
      window.clearTimeout(fadeTimer.current);
      fadeTimer.current = null;
    }

    if (removeTimer.current !== null) {
      window.clearTimeout(removeTimer.current);
      removeTimer.current = null;
    }
  }, []);

  const showToast = useCallback(
    (message: string, tone: ShareToastTone = "success") => {
      clearTimers();
      setToast({ message, tone });
      setVisible(true);

      fadeTimer.current = window.setTimeout(() => {
        setVisible(false);
      }, 2200);

      removeTimer.current = window.setTimeout(() => {
        setToast(null);
        removeTimer.current = null;
      }, 2500);
    },
    [clearTimers],
  );

  useEffect(() => clearTimers, [clearTimers]);

  return { toast, toastVisible: visible, showToast };
}

interface SharePostToastProps {
  message: string;
  tone: ShareToastTone;
  visible: boolean;
}

export function SharePostToast({
  message,
  tone,
  visible,
}: SharePostToastProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={`fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full px-5 py-3 text-sm text-white shadow-lg transition-opacity duration-300 ${
        tone === "error" ? "bg-[#B3261E]" : "bg-[#1F1A17]"
      } ${visible ? "opacity-100" : "opacity-0"}`}
    >
      {message}
    </div>
  );
}

import { useEffect, useState } from "react";

interface Props {
  show: boolean;
  onHide: () => void;
}

export function CommentSuccessToast({ show, onHide }: Props) {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    if (show) {
      setVisible(true);
      return;
    }

    const timeoutId = window.setTimeout(() => setVisible(false), 200);
    return () => window.clearTimeout(timeoutId);
  }, [show]);

  useEffect(() => {
    if (!show) return;

    const timeoutId = window.setTimeout(onHide, 2500);
    return () => window.clearTimeout(timeoutId);
  }, [show, onHide]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#1F1A17] px-5 py-3 text-sm text-white shadow-lg transition-opacity duration-200 ${
        show ? "opacity-100" : "opacity-0"
      }`}
    >
      ثبت دیدگاه موفقیت‌آمیز بود
    </div>
  );
}

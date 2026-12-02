import { useEffect, useRef, useState } from "react";
import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

interface PostOptionsMenuProps {
  isOwner: boolean;
  onEdit: () => void;
  onCopyLink: () => Promise<void>;
  onDelete: () => Promise<void>;
}

export function PostOptionsMenu({
  isOwner,
  onEdit,
  onCopyLink,
  onDelete,
}: PostOptionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState("");
  const [deleteFeedback, setDeleteFeedback] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function runAction(action: () => void) {
    setIsOpen(false);
    action();
  }

  async function handleCopyLink() {
    setCopyFeedback("");

    try {
      await onCopyLink();
      setCopyFeedback("لینک پست کپی شد");
      setIsOpen(false);
    } catch {
      setCopyFeedback("کپی لینک انجام نشد");
    }
  }

  async function handleDelete() {
    setDeleteFeedback("");
    if (!window.confirm("از حذف این پست مطمئنی؟")) return;

    try {
      await onDelete();
      setDeleteFeedback("پست حذف شد");
      setIsOpen(false);
    } catch {
      setDeleteFeedback("حذف پست انجام نشد");
    }
  }

  return (
    <div ref={containerRef} className="relative shrink-0" dir="rtl">
      <button
        type="button"
        aria-label="گزینه‌های بیشتر"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex size-8 items-center justify-center rounded-full text-[#70655E] transition hover:bg-[#F6F2EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B94418]"
      >
        <MoreHorizontal aria-hidden="true" className="size-5" />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="گزینه‌های پست"
          className="absolute end-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-[#EBE2DA] bg-white p-1.5 shadow-[0_8px_28px_rgba(31,26,23,0.14)]"
        >
          {isOwner && (
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onEdit)}
              className="flex min-h-10 w-full items-center justify-between rounded-xl bg-[#F6F2F0] px-3 text-right text-sm font-medium text-[#1F1A17] transition hover:bg-[#F0EAE6] focus-visible:outline-2 focus-visible:outline-[#B94418]"
            >
              <span>ویرایش پست</span>
              <Pencil aria-hidden="true" className="size-4" />
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => void handleCopyLink()}
            className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-right text-sm font-medium text-[#1F1A17] transition hover:bg-[#F6F2EE] focus-visible:outline-2 focus-visible:outline-[#B94418]"
          >
            <span>کپی لینک پست</span>
            <Copy aria-hidden="true" className="size-4" />
          </button>

          {isOwner && (
            <>
              <div aria-hidden="true" className="mx-2 my-1 h-px bg-[#EBE2DA]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => void handleDelete()}
                className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-right text-sm font-medium text-[#C62828] transition hover:bg-[#FFF1F0] focus-visible:outline-2 focus-visible:outline-[#C62828]"
              >
                <span>حذف پست</span>
                <Trash2 aria-hidden="true" className="size-4" />
              </button>
            </>
          )}
        </div>
      )}

      {copyFeedback && (
        <p
          role="status"
          aria-live="polite"
          className="absolute end-0 top-full z-50 mt-2 whitespace-nowrap rounded-lg bg-[#1F1A17] px-3 py-2 text-xs text-white shadow-lg"
        >
          {copyFeedback}
        </p>
      )}

      {deleteFeedback && (
        <p
          role="status"
          aria-live="polite"
          className="absolute end-0 top-full z-50 mt-2 whitespace-nowrap rounded-lg bg-[#1F1A17] px-3 py-2 text-xs text-white shadow-lg"
        >
          {deleteFeedback}
        </p>
      )}
    </div>
  );
}

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

interface PostOptionsMenuProps {
  isOwner: boolean;
  onEdit: () => void;
  onCopyLink: () => Promise<void>;
  onDelete: () => Promise<void>;
}

interface MenuPosition {
  top: number;
  left: number;
}

export function PostOptionsMenu({
  isOwner,
  onEdit,
  onCopyLink,
  onDelete,
}: PostOptionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const [feedback, setFeedback] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const triggerRect = trigger.getBoundingClientRect();
    const menuRect = menuRef.current?.getBoundingClientRect();
    const menuWidth =
      menuRect?.width ?? Math.min(224, window.innerWidth - 16);
    const menuHeight = menuRect?.height ?? (isOwner ? 150 : 60);
    const maxLeft = Math.max(8, window.innerWidth - menuWidth - 8);
    const left = Math.min(
      Math.max(8, triggerRect.right - menuWidth),
      maxLeft,
    );

    const spaceBelow = window.innerHeight - triggerRect.bottom;
    const preferredTop =
      spaceBelow >= menuHeight + 16
        ? triggerRect.bottom + 8
        : triggerRect.top - menuHeight - 8;
    const maxTop = Math.max(8, window.innerHeight - menuHeight - 8);
    const top = Math.min(Math.max(8, preferredTop), maxTop);

    setPosition({ top, left });
  }, [isOwner]);

  function toggleMenu() {
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    setFeedback("");
    updatePosition();
    setIsOpen(true);
  }

  useLayoutEffect(() => {
    if (isOpen) updatePosition();
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;

      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, updatePosition]);

  function runAction(action: () => void) {
    setIsOpen(false);
    action();
  }

  async function handleCopyLink() {
    setFeedback("");

    try {
      await onCopyLink();
      setFeedback("لینک پست کپی شد");
      setIsOpen(false);
    } catch {
      setFeedback("کپی لینک انجام نشد");
    }
  }

  async function handleDelete() {
    setFeedback("");
    if (!window.confirm("از حذف این پست مطمئنی؟")) return;

    try {
      await onDelete();
      setFeedback("پست حذف شد");
      setIsOpen(false);
    } catch {
      setFeedback("حذف پست انجام نشد");
    }
  }

  return (
    <div className="shrink-0" dir="rtl">
      <button
        ref={triggerRef}
        type="button"
        aria-label="گزینه‌های بیشتر"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={toggleMenu}
        className="flex size-8 items-center justify-center rounded-full text-[#70655E] transition hover:bg-[#F6F2EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B94418]"
      >
        <MoreHorizontal aria-hidden="true" className="size-5" />
      </button>

      {isOpen &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            aria-label="گزینه‌های پست"
            className="fixed z-[100] max-h-[calc(100dvh-1rem)] w-[min(14rem,calc(100vw-1rem))] overflow-y-auto rounded-2xl border border-[#EBE2DA] bg-white p-1.5 shadow-[0_8px_28px_rgba(31,26,23,0.14)]"
            style={{ top: position.top, left: position.left }}
          >
            {isOwner && (
              <button
                type="button"
                onClick={() => runAction(onEdit)}
                className="flex min-h-10 w-full items-center justify-between rounded-xl bg-[#F6F2F0] px-3 text-right text-sm font-medium text-[#1F1A17] transition hover:bg-[#F0EAE6] focus-visible:outline-2 focus-visible:outline-[#B94418]"
              >
                <span>ویرایش پست</span>
                <Pencil aria-hidden="true" className="size-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-right text-sm font-medium text-[#1F1A17] transition hover:bg-[#F6F2EE] focus-visible:outline-2 focus-visible:outline-[#B94418]"
            >
              <span>کپی لینک پست</span>
              <Copy aria-hidden="true" className="size-4" />
            </button>

            {isOwner && (
              <>
                <div
                  aria-hidden="true"
                  className="mx-2 my-1 h-px bg-[#EBE2DA]"
                />
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-right text-sm font-medium text-[#C62828] transition hover:bg-[#FFF1F0] focus-visible:outline-2 focus-visible:outline-[#C62828]"
                >
                  <span>حذف پست</span>
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </>
            )}

            {feedback && (
              <p
                role="status"
                aria-live="polite"
                className="px-3 py-2 text-xs text-[#70655E]"
              >
                {feedback}
              </p>
            )}
          </div>,
          document.body,
        )}

      {!isOpen && feedback && (
        <p role="status" aria-live="polite" className="sr-only">
          {feedback}
        </p>
      )}
    </div>
  );
}

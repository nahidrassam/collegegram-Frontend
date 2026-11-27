import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

interface Props {
  author: ReactNode;
  media: ReactNode;
  actions: ReactNode;
  caption: ReactNode;
  comments: ReactNode;
  composer: ReactNode;
  onBack: () => void;
}

export function PostDetailMobile({
  author,
  media,
  actions,
  caption,
  comments,
  composer,
  onBack,
}: Props) {
  return (
    <div className="flex h-full flex-col bg-white md:hidden" dir="rtl">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[#EBE2DA] px-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت"
          className="flex size-9 items-center justify-center"
        >
          <ChevronRight aria-hidden="true" />
        </button>
        <span className="font-bold">پست</span>
      </header>

      {author}

      <div className="h-[min(52dvh,520px)] shrink-0">{media}</div>

      {actions}

      {caption}

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {comments}
      </div>

      {composer}
    </div>
  );
}

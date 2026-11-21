import type { ReactNode } from "react";
import { X } from "lucide-react";

interface Props {
  panel: ReactNode;
  media: ReactNode;
  onClose: () => void;
}

export function PostDetailDesktop({ panel, media, onClose }: Props) {
  return (
    <div className="hidden h-full items-center justify-center p-8 md:flex">
      <button
        type="button"
        onClick={onClose}
        aria-label="بستن"
        className="absolute left-5 top-5 flex size-11 items-center justify-center rounded-full bg-black/50 text-white"
      >
        <X aria-hidden="true" />
      </button>

      <section
        dir="ltr"
        className="grid h-[min(82vh,900px)] w-full max-w-[1320px] grid-cols-[minmax(360px,0.8fr)_minmax(480px,1.2fr)] overflow-hidden rounded-3xl bg-white"
      >
        {panel}
        {media}
      </section>
    </div>
  );
}

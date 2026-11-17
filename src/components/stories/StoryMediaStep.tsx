import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { Image, Upload } from "lucide-react";

interface StoryMediaStepProps {
  selectedFile: File | null;
  onSelectFile: (file: File) => void;
}

function StoryMediaStep({ selectedFile, onSelectFile }: StoryMediaStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  function selectFile(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("لطفاً یک فایل تصویری انتخاب کن.");
      return;
    }

    setError("");
    onSelectFile(file);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  return (
    <section className="flex w-full flex-col items-center p-6" dir="rtl">
      <div
        className={`relative flex h-[300px] w-full flex-col items-center justify-center gap-[10px] overflow-hidden rounded-[20px] border-[1.5px] border-dashed px-6 py-8 text-center transition-colors ${
          isDragging
            ? "border-[#d43a0c] bg-[#fff0ea]"
            : "border-[#e6e2dc] bg-[#f8f7f4]"
        }`}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        aria-label="ناحیهٔ انتخاب تصویر استوری"
      >
        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt="پیش‌نمایش تصویر انتخاب‌شده برای استوری"
              className="absolute inset-0 size-full object-contain"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-[#d43a0c63] px-4 py-3 text-right text-white">
              <span className="min-w-0 truncate text-xs">
                {selectedFile?.name}
              </span>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="shrink-0 rounded-full bg-primary-foreground px-3 py-2 text-xs font-bold text-foreground transition-colors hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                تغییر عکس
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white">
              <Image
                aria-hidden="true"
                size={24}
                strokeWidth={1.8}
                className="text-[#70655e]"
              />
            </div>

            <p className="text-base font-bold leading-6 text-[#1c1917]">
              عکس را اینجا رها کن
            </p>
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleInputChange}
          aria-label="انتخاب تصویر از دستگاه"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-9 items-center justify-center gap-2 rounded-full bg-[#d43a0c] px-4 text-[13px] font-bold leading-[18px] text-white transition-colors hover:bg-[#c33308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d43a0c] focus-visible:ring-offset-2"
        >
          انتخاب از دستگاه
          <Upload aria-hidden="true" size={18} strokeWidth={2} />
        </button>

        {error && (
          <p role="alert" className="text-xs leading-[18px] text-[#b3261e]">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}

export default StoryMediaStep;

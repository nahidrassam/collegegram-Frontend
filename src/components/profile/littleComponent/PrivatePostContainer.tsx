import { Lock } from "lucide-react";

export function PrivatePostContainer() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3">
      <Lock className="text-[#57534E]" />
      <h1 className="text-[16px] font-bold">این حساب خصوصی است</h1>
      <p className="text-[13px] text-[#57534E]">
        برای دیدن پست ها و استوری ها،درخواست دنبال کردن بفرست. بعد از پذیرفتن
        محتوا اینجا می‌آید.
      </p>
    </div>
  );
}

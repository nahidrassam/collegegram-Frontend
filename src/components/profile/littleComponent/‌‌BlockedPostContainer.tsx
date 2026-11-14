import { Shield } from "lucide-react";

export function BlockedPostContainer() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3">
      <Shield className="text-[#57534E]" />
      <h1 className="text-[16px] font-bold">این حساب مسدود است</h1>
      <p className="text-[13px] text-[#57534E]">
        تا وقتی مسدودی را برنداری، پروفایل و پست های این حساب دیده نمیشود.
      </p>
    </div>
  );
}

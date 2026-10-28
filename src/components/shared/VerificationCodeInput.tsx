
import { Check } from "lucide-react";

function VerificationCodeInput() {
  return (
    <div className="flex h-[112px] w-[390px] shrink-0 flex-col gap-[6px] bg-card pb-[40px]">
      <p className="h-[18px] w-full shrink-0 text-right font-sans text-[12.5px] leading-[18px] font-semibold text-muted-foreground">
        کد ارسال‌شده به sample@test.com
      </p>

      <div className="relative h-[var(--input-height)] w-[var(--input-width)] shrink-0">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          aria-label="کد تأیید شش رقمی"
          placeholder="– – – – – –"
          className="h-full w-full rounded-[var(--input-radius)] border-[var(--input-border-width)] border-input-border bg-input py-0 pl-[14px] pr-[42px] text-center font-sans text-[14px] leading-[20px] text-foreground placeholder:text-foreground placeholder:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        <div className="pointer-events-none absolute right-[14px] top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border border-input-border bg-card">
          <Check className="size-[12px] text-primary" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
}

export default VerificationCodeInput;

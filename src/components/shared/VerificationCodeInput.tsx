import { useState } from "react";
import { Check } from "lucide-react";

interface VerificationCodeInputProps {
  onValidityChange: (isValid: boolean) => void;
  onCodeChange: (code: string) => void;
  showSentTo?: string;
}

function VerificationCodeInput({
  onValidityChange,
  onCodeChange,
  showSentTo = "کد ارسال‌شده به sample@test.com",
}: VerificationCodeInputProps) {
  const [code, setCode] = useState("");
  const [isTouched, setIsTouched] = useState(false);

  const isCodeValid = code.length === 6;
  const isInvalid = isTouched && code.length > 0 && !isCodeValid;
  const isRequired = isTouched && code.length === 0;

  function handleCodeChange(value: string) {
    const sanitizedValue = value.replace(/\D/g, "").slice(0, 6);

    setCode(sanitizedValue);
    setIsTouched(false);
    onCodeChange(sanitizedValue);
    onValidityChange(sanitizedValue.length === 6);
  }

  return (
    <div className="flex w-full max-w-[390px] flex-col gap-[6px] pb-8">
      <p className="h-[18px] w-full shrink-0 text-right font-sans text-[12.5px] leading-[18px] font-semibold text-muted-foreground">
        {showSentTo}
      </p>

      <div className="relative h-[var(--input-height)] w-full max-w-[var(--input-width)] shrink-0">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={(event) => handleCodeChange(event.target.value)}
          onBlur={() => setIsTouched(true)}
          aria-label="کد تأیید شش رقمی"
          aria-invalid={isInvalid || isRequired}
          placeholder="– – – – – –"
          className={`box-border h-full w-full rounded-[12px] border-[1.5px] bg-[#FAF5F0] py-0 pl-[14px] pr-[42px] text-center font-sans text-[14px] leading-[20px] text-foreground placeholder:text-foreground placeholder:opacity-100 focus:outline-none focus:ring-0 ${
            isInvalid || isRequired ? "border-[#B3261E]" : "border-[#DCD0C7]"
          }`}
        />

        <div className="pointer-events-none absolute right-[14px] top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border border-input-border bg-card">
          <Check className="size-[12px] text-[#70655E]" strokeWidth={3} />
        </div>
      </div>

      {isRequired && (
        <p className="text-right font-sans text-[11px] leading-5 font-normal text-[#B3261E]">
          وارد کردن کد تأیید الزامی است.
        </p>
      )}

      {isInvalid && (
        <p className="text-right font-sans text-[11px] leading-5 font-normal text-[#B3261E]">
          کد تأیید باید دقیقاً ۶ رقم باشد.
        </p>
      )}
    </div>
  );
}

export default VerificationCodeInput;

import { useState } from "react";
import type { FocusEvent } from "react";
import { LockKeyhole, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/shared/InputComponent";

export function isPasswordValid(password: string): boolean {
  return (
    password.length >= 8 &&
    password.length <= 32 &&
    /^[\x21-\x7E]+$/.test(password) &&
    /[0-9]/.test(password) &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[!-/:-@[-`{-~]/.test(password)
  );
}
interface PasswordInputProps {
  password: string;
  onPasswordChange: (password: string) => void;
  label?: string;
}

function PasswordInput({
  password,
  onPasswordChange,
  label = "گذرواژه",
}: PasswordInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const [showErrors, setShowErrors] = useState(false);

  const isRequired = showErrors && password.length === 0;
  const isInvalid =
    showErrors && password.length > 0 && !isPasswordValid(password);

  const hasError = isRequired || isInvalid;

  function handleFocus() {
    setShowErrors(false);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    setShowErrors(true);
  }

  return (
    <div className="flex w-full max-w-[390px] flex-col gap-[6px] pb-[20px]">
      <label
        htmlFor="new-password"
        className="h-[18px] w-full whitespace-nowrap text-right font-(--font-sans) text-[12.5px] leading-[18px] font-semibold text-muted-foreground"
      >
        {label}
      </label>
      <div
        className="relative w-full"
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        <Input
          id="new-password"
          type={isPasswordVisible ? "text" : "password"}
          name="password"
          value={password}
          required
          autoComplete="new-password"
          aria-invalid={hasError}
          className={`h-12 w-full rounded-[12px] border-[1.5px] bg-input px-[14px] py-0 pe-10 ps-10 ${
            hasError ? "border-[#B3261E]" : "border-input-border"
          }`}
          onChange={(event) => onPasswordChange(event.target.value)}
        />

        <button
          type="button"
          aria-label={isPasswordVisible ? "مخفی کردن گذرواژه" : "نمایش گذرواژه"}
          onClick={() => setIsPasswordVisible((visible) => !visible)}
          className="absolute left-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-muted-foreground"
        >
          {isPasswordVisible ? (
            <EyeOff size={17} strokeWidth={1.5} />
          ) : (
            <Eye size={17} strokeWidth={1.5} />
          )}
        </button>

        <LockKeyhole
          size={17}
          strokeWidth={1.5}
          className={`absolute right-3 top-1/2 -translate-y-1/2 ${
            hasError ? "text-[#B3261E]" : "text-muted-foreground"
          }`}
        />
      </div>

      {isRequired && (
        <p className="text-right text-xs text-[#B3261E]">
          وارد کردن گذرواژه الزامی است.
        </p>
      )}

      {isInvalid && (
        <p className="text-right text-xs text-[#B3261E]">
          گذرواژه باید بین ۸ تا ۳۲ کاراکتر و شامل حداقل یک عدد، یک حرف کوچک، یک
          حرف بزرگ و یک کاراکتر خاص باشد (بدون فاصله).
        </p>
      )}
    </div>
  );
}

export default PasswordInput;

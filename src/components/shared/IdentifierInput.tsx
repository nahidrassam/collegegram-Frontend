import { UserRound } from "lucide-react";
import { Input } from "@/components/shared/InputComponent";

interface IdentifierInputProps {
  identifier: string;
  isValid: boolean;
  isTouched: boolean;
  onBlur: () => void;
  onInputChange: (identifier: string) => void;
}

function IdentifierInput(props: IdentifierInputProps) {
  const isInvalid = props.isTouched && !props.isValid;
  const isInvalidEmpty = props.isTouched && !props.identifier.trim();

  return (
    <div className="flex w-full max-w-[390px] flex-col gap-[6px] pb-[32px]">
      <label
        htmlFor="identifier"
        className=" whitespace-nowrap h-[18px] w-[28px] text-right font-(--font-sans) text-[12.5px] leading-[18px] font-semibold text-muted-foreground"
      >
        نام‌کاربری یا ایمیل
      </label>

      <div className="relative w-full">
        <Input
          id="identifier"
          type="text"
          name="identifier"
          value={props.identifier}
          required
          aria-invalid={isInvalid}
          aria-describedby={isInvalid ? "identifier-error" : undefined}
          className={`h-12 w-full rounded-[12px] border-[1.5px] bg-input px-[14px] pr-10 py-0 focus-visible:ring-0 focus-visible:ring-offset-0 ${
            isInvalid
              ? "border-[#B3261E] focus-visible:border-[#B3261E]"
              : "border-input-border"
          }`}
          onChange={(event) => {
            props.onInputChange(event.target.value);
          }}
          onBlur={props.onBlur}
        />

        <div className="absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center">
          <UserRound
            size={17}
            strokeWidth={1.5}
            className={isInvalid ? "text-[#B3261E]" : "text-muted-foreground"}
          />
        </div>
      </div>

      {isInvalidEmpty ? (
        <p
          id="identifier-error"
          className="h-5 text-right font-(--font-sans) text-[11px] leading-5 font-normal text-[#B3261E]"
        >
          وارد کردن نام کاربری یا ایمیل الزامی است
        </p>
      ) : isInvalid ? (
        <p
          id="identifier-error"
          className="h-5 text-right font-(--font-sans) text-[11px] leading-5 font-normal text-[#B3261E]"
        >
          ورودی معتبر نیست
        </p>
      ) : null}
    </div>
  );
}

export default IdentifierInput;

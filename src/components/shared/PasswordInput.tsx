import { Input } from "@/components/ui/InputComponent";
import { useState } from "react";
import { LockKeyhole, Eye, EyeOff } from "lucide-react";

interface PasswordInputProps {
  password: string;
  isValid: boolean;
  hasTyped: boolean;
  onPasswordChange: (password: string) => void;
}

function PasswordInput(props: PasswordInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isInvalid = props.hasTyped && !props.isValid;

  return (
    <div className="flex h-[92px] w-[390px] self-start flex-col gap-[6px] pb-5">
      <label
        htmlFor="password"
        className="h-[18px] w-[36px] text-right font-(--font-sans) text-[12.5px] leading-[18px] font-semibold text-muted-foreground"
      >
        گذرواژه
      </label>

      <div className="relative w-[390px]">
        <Input
          id="password"
          type={isPasswordVisible ? "text" : "password"}
          name="password"
          value={props.password}
          required
          minLength={8}
          maxLength={32}
          aria-invalid={isInvalid}
          className={`h-12 w-full rounded-[12px] border-[1.5px] bg-input px-[14px] py-0 pe-10 ps-10 ${
            isInvalid ? "border-destructive" : "border-input-border"
          }`}
          onChange={(event) => {
            props.onPasswordChange(event.target.value);
          }}
        />

        <button
          type="button"
          aria-label={isPasswordVisible ? "مخفی کردن گذرواژه" : "نمایش گذرواژه"}
          onClick={() => setIsPasswordVisible((visible) => !visible)}
          className="absolute left-3 top-1/2  flex h-5 w-5 -translate-y-1/2 items-center justify-center text-muted-foreground"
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
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    </div>
  );
}

export default PasswordInput;

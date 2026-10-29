import { Mail } from "lucide-react";
import { Input } from "@/components/ui/InputComponent";

interface EmailInputProps {
  email: string;
  isValid: boolean;
  hasTyped: boolean;
  onEmailChange: (email: string) => void;
}

function EmailInput(props: EmailInputProps) {
  const isInvalid = props.hasTyped && !props.isValid;

  return (
    <div className="flex h-[104px] w-[390px] self-start flex-col gap-[6px] pb-8">
      <label
        htmlFor="email"
        className="h-[18px] w-[28px] text-right font-(--font-sans) text-[12.5px] leading-[18px] font-semibold text-muted-foreground"
      >
        ایمیل
      </label>

      <div className="relative w-[390px]">
        <Input
          id="email"
          type="email"
          name="email"
          value={props.email}
          required
          aria-invalid={isInvalid}
          className={`h-12 w-full rounded-[12px] border-[1.5px] bg-input px-[14px] py-0 pe-10 ${
            isInvalid ? "border-destructive" : "border-input-border"
          }`}
          onChange={(event) => {
            props.onEmailChange(event.target.value);
          }}
        />

        <div className="absolute start-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center">
          <Mail size={17} strokeWidth={1.5} className="text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}

export default EmailInput;

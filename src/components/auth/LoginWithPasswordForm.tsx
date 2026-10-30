import AuthHeader from "@/components/shared/AuthHeader";
import EmailInput from "@/components/shared/EmailInput";
import PasswordInput from "@/components/shared/PasswordInput";
import { Input } from "@/components/ui/InputComponent";
import { AtSign } from "lucide-react";
import { useState } from "react";

function LoginWithPasswordForm() {
  const [isValid, setIsValid] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [isEmailTouched, setIsEmailTouched] = useState(false);

  const [userName, setUserName] = useState<string>("");
  const [isUsernameValid, setIsUsernameValid] = useState(false);
  const [isUsernameTouched, setIsUsernameTouched] = useState(false);

  const [password, setPassword] = useState<string>("");
  const [isPasswordValid, setIsPasswordValid] = useState(false);
  const [hasPasswordTyped, setHasPasswordTyped] = useState(false);

  function handleEmailChange(email: string) {
    setEmail(email);
    setIsValid(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    setIsEmailTouched(false);
  }

  function handleEmailError() {
    setIsEmailTouched(true);
  }

  function handleUsernameChange(username: string) {
    setUserName(username);
    setIsUsernameValid(/^(?=.*[a-z])[a-z0-9]{5,}$/.test(username));
    setIsUsernameTouched(false);
  }

  function handleUsernameBlur() {
    setIsUsernameTouched(true);
  }

  function handlePasswordChange(password: string) {
    setPassword(password);
    setHasPasswordTyped(password.length > 0);
    setIsPasswordValid(/^[a-zA-Z0-9]{8,32}$/.test(password));
  }

  const isUsernameEmpty = isUsernameTouched && !userName.trim();
  const isUsernameInvalid = isUsernameTouched && !isUsernameValid;

  return (
    <div className="box-border h-174.5 w-142.5 rounded-2xl bg-card px-10 py-6">
      <AuthHeader activePage="signup" />

      <div className="mt-6 flex h-138.5 w-[490px] flex-col items-center">
        <div className="mb-8 flex flex-col items-center gap-2">
          <h1 className="h-8.5 w-45.75 text-center font-(--font-sans) text-[25px] leading-8.5 font-extrabold text-foreground">
            ساخت حساب تازه
          </h1>

          <p className="h-[20px] w-[115px] text-right font-(--font-sans) text-[13.5px] leading-[20px] font-normal text-muted-foreground">
            چند ثانیه وقت می‌برد.
          </p>
        </div>

        <EmailInput
          email={email}
          isValid={isValid}
          isTouched={isEmailTouched}
          onEmailChange={handleEmailChange}
          onBlur={handleEmailError}
        />

        {/* Username input */}
        <div className="flex w-[390px] flex-col gap-[6px] pb-8">
          <label
            htmlFor="username"
            className="h-[18px] w-[49px] text-right font-(--font-sans) text-[12.5px] leading-[18px] font-semibold text-muted-foreground"
          >
            نام کاربری
          </label>

          <div className="relative w-full">
            <Input
              id="username"
              type="text"
              name="username"
              autoComplete="username"
              value={userName}
              required
              aria-invalid={isUsernameInvalid}
              aria-describedby={
                isUsernameInvalid ? "username-error" : undefined
              }
              className={`h-12 w-full rounded-[12px] border-[1.5px] bg-input px-[14px] pr-10 ${
                isUsernameInvalid ? "border-[#B3261E]" : "border-input-border"
              }`}
              onChange={(event) => {
                handleUsernameChange(event.target.value);
              }}
              onBlur={handleUsernameBlur}
            />

            <div className="absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center">
              <AtSign
                size={17}
                strokeWidth={1.5}
                className={
                  isUsernameInvalid ? "text-[#B3261E]" : "text-muted-foreground"
                }
              />
            </div>
          </div>

          {isUsernameEmpty ? (
            <p
              id="username-error"
              className="h-5 text-right font-(--font-sans) text-[11px] leading-5 font-normal text-[#B3261E]"
            >
              وارد کردن نام کاربری الزامی است
            </p>
          ) : isUsernameInvalid ? (
            <p
              id="username-error"
              className="text-right font-(--font-sans) text-[11px] leading-5 font-normal text-[#B3261E]"
            >
              نام کاربری باید حداقل ۵ کاراکتر داشته باشد و فقط شامل حروف کوچک
              انگلیسی و اعداد باشد؛ همچنین باید حداقل یک حرف انگلیسی داشته باشد.
            </p>
          ) : null}
        </div>

        <PasswordInput
          password={password}
          isValid={isPasswordValid}
          hasTyped={hasPasswordTyped}
          onPasswordChange={handlePasswordChange}
        />
      </div>
    </div>
  );
}

export default LoginWithPasswordForm;

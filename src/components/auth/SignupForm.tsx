import AuthHeader from "@/components/shared/AuthHeader";
import EmailInput from "@/components/shared/EmailInput";
import PasswordInput, {
  isPasswordValid as checkPasswordValidity,
} from "@/components/shared/PasswordInput";
import { Input } from "@/components/shared/InputComponent";
import { AtSign } from "lucide-react";
import { useState } from "react";
import CheckboxComponent from "@/components/shared/CheckboxComponent";
import ButtonComponent from "../shared/ButtonComponent";
import { signup } from "@/api/auth";
import { Link, useNavigate } from "react-router";

function SignupForm() {
  const [isValid, setIsValid] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [isEmailTouched, setIsEmailTouched] = useState(false);

  const [userName, setUserName] = useState<string>("");
  const [isUsernameValid, setIsUsernameValid] = useState(false);
  const [isUsernameTouched, setIsUsernameTouched] = useState(false);

  const [password, setPassword] = useState<string>("");
  const [isPasswordValid, setIsPasswordValid] = useState(false);
  const [, setHasPasswordTyped] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const isSignupFormValid =
    isValid && isUsernameValid && isPasswordValid && isTermsAccepted;
  const navigate = useNavigate();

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
    setIsPasswordValid(checkPasswordValidity(password));
  }
  const isUsernameEmpty = isUsernameTouched && !userName.trim();
  const isUsernameInvalid = isUsernameTouched && !isUsernameValid;
  console.log({
    isValid,
    isUsernameValid,
    isPasswordValid,
    isSignupFormValid,
  });
  async function handleSignup() {
    setErrorMessage("");
    setIsLoading(true);

    try {
      const result = await signup(email, userName, password);

      if (result.success) {
        navigate("/LoginWithOTP", {
          state: {
            email: email,
          },
        });
      } else {
        setErrorMessage(result.message || "ثبت‌نام ناموفق بود.");
      }
    } catch (error) {
      setErrorMessage("خطایی رخ داد. لطفاً دوباره تلاش کن.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <div className="box-border w-full max-w-[570px] rounded-2xl bg-card px-4 py-6 sm:px-10 lg:min-h-174.5">
      <AuthHeader email={email} />{" "}
      <div className="mt-6 flex w-full flex-col items-center lg:min-h-138.5 lg:w-[490px]">
        <div className="mb-8 flex flex-col items-center gap-2">
          <h1 className="h-8.5 w-full text-center font-(--font-sans) text-[25px] leading-8.5 font-extrabold text-foreground">
            ساخت حساب تازه
          </h1>

          <p className="h-[20px] w-full text-center font-(--font-sans) text-[13.5px] leading-[20px] font-normal text-muted-foreground">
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
        <div className="flex w-full max-w-[390px] flex-col gap-[6px] pb-8">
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
          onPasswordChange={handlePasswordChange}
        />
        {errorMessage && (
          <p
            role="alert"
            className="w-full max-w-[390px] text-right text-[12px] leading-5 text-[#B3261E]"
          >
            {errorMessage}
          </p>
        )}
        <CheckboxComponent
          className="min-h-[60px] w-full max-w-[390px] gap-[10px] pt-[16px] pb-[24px] font-sans text-[13px] leading-[20px] font-normal text-right text-[#70655E]"
          description={
            <>
              با
              <span className="font-semibold text-[#B94418]">
                قوانین و حریم خصوصی
              </span>
              موافقم
            </>
          }
          onCheckedChange={setIsTermsAccepted}
        />
        <ButtonComponent
          title={isLoading ? "در حال ثبت‌نام..." : "ایجاد حساب"}
          isdisable={!isSignupFormValid || isLoading}
          onClick={handleSignup}
        />
        <div className="mt-3 flex w-full shrink-0 items-center justify-center gap-2">
          <span className="h-5 w-[107px] whitespace-nowrap text-[13.5px] leading-5 font-normal text-[#70655E]">
            قبلاً ثبت‌نام کرده‌اید؟
          </span>

          <Link
            to="/loginWithPass"
            state={{ email }}
            className="h-5 w-6 text-[13.5px] leading-5 font-bold text-primary"
          >
            ورود
          </Link>
        </div>
      </div>
    </div>
  );
}

export default SignupForm;

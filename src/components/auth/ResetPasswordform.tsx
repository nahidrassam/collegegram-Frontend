import { useEffect, useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";

import AuthHeader from "@/components/shared/AuthHeader";
import VerificationCodeInput from "@/components/shared/VerificationCodeInput";
import PasswordInput, {
  isPasswordValid,
} from "@/components/shared/PasswordInput";
import { Input } from "@/components/shared/InputComponent";
import ButtonComponent from "../shared/ButtonComponent";
import { resetPassword } from "@/api/auth";

interface ResetPasswordLocationState {
  email?: string;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "تغییر گذرواژه با خطا مواجه شد. لطفاً دوباره تلاش کنید.";
}

function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  const [otpCode, setOtpCode] = useState("");
  const [isCodeValid, setIsCodeValid] = useState(false);

  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  const [errorMessage, setErrorMessage] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const locationState = location.state as ResetPasswordLocationState | null;

  const email = locationState?.email ?? "";

  useEffect(() => {
    if (!email) {
      navigate("/reset/request", { replace: true });
    }
  }, [email, navigate]);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  const hasConfirmError = confirmPassword.length > 0 && !passwordsMatch;

  function handleCodeChange(value: string) {
    setOtpCode(value);
    setStatus("idle");
    setErrorMessage("");
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    setStatus("idle");
    setErrorMessage("");
  }

  function handleConfirmPasswordChange(value: string) {
    setConfirmPassword(value);
    setStatus("idle");
    setErrorMessage("");
  }

  async function handleResetPassword() {
    if (
      !email ||
      !isCodeValid ||
      !isPasswordValid(password) ||
      !passwordsMatch ||
      status === "loading"
    ) {
      return;
    }

    try {
      setStatus("loading");
      setErrorMessage("");

      const result = await resetPassword(email, otpCode, password);

      console.log(result.message);

      navigate("/loginWithPass", {
        replace: true,
        state: { email },
      });
    } catch (error) {
      setStatus("error");
      setErrorMessage(getErrorMessage(error));
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FAF5F0] p-4">
      <section className="box-border flex w-full max-w-[520px] shrink-0 flex-col rounded-[28px] border border-[#EBE2DA] bg-white px-4 pt-8 pb-4 lg:min-h-[652px]">
        <div className="mx-auto flex h-10 w-full max-w-[408px] shrink-0 items-center justify-between">
          <AuthHeader showAuthSwitch={false} />
        </div>

        <div className="mx-auto mt-8 flex w-full max-w-[390px] flex-col gap-6">
          <div className="flex flex-col items-start gap-2">
            <h1 className="text-right font-sans text-[25px] leading-[34px] font-extrabold text-[#1F1A17]">
              گذرواژه تازه
            </h1>

            <p className="text-right font-sans text-[13.5px] leading-5 text-[#70655E]">
              کد ارسال‌شده را وارد کنید و گذرواژه تازه بگذارید.
            </p>
          </div>

          <VerificationCodeInput
            showSentTo="کد تأیید ۶ رقمی"
            onValidityChange={setIsCodeValid}
            onCodeChange={handleCodeChange}
          />

          <div className="-mt-8">
            <PasswordInput
              password={password}
              onPasswordChange={handlePasswordChange}
              label="گذرواژه تازه"
            />
          </div>

          <div className="-mt-5 flex flex-col gap-2">
            <label
              htmlFor="confirm-password"
              className="text-right font-sans text-[12.5px] leading-[18px] font-semibold text-[#70655E]"
            >
              تکرار گذرواژه
            </label>

            <div className="relative w-full">
              <Input
                id="confirm-password"
                type={isConfirmVisible ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) =>
                  handleConfirmPasswordChange(event.target.value)
                }
                aria-invalid={hasConfirmError}
                className={`h-12 w-full rounded-[12px] border-[1.5px] bg-[#FAF5F0] py-0 pe-10 ps-10 ${
                  hasConfirmError ? "border-[#B3261E]" : "border-[#DCD0C7]"
                }`}
              />

              <button
                type="button"
                aria-label={
                  isConfirmVisible ? "مخفی کردن گذرواژه" : "نمایش گذرواژه"
                }
                onClick={() => setIsConfirmVisible((visible) => !visible)}
                className="absolute left-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-[#70655E]"
              >
                {isConfirmVisible ? (
                  <EyeOff size={17} strokeWidth={1.5} />
                ) : (
                  <Eye size={17} strokeWidth={1.5} />
                )}
              </button>

              <LockKeyhole
                size={17}
                strokeWidth={1.5}
                className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                  hasConfirmError ? "text-[#B3261E]" : "text-[#70655E]"
                }`}
              />
            </div>

            {hasConfirmError && (
              <p className="text-right text-xs text-[#B3261E]">
                گذرواژه‌ها با هم مطابقت ندارند.
              </p>
            )}
          </div>

          <ButtonComponent
            title={
              status === "loading" ? "در حال تغییر گذرواژه..." : "ذخیره گذرواژه"
            }
            isdisable={
              !email ||
              !isCodeValid ||
              !isPasswordValid(password) ||
              !passwordsMatch ||
              status === "loading"
            }
            onClick={handleResetPassword}
          />

          {status === "error" && (
            <p role="alert" className="text-right text-xs text-[#B3261E]">
              {errorMessage}
            </p>
          )}

          <div className="flex w-full shrink-0 flex-col items-start gap-1">
            <div className="flex h-5 w-full shrink-0 items-center justify-start text-right">
              <Link
                to="/Reset/Request"
                className="font-sans text-[13.5px] leading-5 font-normal text-[#70655E]"
              >
                تغییر شناسه →
              </Link>
            </div>

            <div className="mt-4 flex h-5 w-full shrink-0 items-center justify-start gap-2 whitespace-nowrap text-right">
              <span className="font-sans text-[13.5px] leading-5 font-normal text-[#70655E]">
                گذرواژه را به یاد آورده‌اید؟
              </span>

              <Link
                to="/login"
                className="font-sans text-[13.5px] leading-5 font-bold text-[#B94418]"
              >
                ورود
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ResetPasswordForm;

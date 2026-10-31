import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link } from "react-router";

import AuthHeader from "@/components/shared/AuthHeader";
import VerificationCodeInput from "@/components/shared/VerificationCodeInput";
import PasswordInput, {
  isPasswordValid,
} from "@/components/shared/PasswordInput";
import { Input } from "@/components/ui/InputComponent";
import ButtonComponent from "../ui/ButtonComponent";

function ResetPasswordRequestForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [isCodeValid, setIsCodeValid] = useState(false);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  const hasConfirmError = confirmPassword.length > 0 && !passwordsMatch;

  function handleResetPassword() {
    console.log("reset password submitted");
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FAF5F0] p-4">
      <section className="box-border flex h-[652px] w-[520px] shrink-0 flex-col rounded-[28px] border border-[#EBE2DA] bg-white px-4 pt-8 pb-4">
        <div className="mx-auto flex h-10 w-[408px] shrink-0 items-center justify-between">
          <AuthHeader showAuthSwitch={false} />
        </div>

        <div className="mx-auto mt-8 flex w-[390px] flex-col gap-6">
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
          />
          <div className="-mt-8">
            <PasswordInput
              password={password}
              onPasswordChange={setPassword}
              label="گذرواژه تازه"
            />
          </div>
          <div className="flex flex-col gap-2 -mt-5">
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
                onChange={(event) => setConfirmPassword(event.target.value)}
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
              <p className="text-right text-xs border-[#B3261E]">
                گذرواژه‌ها با هم مطابقت ندارند.
              </p>
            )}
          </div>

          <ButtonComponent
            title="ذخیره گذرواژه"
            isLink={false}
            isdisable={
              !isCodeValid || !isPasswordValid(password) || !passwordsMatch
            }
            onClick={handleResetPassword}
          />

          <div className="flex w-full flex-col items-start gap-1">
            <div className="flex h-5 w-full shrink-0 items-center justify-start text-right">
              <Link
                to="/signup"
                className="font-sans text-[13.5px] leading-5 font-normal text-[#70655E]"
              >
                تغییر شناسه →
              </Link>
            </div>

            <div className="flex h-5 w-full shrink-0 items-center justify-start gap-2 whitespace-nowrap text-right mt-4">
              <span className="font-sans text-[13.5px] leading-5 font-normal text-[#70655E]">
                گذرواژه را به یاد آورده‌اید؟
              </span>

              <Link
                to="/login"
                className="font-sans text-[13.5px] leading-5 font-bold text-[#B94418] "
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

export default ResetPasswordRequestForm;

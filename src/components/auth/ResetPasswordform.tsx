import { useState } from "react";
import AuthHeader from "@/components/shared/AuthHeader";
import VerificationCodeInput from "@/components/shared/VerificationCodeInput";
import PasswordInput from "@/components/shared/PasswordInput";
import { Input } from "@/components/ui/InputComponent";
import ButtonComponent from "../ui/ButtonComponent";

function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const isPasswordValid = /^[a-zA-Z0-9]{8,32}$/.test(password);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  function handlePasswordChange(value: string) {
    setPassword(value);
  }

  const HandleResetPassword = () => {
    console.log("resrepassword");
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FAF5F0] p-4">
      <section className="box-border flex h-[652px] w-[520px] shrink-0 flex-col rounded-[28px] border border-[#EBE2DA] bg-white p-4">
        <AuthHeader activePage="login" showAuthSwitch={false} />

        <div className="mx-auto mt-8 flex w-[390px] flex-col gap-6">
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-center font-sans text-[25px] leading-[34px] font-extrabold text-[#1F1A17]">
              گذرواژه تازه
            </h1>

            <p className="text-center font-sans text-[13.5px] leading-5 text-[#70655E]">
              کد ارسال‌شده را وارد کنید و گذرواژه تازه بگذارید.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-right font-sans text-[12.5px] leading-[18px] font-semibold text-[#70655E]">
              کد تأیید ۶ رقمی
            </label>
            <VerificationCodeInput />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="new-password"
              className="text-right font-sans text-[12.5px] leading-[18px] font-semibold text-[#70655E]"
            >
              گذرواژه تازه
            </label>

            <PasswordInput
              password={password}
              isValid={isPasswordValid}
              hasTyped={password.length > 0}
              onPasswordChange={handlePasswordChange}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="confirm-password"
              className="text-right font-sans text-[12.5px] leading-[18px] font-semibold text-[#70655E]"
            >
              تکرار گذرواژه
            </label>

            <Input
              id="confirm-password"
              type="password"
              autoComplete="off"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              aria-invalid={confirmPassword.length > 0 && !passwordsMatch}
              className={`h-12 w-full rounded-[12px] border-[1.5px] bg-[#FAF5F0] px-[14px] ${
                confirmPassword.length > 0 && !passwordsMatch
                  ? "border-red-500"
                  : "border-[#DCD0C7]"
              }`}
            />

            {confirmPassword.length > 0 && !passwordsMatch && (
              <p className="text-right text-xs text-red-500">
                گذرواژه‌ها با هم مطابقت ندارند.
              </p>
            )}
          </div>

          {/* <button
            type="button"
            disabled={!isPasswordValid || !passwordsMatch}
            className="h-12 w-full rounded-xl bg-primary font-sans text-sm font-semibold 
            text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            ثبت گذرواژه تازه
          </button> */}

          <ButtonComponent
            title="ثبت گذرواژه تازه"
            isLink={false}
            isdisable={!isPasswordValid || !passwordsMatch}
            onClick={HandleResetPassword}
          />
        </div>
      </section>
    </main>
  );
}

export default ResetPasswordForm;

import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router";

import AuthHeader from "@/components/shared/AuthHeader";
import { Input } from "@/components/ui/InputComponent";
import ButtonComponent from "../ui/ButtonComponent";
import EmailInput from "../shared/EmailInput";
import { sendOTP } from "@/api/auth";

function ResetPasswordRequestForm() {
  const [isValid, setIsValid] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [isEmailTouched, setIsEmailTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  function handleResetPassword() {
    console.log("reset password submitted");
  }
  function handleEmailChange(email: string) {
    setEmail(email);
    setIsValid(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    setIsEmailTouched(false);
  }

  function handleEmailError() {
    setIsEmailTouched(true);
  }

  const [errorMessage, setErrorMessage] = useState("");

  async function handleSendOTP() {
    setErrorMessage("");
    setIsLoading(true);

    try {
      const result = await sendOTP(email);

      if (result.success) {
        navigate("/reset-password", {
          state: { email },
        });
      } else {
        setErrorMessage(result.message || "ارسال کد ناموفق بود.");
      }
    } catch (error) {
      setErrorMessage("خطایی رخ داد. لطفاً دوباره تلاش کن.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FAF5F0] p-4">
      <section className="box-border flex h-[652px] w-[520px] shrink-0 flex-col rounded-[28px] border border-[#EBE2DA] bg-white px-4 pt-8 pb-4">
        <div className="mx-auto flex h-10 w-[408px] shrink-0 items-center justify-between">
          <AuthHeader showAuthSwitch={false} />
        </div>

        <div className="mt-6 flex h-138.5 w-[490px] flex-col items-center">
          <div className="mb-8 flex flex-col items-center gap-2">
            <h1 className="h-8.5 w-45.75 text-center font-(--font-sans) text-[25px] leading-8.5 font-extrabold text-foreground">
              بازیابی گذرواژه
            </h1>

            <p className="whitespace-nowrap h-[20px] w-[115px] text-right font-(--font-sans) text-[13.5px] leading-[20px] font-normal text-muted-foreground">
              ایمیل خود را وارد کنید.
            </p>
          </div>

          <EmailInput
            email={email}
            isValid={isValid}
            isTouched={isEmailTouched}
            onEmailChange={handleEmailChange}
            onBlur={handleEmailError}
          />

          {errorMessage && (
            <p className="mt-2 text-sm text-destructive" role="alert">
              {errorMessage}
            </p>
          )}
          <ButtonComponent
            title={isLoading ? "در حال ارسال..." : "ارسال کد بازیابی"}
            isLink={false}
            isdisable={!isValid || isLoading}
            onClick={handleSendOTP}
          />
          <div className="mt-2 flex w-[390px] items-center justify-center gap-1">
            <Link
              to="/loginWithPass"
              className="text-[13.5px] font-bold text-[#70655E] hover:underline"
            >
              گذرواژه را به یاد آورده‌اید؟ ورود
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ResetPasswordRequestForm;

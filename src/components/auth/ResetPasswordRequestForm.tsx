import { useState } from "react";
import { Link, useNavigate } from "react-router";

import AuthHeader from "@/components/shared/AuthHeader";
import ButtonComponent from "../shared/ButtonComponent";
import EmailInput from "../shared/EmailInput";
import { sendResetPasswordOTP } from "@/api/auth";

function ResetPasswordRequestForm() {
  const [isValid, setIsValid] = useState(false);
  const [email, setEmail] = useState("");
  const [isEmailTouched, setIsEmailTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  function handleEmailChange(email: string) {
    setEmail(email);
    setIsValid(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    setIsEmailTouched(false);
    setErrorMessage("");
  }

  function handleEmailError() {
    setIsEmailTouched(true);
  }

  async function handleSendOTP() {
    if (!isValid || isLoading) return;

    setErrorMessage("");
    setIsLoading(true);

    try {
      await sendResetPasswordOTP(email);

      navigate("/reset-password", {
        state: { email },
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "خطایی رخ داد. لطفاً دوباره تلاش کن.",
      );
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FAF5F0] p-4">
      <section className="box-border flex w-full max-w-[520px] shrink-0 flex-col rounded-[28px] border border-[#EBE2DA] bg-white px-4 pt-8 pb-4 lg:h-[652px]">
        <div className="mx-auto flex h-10 w-full max-w-[408px] shrink-0 items-center justify-between">
          <AuthHeader showAuthSwitch={false} />
        </div>

        <div className="mt-6 flex w-full flex-col items-center lg:h-138.5 lg:w-[490px]">
          <div className="mb-8 flex flex-col items-center gap-2">
            <h1 className="h-8.5 w-full text-center font-(--font-sans) text-[25px] leading-8.5 font-extrabold text-foreground">
              بازیابی گذرواژه
            </h1>

            <p className="h-[20px] w-full text-center font-(--font-sans) text-[13.5px] leading-[20px] font-normal text-muted-foreground">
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
            isdisable={!isValid || isLoading}
            onClick={handleSendOTP}
          />

          <div className="mt-2 flex w-full max-w-[390px] items-center justify-center gap-1">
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

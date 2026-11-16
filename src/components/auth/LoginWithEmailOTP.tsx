import AuthHeader from "@/components/shared/AuthHeader";
import EmailInput from "@/components/shared/EmailInput";
import { useState } from "react";
import ButtonComponent from "../shared/ButtonComponent";
import { sendLoginOTP } from "@/api/auth";
import { Link, useNavigate } from "react-router";

function LoginWithEmailOTP() {
  const [isValid, setIsValid] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [isEmailTouched, setIsEmailTouched] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  function handleEmailChange(email: string) {
    setEmail(email);
    setIsValid(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    setIsEmailTouched(false);
  }

  function handleEmailError() {
    setIsEmailTouched(true);
  }

  async function handlesendLoginOTP() {
    setErrorMessage("");
    setIsLoading(true);

    try {
      await sendLoginOTP(email);
      navigate("/LoginWithOTP", {
        state: {
          email: email,
        },
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "خطایی رخ داد. لطفاً دوباره تلاش کن.",
      );
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="box-border h-174.5 w-142.5 rounded-2xl bg-card px-10 py-6">
      <AuthHeader />{" "}
      <div className="mt-6 flex h-138.5 w-[490px] flex-col items-center">
        <div className="mb-8 flex flex-col items-center gap-2">
          <h1 className="h-8.5 w-45.75 text-center font-(--font-sans) text-[25px] leading-8.5 font-extrabold text-foreground">
            ورود با کد تایید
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
          title={isLoading ? "در حال ارسال..." : "ارسال کد"}
          isdisable={!isValid || isLoading}
          onClick={handlesendLoginOTP}
        />
        <div className="mt-2 flex w-[390px] items-center justify-center gap-1">
          <Link
            to="/loginWithPass"
            className="text-[13.5px] font-bold text-[#70655E] hover:underline"
          >
            ورود با گذرواژه →
          </Link>
        </div>

        <div className="mt-20 flex w-[390px] items-center justify-center gap-1">
          <span className="text-[13.5px] text-[#70655E]">
            حساب کاربری ندارید؟
          </span>

          <Link
            to="/signup"
            className="text-[13.5px] font-bold text-[#B94418] hover:underline"
          >
            ثبت‌نام
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LoginWithEmailOTP;

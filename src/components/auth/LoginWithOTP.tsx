import AuthHeader from "@/components/shared/AuthHeader";
import VerificationCodeInput from "@/components/shared/VerificationCodeInput";
import ButtonComponent from "@/components/shared/ButtonComponent";
import { verifyLoginOTP } from "@/api/auth";
import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
// TEST CURRENT PULL
function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof TypeError) {
    return "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

function LoginWithOTP() {
  const [isCodeValid, setIsCodeValid] = useState(false);

  // const [otpStatus, setOtpStatus] = useState<
  //   "idle" | "loading" | "success" | "error"
  // >("idle");

  const [verifyStatus, setVerifyStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [, setVerifyError] = useState("");
  // const [otpError, setOtpError] = useState("");
  const [code, setCode] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email ?? "";
  console.log(email);
  const requestedEmail = useRef("");
  requestedEmail.current = email;
  console.log(email);

  // // Send OTP when Login page loads
  // useEffect(() => {
  //   if (!email || requestedEmail.current === email) {
  //     return;
  //   }

  //   requestedEmail.current = email;

  //   async function handleSendOTP() {
  //     try {
  //       setOtpStatus("loading");
  //       setOtpError("");

  //       const result = await sendLoginOTP(email);

  //       console.log(result.message);

  //       setOtpStatus("success");
  //     } catch (error) {
  //       setOtpStatus("error");

  //       setOtpError(getErrorMessage(error, "ارسال کد تأیید با خطا مواجه شد."));
  //     }
  //   }

  //   handleSendOTP();
  // }, [email]);

  // Handle verification code changes
  function handleCodeChange(value: string) {
    setCode(value);
    setVerifyStatus("idle");
    setVerifyError("");
  }

  // Verify OTP and navigate to Home
  async function handleCodeSubmit() {
    if (
      !email ||
      !isCodeValid ||
      verifyStatus === "loading" ||
      verifyStatus === "success"
    ) {
      return;
    }

    try {
      setVerifyStatus("loading");
      setVerifyError("");

      const result = await verifyLoginOTP(email, code);

      if (!result.token) {
        throw new Error("توکن ورود از سرور دریافت نشد.");
      }

      document.cookie = `token=${result.token}; path=/; SameSite=Lax`;

      setVerifyStatus("success");

      navigate("/profile", { replace: true });
    } catch (error) {
      setVerifyStatus("error");

      setVerifyError(getErrorMessage(error, "تأیید کد با خطا مواجه شد."));
    }
  }

  return (
    <div className="box-border flex w-full max-w-[570px] flex-col rounded-2xl bg-card px-4 py-6 sm:px-10 lg:h-[694px]">
      <AuthHeader />

      <div className="flex w-full shrink-0 flex-col lg:h-[586px] lg:w-[490px]">
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className="flex w-full shrink-0 flex-col lg:h-[266px] lg:w-[390px]">
            <div className="flex h-[86px] w-full shrink-0 flex-col items-center gap-[6px] pb-[26px]">
              <h1 className="h-[34px] w-full shrink-0 text-center font-sans text-[25px] leading-[34px] font-extrabold text-foreground">
                کد تأیید را وارد کنید
              </h1>

              <p className="w-full text-center font-sans text-[13.5px] leading-[20px] font-normal text-muted-foreground">
                {!email
                  ? "برای دریافت کد تأیید، ابتدا ایمیل خود را وارد کنید."
                  : verifyStatus === "success"
                    ? "کد تأیید با موفقیت بررسی شد."
                    : verifyStatus === "loading"
                      ? "در حال بررسی کد..."
                      : verifyStatus === "error"}
              </p>
            </div>

            <VerificationCodeInput
              onValidityChange={setIsCodeValid}
              onCodeChange={handleCodeChange}
              showSentTo={
                email
                  ? `کد ارسال‌شده به ${email}`
                  : "ابتدا ایمیل خود را وارد کنید"
              }
            />

            <ButtonComponent
              title="تأیید کد"
              isdisable={
                !email ||
                !isCodeValid ||
                verifyStatus === "loading" ||
                verifyStatus === "success"
              }
              onClick={handleCodeSubmit}
            />

            <Link
              to="/LoginWithEmailOTP"
              className="mt-4 flex h-5 items-center justify-center self-center font-sans text-[13.5px] leading-5 font-bold text-primary"
            >
              تغییر ایمیل ←
            </Link>
          </div>
        </div>
      </div>

      <div className="flex h-5 shrink-0 items-center gap-2 self-center whitespace-nowrap">
        <span className="font-sans text-[13.5px] leading-5 font-normal text-[#70655E]">
          حساب کاربری ندارید؟
        </span>

        <Link
          to="/signup"
          className="font-sans text-[13.5px] leading-5 font-bold text-[#B94418]"
        >
          ثبت نام
        </Link>
      </div>
    </div>
  );
}

export default LoginWithOTP;

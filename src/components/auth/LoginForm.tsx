import AuthHeader from "@/components/shared/AuthHeader";
import VerificationCodeInput from "@/components/shared/VerificationCodeInput";
import ButtonComponent from "@/components/shared/ButtonComponent";
import { sendLoginOTP, verifyLoginOTP } from "@/api/auth";
import { useEffect, useRef, useState } from "react";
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

function LoginForm() {
  const [isCodeValid, setIsCodeValid] = useState(false);

  const [otpStatus, setOtpStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [verifyStatus, setVerifyStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [verifyError, setVerifyError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [code, setCode] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email ?? "";

  const requestedEmail = useRef("");

  // Send OTP when Login page loads
  useEffect(() => {
    if (!email || requestedEmail.current === email) {
      return;
    }

    requestedEmail.current = email;

    async function handleSendOTP() {
      try {
        setOtpStatus("loading");
        setOtpError("");

        const result = await sendLoginOTP(email);

        console.log(result.message);

        setOtpStatus("success");
      } catch (error) {
        setOtpStatus("error");

        setOtpError(getErrorMessage(error, "ارسال کد تأیید با خطا مواجه شد."));
      }
    }

    handleSendOTP();
  }, [email]);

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
      otpStatus !== "success" ||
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

      document.cookie = `token=${result.token}; path=/; Secure; SameSite=None`;

      setVerifyStatus("success");

      navigate("/home/desktop", { replace: true });
    } catch (error) {
      setVerifyStatus("error");

      setVerifyError(getErrorMessage(error, "تأیید کد با خطا مواجه شد."));
    }
  }

  return (
    <div className="box-border flex h-[694px] w-[570px] flex-col rounded-2xl bg-card px-10 py-6">
      <AuthHeader />

      <div className="flex h-[586px] w-[490px] shrink-0 flex-col">
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className="flex h-[266px] w-[390px] shrink-0 flex-col">
            <div className="flex h-[86px] w-full shrink-0 flex-col items-center gap-[6px] pb-[26px]">
              <h1 className="h-[34px] w-[192px] shrink-0 text-center font-sans text-[25px] leading-[34px] font-extrabold text-foreground">
                کد تأیید را وارد کنید
              </h1>

              <p className="w-full text-center font-sans text-[13.5px] leading-[20px] font-normal text-muted-foreground">
                {!email
                  ? "برای دریافت کد تأیید، ابتدا ایمیل خود را وارد کنید."
                  : verifyStatus === "success"
                    ? "کد تأیید با موفقیت بررسی شد."
                    : verifyStatus === "loading"
                      ? "در حال بررسی کد..."
                      : verifyStatus === "error"
                        ? verifyError
                        : otpStatus === "loading"
                          ? "در حال ارسال کد تأیید..."
                          : otpStatus === "success"
                            ? `کد تأیید به ${email} ارسال شد.`
                            : otpError || "کد ۶ رقمی را وارد کنید"}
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
              isLink={false}
              isdisable={
                !email ||
                !isCodeValid ||
                otpStatus !== "success" ||
                verifyStatus === "loading" ||
                verifyStatus === "success"
              }
              onClick={handleCodeSubmit}
            />

            <Link
              to="/loginWithOTP"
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

export default LoginForm;

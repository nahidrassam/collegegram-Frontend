import AuthHeader from "@/components/shared/AuthHeader";
import VerificationCodeInput from "@/components/shared/VerificationCodeInput";
import ButtonComponent from "@/components/ui/ButtonComponent";
import { useState } from "react";
import { Link } from "react-router";

function LoginForm() {
  const [isCodeValid, setIsCodeValid] = useState(false);

  function handleCodeSubmit() {
    console.log("code submitted");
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
                کد ۶ رقمی ایمیل‌شده را وارد کنید
              </p>
            </div>

            <VerificationCodeInput onValidityChange={setIsCodeValid} />

            <ButtonComponent
              title="تأیید کد"
              isLink={false}
              isdisable={!isCodeValid}
              onClick={handleCodeSubmit}
            />

            <Link
              to="/signup"
              className="mt-4 flex h-5 items-center justify-center self-center font-sans text-[13.5px] leading-5 font-bold text-primary"
            >
              تغییر ایمیل ←
            </Link>
          </div>
        </div>

  
      </div>
            <div className=" flex h-5 shrink-0 items-center gap-2 self-center whitespace-nowrap">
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

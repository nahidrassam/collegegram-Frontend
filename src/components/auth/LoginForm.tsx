import AuthHeader from "@/components/shared/AuthHeader";
import VerificationCodeInput from "@/components/shared/VerificationCodeInput";
import ButtonComponent from "@/components/ui/ButtonComponent";

function LoginForm() {
  const Handleregistration = () => {
    console.log("hessab");
  };
  const HandleLogin = () => {
    console.log("login");
  };
  return (
    <div className="box-border flex h-[694px] w-[570px] flex-col rounded-2xl bg-card px-10 py-6">
      <AuthHeader activePage="login" />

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

          <VerificationCodeInput />
        </div>
      </div>
    </div>
  );
}

export default LoginForm;

// <div>
// <ButtonComponent
//   title="ایجاد حساب"
//   isLink={false}
//   onClick={Handleregistration}
// />

//   <ButtonComponent title="ورود" isLink={true} onClick={HandleLogin} />

// <CheckboxComponent
//   description={
//     <>
//       با<span className="text-[#B94418]">قوانین و حریم خصوصی</span>موافقم
//     </>
//   }
// />
// </div>

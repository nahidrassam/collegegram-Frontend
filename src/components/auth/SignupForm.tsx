import { Input } from "@/components/ui/Input";
import AuthHeader from "@/components/shared/AuthHeader";
function SignupForm() {
  return (
    <div className="flex-1 rounded-2xl bg-card">
      <AuthHeader />

      <div className="flex w-[390px] flex-col gap-[6px] pb-8">
        <label
          htmlFor="email"
          className="text-right font-[600] text-[12.5px] leading-[18px] text-[#70655E]"
        >
          ایمیل
        </label>
        <Input id="email" />
      </div>
    </div>
  );
}

export default SignupForm;

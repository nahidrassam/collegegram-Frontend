import AuthHeader from "@/components/shared/AuthHeader";
import EmailInput from "@/components/shared/EmailInput";
import PasswordInput from "@/components/shared/PasswordInput";
import { Input } from "@/components/ui/Input";
import { useState } from "react";

function SignupForm() {
  const [isValid, setIsValid] = useState(false);
  const [hasTyped, setHasTyped] = useState(false);
  const [email, setEmail] = useState<string>("");

  const [userName, setUserName] = useState<string>("");
  const [isUsernameValid, setIsUsernameValid] = useState(false);

  const [password, setPassword] = useState<string>("");
  const [isPasswordValid, setIsPasswordValid] = useState(false);
  const [hasPasswordTyped, setHasPasswordTyped] = useState(false);

  function handleEmailChange(email: string) {
    setEmail(email);
    setHasTyped(email.length > 0);
    setIsValid(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  }

  function handleUsernameChange(username: string) {
    setUserName(username);
    setIsUsernameValid(/^(?=.*[a-z])(?=.*[0-9])[a-z0-9]{5,}$/.test(username));
  }

  function handlePasswordChange(password: string) {
    setPassword(password);
    setHasPasswordTyped(password.length > 0);
    setIsPasswordValid(password.length >= 8 && password.length <= 32);
  }

  return (
    <div className="box-border h-174.5 w-142.5 rounded-2xl bg-card px-10 py-6">
      <AuthHeader activePage="signup"  />

      <div className="mt-6 flex h-138.5 w-[490px] flex-col">
        <div className="mb-8 flex flex-col items-center gap-2">
          <h1 className="h-8.5 w-45.75 text-center font-(--font-sans) text-[25px] leading-8.5 font-extrabold text-foreground">
            ساخت حساب تازه
          </h1>

          <p className="h-[20px] w-[115px] text-right font-(--font-sans) text-[13.5px] leading-[20px] font-normal text-muted-foreground">
            چند ثانیه وقت می‌برد.
          </p>
        </div>

        <EmailInput
          email={email}
          isValid={isValid}
          hasTyped={hasTyped}
          onEmailChange={handleEmailChange}
        />
        {/*start input username*/}
        <div className="flex h-[104px] w-[390px] self-start flex-col gap-[6px] pb-8">
          <label
            htmlFor="username"
            className="h-[18px] w-[49px] text-right font-(--font-sans) text-[12.5px] leading-[18px] font-semibold text-muted-foreground"
          >
            نام کاربری
          </label>

          <div className="relative w-[390px]">
            <Input
              id="username"
              type="text"
              name="username"
              value={userName}
              required
              aria-invalid={userName.length > 0 && !isUsernameValid}
              className={`h-12 w-full rounded-[12px] border-[1.5px] bg-input px-[14px] py-0 ${
                userName.length > 0 && !isUsernameValid
                  ? "border-destructive"
                  : "border-input-border"
              }`}
              onChange={(event) => {
                handleUsernameChange(event.target.value);
              }}
            />
          </div>
        </div>
        {/* end input username*/}

        <PasswordInput
          password={password}
          isValid={isPasswordValid}
          hasTyped={hasPasswordTyped}
          onPasswordChange={handlePasswordChange}
        />
      </div>
    </div>
  );
}

export default SignupForm;

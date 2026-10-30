import AuthHeader from "@/components/shared/AuthHeader";
import PasswordInput from "@/components/shared/PasswordInput";
import { AtSign } from "lucide-react";
import { useState } from "react";
import IdentifierInput from "../ui/IdentifierInput";
import ButtonComponent from "../ui/ButtonComponent";
import { SendIdentifierAndPassword } from "@/api/auth";
import { useNavigate } from "react-router";

function LoginWithPasswordForm() {
  const [identifier, setIdentifier] = useState<string>("");
  const [isIdentifierValid, setIsIdentifierValid] = useState(false);
  const [isIdentifierTouched, setIsIdentifierTouched] = useState(false);

  const [password, setPassword] = useState<string>("");
  const [isPasswordValid, setIsPasswordValid] = useState(false);
  const [hasPasswordTyped, setHasPasswordTyped] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  function handleIdentifierChange(identifier: string) {
    setIdentifier(identifier);
    const isEmail = identifier.includes("@");

    setIsIdentifierValid(
      isEmail
        ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)
        : /^(?=.*[a-z])[a-z0-9]{5,}$/.test(identifier),
    );
    setIsIdentifierTouched(false);
  }

  function handleIdentifierError() {
    setIsIdentifierTouched(true);
  }

  function handlePasswordChange(password: string) {
    setPassword(password);
    setHasPasswordTyped(password.length > 0);
    setIsPasswordValid(/^[a-zA-Z0-9]{8,32}$/.test(password));
  }
  async function handleLoginWithPass() {
    setErrorMessage("");
    setIsLoading(true);
    const isEmail = identifier.includes("@");
    try {
      const result = await SendIdentifierAndPassword(
        identifier,
        isEmail,
        password,
      );

      if (result.success) {
        navigate("/home/desktop");
      } else {
        setErrorMessage(result.message || "دوباره تلاش کنید");
      }
    } catch (error) {
      setErrorMessage("خطایی رخ داد. لطفاً دوباره تلاش کن.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  function handleNavigateToOTPPage() {
    navigate("/loginWithOTP");
  }
  return (
    <div className="box-border h-174.5 w-142.5 rounded-2xl bg-card px-10 py-6">
      <AuthHeader activePage="signup" />

      <div className="mt-6 flex h-138.5 w-[490px] flex-col items-center">
        <div className="mb-8 flex flex-col items-center gap-2">
          <h1 className="h-8.5 w-45.75 text-center font-(--font-sans) text-[25px] leading-8.5 font-extrabold text-foreground">
            خوش آمدید!
          </h1>

          <p className="h-[20px] w-[115px] text-right font-(--font-sans) text-[13.5px] leading-[20px] font-normal text-muted-foreground">
            برای ادامه وارد حساب خود شوید.
          </p>
        </div>

        <IdentifierInput
          identifier={identifier}
          isValid={isIdentifierValid}
          isTouched={isIdentifierTouched}
          onInputChange={handleIdentifierChange}
          onBlur={handleIdentifierError}
        />

        <PasswordInput
          password={password}
          isValid={isPasswordValid}
          hasTyped={hasPasswordTyped}
          onPasswordChange={handlePasswordChange}
        />

        <ButtonComponent
          title={isLoading ? "در حال ورود..." : "ورود"}
          isLink={false}
          isdisable={!isIdentifierValid || isLoading}
          onClick={handleLoginWithPass}
        />
        <ButtonComponent
          title={"ورود با کد تایید"}
          color="#FFFFFF"
          textColor="#1F1A17"
          isLink={false}
          isdisable={false}
          onClick={handleNavigateToOTPPage}
        />
      </div>
    </div>
  );
}

export default LoginWithPasswordForm;

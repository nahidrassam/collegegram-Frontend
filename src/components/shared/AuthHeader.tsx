import logocollegeram from "@/assets/logocollegeram.png";
import { Check, Sun } from "lucide-react";
import { useNavigate, useLocation } from "react-router";

interface AuthHeaderProps {
  showAuthSwitch?: boolean;
  className?: string;
  email?: string;
}

function AuthHeader({
  showAuthSwitch = true,
  className,
  email = "",
}: AuthHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const activePage = location.pathname
    .toLowerCase()
    .startsWith("/login")
    ? "login"
    : "signup";

  return (
    <header
      className={`flex w-full max-w-122.5 flex-wrap items-center justify-between gap-2 ${className ?? ""}`}
    >
      <div className="flex items-center gap-2">
        <img
          src={logocollegeram}
          alt="کالج گرام"
          className="h-[30px] w-[48px]"
        />

        <span className="h-[28px] w-[72px] whitespace-nowrap text-right font-sans text-[21px] leading-[28px] font-extrabold text-foreground">
          کالج گرام
        </span>
      </div>

      <div className="flex h-[40px] items-center gap-[10px]">
        {showAuthSwitch && (
          <div className="flex h-[38px] w-[171px] items-center gap-[2px] rounded-full border border-input-border bg-surface-container p-[3px]">
            <button
              type="button"
              onClick={() =>
                navigate("/loginWithPass", {
                  state: { email },
                })
              }
              className={`flex h-[32px] w-[81px] items-center justify-center gap-[6px] ${
                activePage === "login"
                  ? "rounded-full bg-white font-semibold text-[#1F1A17]"
                  : "font-semibold text-[#70655E]"
              }`}
            >
              {activePage === "login" && <Check size={15} />}
              ورود
            </button>

            <button
              type="button"
              onClick={() => navigate("/signup")}
              className={`flex h-[32px] w-[81px] items-center justify-center gap-[6px] ${
                activePage === "signup"
                  ? "rounded-full bg-white font-semibold text-[#1F1A17]"
                  : "font-semibold text-[#70655E]"
              }`}
            >
              {activePage === "signup" && <Check size={15} />}
              ثبت‌نام
            </button>
          </div>
        )}

        <button
          type="button"
          aria-label="تغییر حالت نمایش"
          className="flex size-10 items-center justify-center rounded-full border border-input-border bg-input"
        >
          <Sun className="size-[20px] text-primary" />
        </button>
      </div>
    </header>
  );
}

export default AuthHeader;

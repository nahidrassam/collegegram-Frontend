import logocollegeram from "@/assets/logocollegeram.png";
import { Check } from "lucide-react";
import { Sun } from "lucide-react";
interface AuthHeaderProps {
  activePage: "signup" | "login";
}
function AuthHeader({ activePage }: AuthHeaderProps) {
  return (
    <header className="flex items-center justify-between  w-122.5h-10">
      <div className="flex items-center gap-2">
        <img
          src={logocollegeram}
          alt="کالج گرام"
          className="w-[48px] h-[30px]"
        />
        <span className="w-[72px] h-[28px] font-sans font-extrabold text-[21px] leading-[28px] text-foreground text-right whitespace-nowrap">
          کالج گرام
        </span>
      </div>

      <div className="flex items-center gap-[10px] w-[221px] h-[40px] ">
        <div className="flex items-center w-[171px] h-[38px] rounded-full border border-input-border p-[3px] gap-[2px] bg-surface-container ">
          <button
            type="button"
            className={`flex items-center gap-[6px] justify-center h-[32px] w-[64px] ${
              activePage === "login"
                ? "bg-card text-foreground font-semibold rounded-full"
                : "text-foreground"
            }`}
          >
            {activePage === "login" && <Check size={15} />}
            ورود
          </button>
          <button
            type="button"
            className={`flex items-center gap-[6px] justify-center h-[32px] w-[99px] ${
              activePage === "signup"
                ? "bg-card text-foreground font-semibold rounded-full"
                : "text-foreground"
            }`}
          >
            {activePage === "signup" && <Check size={15} />}
            ثبت‌نام
          </button>
        </div>
        <div>
          <button
            type="button"
            aria-label="تغییر حالت نمایش"
            className="size-10 rounded-full border bg-input flex items-center justify-center"
          >
            <Sun className="size-[20px] text-[var(--primary)]" />
          </button>
        </div>
      </div>
    </header>
  );
}
export default AuthHeader;

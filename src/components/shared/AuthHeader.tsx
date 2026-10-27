import logocollegeram from "@/assets/logocollegeram.png";
import { Check } from "lucide-react";
function AuthHeader() {
  return (
    <header className="flex items-center justify-between  w-[490px] h-[40px]">
      {/* لوگو و نام کالج‌گرام */}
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
      {/* ورود، ثبت‌نام و تغییر مود */}
      <div className="flex items-center gap-[10px] w-[221px] h-[40px] ">
        <div className="flex items-center w-[171px] h-[38px] rounded-full border border-input-border p-[3px] gap-[2px] bg-surface-container ">
          <button
            type="button"
            className="flex items-center gap-[6px] justify-center h-[32px] w-[64px] text-foreground"
          >
            ورود
          </button>
          <button
            type="button"
            className="flex items-center gap-[6px] justify-center h-[32px] w-[99px] bg-card text-foreground font-semibold rounded-full "
          >
            <Check size={15} />
            ثبت‌نام
          </button>
        </div>
        <div>
          <button type="button" aria-label="تغییر حالت نمایش">
            ☼
          </button>
        </div>
      </div>
    </header>
  );
}
export default AuthHeader;

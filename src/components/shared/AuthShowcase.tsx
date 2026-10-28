import { Star } from "lucide-react";
import imgLeft from "@/assets/showcase/left.png";
import imgCenter from "@/assets/showcase/center.png";
import imgRight from "@/assets/showcase/right.png";
import imgUser from "@/assets/showcase/user.png";

export function AuthShowcase() {
  return (
    <div className="relative flex min-w-111 flex-1 flex-col overflow-hidden rounded-2xl bg-panel px-4 py-8 text-panel-foreground">
      <h2 className="text-center text-[26px] leading-10 font-extrabold">
        لحظه‌های روزمره‌ی{" "}
        <span className="text-[#E26330]">دوستان نزدیکتان</span>
        <br />
        را ببینید.
      </h2>

      {/*cards*/}
      <div className="flex flex-1 items-center justify-center">
        <div className="relative h-111.25 w-103 shrink-0">
          {/* leftcard*/}
          <div className="absolute top-[71.93px] left-[-0.61px] z-0 h-81.25 w-46.25 -rotate-7 overflow-hidden rounded-[22px] border-t border-t-white/12 shadow-[0_18px_40px_#0000008C]">
            <img src={imgLeft} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.2)_0%,rgba(0,0,0,0.55)_100%)]" />
          </div>

          {/* right card*/}
          <div className="absolute top-[71.94px] left-[227.39px] z-0 h-81.25 w-46.25 rotate-7 overflow-hidden rounded-[22px] border-t border-t-white/12 shadow-[0_18px_40px_#0000008C]">
            <img src={imgRight} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.6)_100%)]" />
          </div>

          {/*middle card*/}
          <div className="absolute top-5 left-[107.5px] z-10 h-101.25 w-58.75 overflow-hidden rounded-[22px] border-t border-t-white/12 shadow-[0_18px_40px_#0000008C]">
            <img
              src={imgCenter}
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.35)_0%,rgba(0,0,0,0.05)_45%,rgba(0,0,0,0.7)_100%)]" />

            {/* overlayers*/}
            <div className="absolute inset-0 flex flex-col gap-2.5 p-3.5">
              {" "}
              {/*3line*/}
              <div className="flex w-51.25 gap-1">
                <div className="h-0.75 flex-1 rounded-[3px] bg-white" />
                <div className="h-0.75 flex-1 overflow-hidden rounded-[3px] bg-white/30">
                  <div className="h-full w-1/2 bg-white" />
                </div>
                <div className="h-0.75 flex-1 rounded-[3px] bg-white/30" />
              </div>
              {/* user*/}
              <div className="flex items-center gap-1.75 self-start rounded-full border-t border-t-white/14 bg-[#14121073] py-1 pr-2.5 pl-1 backdrop-blur-sm">
                <img
                  src={imgUser}
                  alt=""
                  className="size-5.5 rounded-full border border-accent-warm object-cover"
                />
                <span className="text-[11px] leading-none font-semibold">
                  ساراه تهرانی
                </span>
              </div>
            </div>
          </div>

          {/* greenbox*/}
          <div className="absolute top-[31.23px] left-[322.63px] z-20 flex rotate-8 items-center gap-1.25 rounded-[14px] border-t border-t-white/35 bg-[#22C55EE0] px-2.75 py-1.75 shadow-[0_8px_20px_#00000059] backdrop-blur-sm">
            <span className="text-xs leading-[17px] text font-bold">
              جمع صمیمی
            </span>
            <Star className="size-3.5 fill-current" />
          </div>

          {/* بعداً: قلب و حباب ایموجی اینجا اضافه می‌شوند */}
        </div>
      </div>
    </div>
  );
}

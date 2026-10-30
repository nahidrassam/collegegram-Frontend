import { Star, Heart } from "lucide-react";
import imgLeft from "@/assets/showcase/left.png";
import imgCenter from "@/assets/showcase/center.png";
import imgRight from "@/assets/showcase/right.png";
import imgUser from "@/assets/showcase/user.png";
import wholerightside from "@/assets/showcase/wholerightside.png";

export function AuthShowcase() {
  return (
    <div className="relative flex min-w-111 flex-1 flex-col overflow-hidden rounded-2xl bg-panel px-4 py-8 text-panel-foreground select-none">
      <h2 className="mt-4 text-center text-[26px] leading-10 font-extrabold text-white">
        لحظه‌های روزمره‌ی{" "}
        <span className="text-[#E26330]">دوستان نزدیکتان</span>
        <br />
        را ببینید.
      </h2>

      <div className="flex flex-1 items-end justify-center overflow-hidden">
        <img
          src={wholerightside}
          alt="نمایش فضای کالج‌گرام"
          className="w-[120%] max-w-none translate-y-8 object-contain"
        />
      </div>
    </div>
  );
}

//  {/* cards container */}
//       <div className="flex flex-1 items-center justify-center">
//         <div className="relative h-111.25 w-103 shrink-0">

//           {/* left card */}
//           <div className="absolute top-[71.93px] left-[-0.61px] z-0 h-81.25 w-46.25 -rotate-7 overflow-hidden rounded-[22px] border-t border-t-white/12 shadow-[0_18px_40px_#0000008C]">
//             <img src={imgLeft} alt="" className="h-full w-full object-cover" />
//             <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.2)_0%,rgba(0,0,0,0.55)_100%)]" />
//           </div>

//           {/* right card */}
//           <div className="absolute top-[71.94px] left-[227.39px] z-0 h-81.25 w-46.25 rotate-7 overflow-hidden rounded-[22px] border-t border-t-white/12 shadow-[0_18px_40px_#0000008C]">
//             <img src={imgRight} alt="" className="h-full w-full object-cover" />
//             <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.6)_100%)]" />
//           </div>

//           {/* middle card */}
//           <div className="absolute top-5 left-[107.5px] z-10 h-101.25 w-58.75 overflow-hidden rounded-[22px] border-t border-t-white/12 shadow-[0_18px_40px_#0000008C]">
//             <img
//               src={imgCenter}
//               alt=""
//               className="h-full w-full object-cover"
//             />
//             <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.35)_0%,rgba(0,0,0,0.05)_45%,rgba(0,0,0,0.7)_100%)]" />

//             {/* overlays */}
//             <div className="absolute inset-0 flex flex-col justify-between p-3.5">
//               {/* top section */}
//               <div className="flex flex-col gap-2.5">
//                 {/* 3 story progress bars */}
//                 <div className="flex w-full gap-1">
//                   <div className="h-0.75 flex-1 rounded-[3px] bg-white" />
//                   <div className="h-0.75 flex-1 overflow-hidden rounded-[3px] bg-white/30">
//                     <div className="h-full w-1/2 bg-white" />
//                   </div>
//                   <div className="h-0.75 flex-1 rounded-[3px] bg-white/30" />
//                 </div>

//                 {/* user badge */}
//                 <div className="flex items-center gap-1.5 self-start rounded-full border border-white/15 bg-black/40 py-1 pr-2.5 pl-1 backdrop-blur-md">
//                   <span className="text-[11px] leading-none font-semibold text-white">
//                     سارا تهرانی
//                   </span>
//                   <img
//                     src={imgUser}
//                     alt=""
//                     className="size-5 rounded-full border border-[#E26330] object-cover"
//                   />
//                 </div>
//               </div>

//               {/* bottom section: reply bar */}
//               <div className="flex items-center gap-1.5">
//                 {/* heart button */}
//                 <button
//                   type="button"
//                   className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md"
//                 >
//                   <Heart className="size-4" strokeWidth={1.8} />
//                 </button>

//                 {/* reply input pill */}
//                 <div className="flex h-7 flex-1 items-center justify-end rounded-full border border-white/20 bg-black/30 px-2.5 text-white/70 backdrop-blur-md">
//                   <span className="text-[10px] leading-none">...پاسخی بنویسید</span>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* floating reaction bubble (top left) */}
//           <div className="absolute -top-1 left-[75px] z-30 flex flex-col items-end">
//             <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/95 px-3 py-1 shadow-[0_8px_20px_#00000040] backdrop-blur-sm">
//               <span className="text-sm">🤯</span>
//               <span className="text-sm">🔮</span>
//               <span className="text-sm">👀</span>
//             </div>
//             {/* speech bubble tails */}
//             <div className="mr-5 mt-[-2px] size-2 rounded-full bg-white/95 shadow-sm" />
//             <div className="mr-6 mt-[2px] size-1 rounded-full bg-white/95 shadow-sm" />
//           </div>

//           {/* green close-friends badge */}
//           <div className="absolute top-[31.23px] left-[322.63px] z-20 flex rotate-8 items-center gap-1.25 rounded-[14px] border-t border-t-white/35 bg-[#22C55EE0] px-2.75 py-1.75 shadow-[0_8px_20px_#00000059] backdrop-blur-sm">
//             <span className="text-xs leading-[17px] font-bold text-white">
//               جمع صمیمی
//             </span>
//             <Star className="size-3.5 fill-current text-white" />
//           </div>

//           {/* floating orange heart (bottom left) */}
//           <div className="absolute bottom-11 left-18 z-20 -rotate-12 drop-shadow-[0_8px_16px_rgba(226,99,48,0.4)]">
//             <Heart className="size-9 fill-[#E26330] text-[#E26330]" />
//           </div>

//           {/* online user avatar overlay (bottom right) */}
//           <div className="absolute bottom-6 left-[272px] z-20">
//             <div className="relative">
//               <img
//                 src={imgUser}
//                 alt="کاربر آنلاین"
//                 className="size-11 rounded-full border-2 border-[#E26330] bg-[#141210] object-cover shadow-lg"
//               />
//               {/* online indicator dot */}
//               <span className="absolute bottom-0.5 left-0.5 size-2.5 rounded-full border-2 border-[#141210] bg-[#22C55E]" />
//             </div>
//           </div>

//         </div>
//       </div>

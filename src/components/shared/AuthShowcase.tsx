import wholerightside from "@/assets/showcase/wholerightside.png";

export function AuthShowcase() {
  return (
    <div className="relative hidden min-w-111 flex-1 flex-col overflow-hidden rounded-2xl bg-panel px-4 py-8 text-panel-foreground select-none lg:flex">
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

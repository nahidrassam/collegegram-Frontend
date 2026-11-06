import { useState } from "react";
import profileImage from "../../assets/profilepic.jpg";
import {
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";

import { useIsMobile } from "@/hooks/use-mobile";
import { X, Smile, User, Link } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

function EditProfileModal() {
  const isMobile = useIsMobile();
  const [bio, setBio] = useState("فرانت‌اند ری‌اکت · عاشق CSS و قهوهٔ تلخ");

  return (
    <DialogContent
      className={
        isMobile
          ? "left-0 top-0 h-dvh w-full max-w-none translate-x-0 translate-y-0 rounded-none overflow-y-auto bg-white px-4 py-4 flex flex-col gap-4"
          : "w-[480px] max-w-none h-[776px] rounded-[24px] bg-white p-0 gap-0 overflow-hidden shadow-[0px_12px_32px_0px_#14141A24,0px_1px_2px_0px_#0000000F] flex flex-col"
      }
    >
      <div className="flex h-[85px] shrink-0 items-center justify-between border-b border-[#EBE9E4] px-5 py-[18px]">
        <div className="flex flex-col gap-3">
          <DialogTitle className="text-[16px] font-bold leading-6 text-[#1C1917]">
            ویرایش پروفایل
          </DialogTitle>

          <DialogDescription className="text-[13px] font-normal leading-[22px] text-[#57534E]">
            این اطلاعات در پروفایل عمومی‌ات دیده می‌شود.
          </DialogDescription>
        </div>

        <DialogClose className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5F3EF] border-0 shadow-none hover:bg-[#F5F3EF]">
          <X size={20} className="text-[#57534E]" />
        </DialogClose>
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
        <div className="flex h-[82px] shrink-0 w-full flex-row items-center justify-between bg-[#F8F7F4] border border-[#EBE9E4] rounded-[14px] px-[14px] py-3 gap-3">
          <div className="flex flex-row items-center gap-3">
            <img
              src={profileImage}
              alt="Profile"
              className="h-14 w-14 rounded-full object-cover"
            />

            <div className="flex flex-col gap-2">
              <p className="text-[14px] font-bold leading-[22px]">
                عکس پروفایل
              </p>
              <p className="text-[12px] font-normal leading-[18px] text-muted-foreground">
                مربعی یا عمودی، حداکثر ۵ مگابایت
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="text-[13px] font-bold leading-[18px] text-[#D43A0C]"
          >
            تغییر عکس
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-semibold leading-5">
            نام نمایشی
          </label>

          <div className="relative">
            <Smile
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B3261E]"
            />
            <Input
              placeholder="نام نمایشی"
              aria-invalid={true}
              className="h-12 w-full rounded-xl border-[1.5px] border-[#B3261E] bg-[#F8F7F4] px-[14px] pr-10 text-[14px] font-normal leading-6 focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>

          <p className="text-[12px] font-normal leading-[18px] text-[#B3261E]">
            نام نمایشی را وارد کن.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-semibold leading-5 text-[#1C1917]">
            نام کاربری
          </label>

          <div className="relative">
            <User
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C]"
            />
            <Input
              defaultValue="maryam.rz"
              disabled
              className="h-12 w-full rounded-xl border border-[#EBE9E4] bg-[#EFEDE8] px-[14px] pr-10 text-[14px] font-normal leading-6 text-[#78716C]"
            />
          </div>

          <p className="text-[12px] font-normal leading-[18px] text-[#78716C]">
            نام کاربری پس از ساخت حساب قابل تغییر نیست.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-semibold leading-5">بیو</label>

            <p className="text-[12px] font-normal leading-[18px] text-[#78716C]">
              {bio.length.toLocaleString("fa-IR")} از ۱۵۰
            </p>
          </div>

          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={150}
            className="h-[104px] min-h-[104px] w-full rounded-xl border border-[#EBE9E4] bg-[#F8F7F4] px-[14px] py-3 text-[14px] font-normal leading-6"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-semibold leading-5">لینک</label>

          <div className="relative">
            <Link
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              defaultValue="abc"
              aria-invalid={true}
              className="h-12 w-full rounded-xl border-[1.5px] border-[#B3261E] bg-[#F8F7F4] px-[14px] pr-10 text-[14px] font-normal leading-6 focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>

          <p className="text-[12px] font-normal leading-[18px] text-red-500">
            collegegram.ir/name نشانی معتبر نیست؛ مثلاً https://example.com
          </p>
        </div>
      </div>

      <div className="flex h-[79px] shrink-0 flex-row justify-start items-center gap-2 border-t border-[#EBE9E4] px-5 pt-[14px] pb-4">
        <Button className="h-12 w-[130px] rounded-full bg-[#D43A0C] px-6 text-[14px] font-bold leading-5 text-white shadow-[0px_8px_20px_-4px_#D43A0C59] hover:bg-[#D43A0C]">
          ذخیرهٔ تغییرات
        </Button>

        <Button
          variant="outline"
          className="h-12 w-[91px] rounded-full border border-[#E6E2DC] bg-white px-6 text-[14px] font-bold leading-5"
        >
          انصراف
        </Button>
      </div>
    </DialogContent>
  );
}

export default EditProfileModal;

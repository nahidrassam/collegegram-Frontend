import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

function EditProfileModal() {
  return (
    <Dialog>
      <DialogContent>
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <DialogTitle>ویرایش پروفایل</DialogTitle>
            <DialogDescription>
              این اطلاعات در پروفایل عمومی شما دیده می‌شود.
            </DialogDescription>
          </div>

          <DialogClose>
            <X />
          </DialogClose>
        </div>

        <hr className="my-4" />

        <div className="flex items-center gap-4">
          <div>
            <img
              src="/profile.png"
              alt="Profile"
              className="h-14 w-14 rounded-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-2">
            <p>عکس پروفایل</p>
            <p>مربعی یا عمودی، حداکثر ۵ مگابایت</p>
            <Button variant="ghost" size="sm" className="text-red-500">
              تغییر عکس
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label>نام نمایشی</label>
          <Input placeholder="نام نمایشی را وارد کن." aria-invalid={true} />
        </div>

        <div className="flex flex-col gap-2">
          <label>نام کاربری</label>
          <Input defaultValue="maryam.rz" disabled />
          <p className="text-sm text-muted-foreground">
            نام کاربری پس از ساخت حساب قابل تغییر نیست.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label>بیو</label>
          <Textarea
            defaultValue="فرانت اند راکت . عاشق CSS و قهوة تلخ"
            maxLength={155}
          />
          <p className="text-sm text-muted-foreground text-left">39 از 155</p>
        </div>

        <div className="flex flex-col gap-2">
          <label>لینک</label>
          <Input defaultValue="abc" aria-invalid={true} />
          <p className="text-sm text-muted-foreground">
            collegegram.ir/name نشانی معتبر نیست؛ مثلاً https://example.com
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline">انصراف</Button>

          <Button className="bg-red-500 text-white hover:bg-red-600 focus-visible:ring-3 focus-visible:ring-red-500/40">
            ذخیره تغییرات
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default EditProfileModal;

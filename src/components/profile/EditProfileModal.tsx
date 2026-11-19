import { useEffect, useRef, useState } from "react";
import unknownFace from "../../assets/unknown-face.jpg";
import type { UserProfileInfo } from "../../types/profile";
import { updateProfile, updatePrivacy } from "../../api/profile";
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
import { Switch } from "@/components/ui/switch";
import { readProfile } from "@/lib/profile";

function isValidProfileLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

type EditProfileModalProps = {
  profile: UserProfileInfo;
  onSuccess: () => void;
  onClose: () => void;
  onPrivacyChange?: () => void;
};

function EditProfileModal({
  profile,
  onSuccess,
  onClose,
  onPrivacyChange,
}: EditProfileModalProps) {
  const normalizedProfile = readProfile(profile);
  const isMobile = useIsMobile();

  const [displayName, setDisplayName] = useState(
    normalizedProfile.display_name,
  );
  const [bio, setBio] = useState(normalizedProfile.bio);
  const [profileLink, setProfileLink] = useState(normalizedProfile.link);

  const [isDisplayNameTouched, setIsDisplayNameTouched] = useState(false);
  const [isProfileLinkTouched, setIsProfileLinkTouched] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [isPrivate, setIsPrivate] = useState<boolean>(
    profile.profile.isPrivate ?? false,
  );
  const [isPrivacySaving, setIsPrivacySaving] = useState(false);

  async function handlePrivacyChange(checked: boolean) {
    if (isPrivacySaving) return;

    const previous = isPrivate;
    setIsPrivate(checked);
    setIsPrivacySaving(true);
    setErrorMessage("");

    try {
      await updatePrivacy(checked);
      onPrivacyChange?.();
    } catch (error) {
      setIsPrivate(previous);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "تغییر وضعیت خصوصی بودن صفحه ناموفق بود",
      );
    } finally {
      setIsPrivacySaving(false);
    }
  }

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imagePreview, setImagePreview] = useState(
    normalizedProfile.profile_pic || unknownFace,
  );

  useEffect(() => {
    if (!profilePic) {
      setImagePreview(normalizedProfile.profile_pic || unknownFace);
      return;
    }

    const objectUrl = URL.createObjectURL(profilePic);
    setImagePreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [profilePic, normalizedProfile.profile_pic]);

  const isDisplayNameInvalid = displayName.trim().length === 0;
  const isProfileLinkInvalid = !isValidProfileLink(profileLink);

  const shouldShowDisplayNameError =
    (isDisplayNameTouched || isSubmitted) && isDisplayNameInvalid;

  const shouldShowProfileLinkError =
    (isProfileLinkTouched || isSubmitted) && isProfileLinkInvalid;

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

        <DialogClose className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-0 bg-[#F5F3EF] shadow-none hover:bg-[#F5F3EF]">
          <X size={20} className="text-[#57534E]" />
        </DialogClose>
      </div>

      <form
        id="edit-profile-form"
        onSubmit={async (e) => {
          e.preventDefault();
          setIsSubmitted(true);
          setErrorMessage("");

          if (isDisplayNameInvalid || isProfileLinkInvalid) {
            return;
          }

          const requestData = {
            display_name: displayName,
            bio: bio,
            link: profileLink,
            profile_pic: profilePic ?? undefined,
          };

          setIsLoading(true);

          try {
            await updateProfile(requestData);
            onSuccess();
          } catch (error) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "ذخیره اطلاعات ناموفق بود",
            );
          } finally {
            setIsLoading(false);
          }
        }}
        className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4"
      >
        {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}

        <div className="flex h-[82px] shrink-0 w-full flex-row items-center justify-between gap-3 rounded-[14px] border border-[#EBE9E4] bg-[#F8F7F4] px-[14px] py-3">
          <div className="flex flex-row items-center gap-3">
            <img
              src={imagePreview}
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

          <input
            onChange={(e) => {
              const file = e.target.files?.[0];

              if (file) {
                setProfilePic(file);
              }
            }}
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
          />

          <Button
            onClick={() => fileInputRef.current?.click()}
            type="button"
            variant="ghost"
            size="sm"
            className="text-[13px] font-bold leading-[18px] text-[#D43A0C]"
          >
            تغییر عکس
          </Button>
        </div>
        <div className="flex shrink-0 w-full flex-row items-center justify-between gap-3 rounded-[14px] border border-[#EBE9E4] bg-[#F8F7F4] px-[14px] py-3">
          <div className="flex flex-col gap-1">
            <p className="text-[14px] font-bold leading-[22px]">
              {isPrivate ? "صفحه خصوصی است" : "صفحه عمومی است"}
            </p>
            <p className="text-[12px] font-normal leading-[18px] text-muted-foreground">
              {isPrivate
                ? "فقط دنبال‌کننده‌های تأییدشده پست‌هایت را می‌بینند."
                : "همه می‌توانند پست‌هایت را ببینند."}
            </p>
          </div>

          <Switch
            checked={isPrivate}
            onCheckedChange={handlePrivacyChange}
            className={isPrivacySaving ? "opacity-60" : undefined}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-semibold leading-5">
            نام نمایشی
          </label>

          <div className="relative">
            <Smile
              size={16}
              className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                shouldShowDisplayNameError ? "text-[#B3261E]" : "text-[#78716C]"
              }`}
            />

            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              onBlur={() => setIsDisplayNameTouched(true)}
              placeholder="نام نمایشی"
              aria-invalid={shouldShowDisplayNameError}
              className={`h-12 w-full rounded-xl border-[1.5px] ${
                shouldShowDisplayNameError
                  ? "border-[#B3261E]"
                  : "border-[#EBE9E4]"
              } bg-[#F8F7F4] px-[14px] pr-10 text-[14px] font-normal leading-6 focus-visible:ring-0 focus-visible:ring-offset-0 aria-invalid:ring-0`}
            />
          </div>

          {shouldShowDisplayNameError && (
            <p className="text-[12px] font-normal leading-[18px] text-[#B3261E]">
              نام نمایشی را وارد کن.
            </p>
          )}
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
              defaultValue={normalizedProfile.user_name}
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
              className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                shouldShowProfileLinkError ? "text-[#B3261E]" : "text-[#78716C]"
              }`}
            />

            <Input
              value={profileLink}
              onChange={(e) => setProfileLink(e.target.value)}
              onBlur={() => setIsProfileLinkTouched(true)}
              aria-invalid={shouldShowProfileLinkError}
              className={`h-12 w-full rounded-xl border-[1.5px] ${
                shouldShowProfileLinkError
                  ? "border-[#B3261E]"
                  : "border-[#EBE9E4]"
              } bg-[#F8F7F4] px-[14px] pr-10 text-[14px] font-normal leading-6 focus-visible:ring-0 focus-visible:ring-offset-0 aria-invalid:ring-0`}
            />
          </div>

          {shouldShowProfileLinkError && (
            <p className="text-[12px] font-normal leading-[18px] text-red-500">
              collegegram.ir/name نشانی معتبر نیست؛ مثلاً https://example.com
            </p>
          )}
        </div>
      </form>

      <div className="flex h-[79px] shrink-0 flex-row items-center justify-start gap-2 border-t border-[#EBE9E4] px-5 pb-4 pt-[14px]">
        <Button
          disabled={isLoading}
          type="submit"
          form="edit-profile-form"
          className="h-12 w-[130px] rounded-full bg-[#D43A0C] px-6 text-[14px] font-bold leading-5 text-white shadow-[0px_8px_20px_-4px_#D43A0C59] hover:bg-[#D43A0C]"
        >
          {isLoading ? "در حال ذخیره..." : "ذخیرهٔ تغییرات"}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={onClose}
          className="h-12 w-[91px] rounded-full border border-[#E6E2DC] bg-white px-6 text-[14px] font-bold leading-5"
        >
          انصراف
        </Button>
      </div>
    </DialogContent>
  );
}

export default EditProfileModal;

import type { HomeFeedPost } from "@/types/homefeed";

const numberFormatter = new Intl.NumberFormat("fa-IR");
const relativeFormatter = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });
const dateFormatter = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" });

/**
 * پروفایل در دیتابیس بدون «/» اول ذخیره می‌شود (مثل uploads/profiles/…)
 * و رسانه‌ی پست با «/» اول (مثل /uploads/posts/…). این تابع هر دو حالت را
 * به یک URL قابل استفاده تبدیل می‌کند.
 */
export function toAbsoluteUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return url.startsWith("/") ? url : `/${url}`;
}

export function resolveProfilePic(
  profile: HomeFeedPost["user"]["profile"],
): string | undefined {
  return toAbsoluteUrl(profile?.profile_pic);
}

export function postDisplayName(post: HomeFeedPost): string {
  return post.user.profile?.display_name || post.user.user_name;
}

export function formatCount(count: number): string {
  return numberFormatter.format(count);
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);

  if (abs < 60) return "همین حالا";

  const minutes = Math.round(diffSeconds / 60);
  if (Math.abs(minutes) < 60) return relativeFormatter.format(minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relativeFormatter.format(hours, "hour");

  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7) return relativeFormatter.format(days, "day");

  const weeks = Math.round(days / 7);
  if (Math.abs(weeks) < 5) return relativeFormatter.format(weeks, "week");

  return dateFormatter.format(date);
}

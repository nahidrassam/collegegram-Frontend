import { getExplore } from "./explore";
import type { ExplorePeopleData } from "@/types/explore";
import type { MessageRecipient } from "@/types/message";

const ALL_USERS_PAGE_SIZE = 50;

/**
 * فهرست همه‌ی کاربران برای «پیام جدید».
 * بک‌اند این فهرست را از `GET /api/explore?filter=people` به‌صورت صفحه‌بندی‌شده
 * برمی‌گرداند؛ این‌جا همه‌ی صفحات را یکی‌یکی واکشی می‌کنیم تا همه‌ی کاربران را
 * (نه فقط دنبال‌شده‌ها) داشته باشیم.
 */
export async function getMessageRecipients(): Promise<MessageRecipient[]> {
  const users: MessageRecipient[] = [];
  const seenIds = new Set<number>();
  let cursor: string | undefined;

  do {
    const result = await getExplore(
      ALL_USERS_PAGE_SIZE,
      cursor,
      undefined,
      "people",
    );

    const data = result.data as ExplorePeopleData;
    const people = data.people ?? [];

    for (const person of people) {
      if (!Number.isSafeInteger(person.id) || person.id < 1) continue;
      if (seenIds.has(person.id)) continue;
      seenIds.add(person.id);

      users.push({
        id: person.id,
        user_name: person.user_name,
        display_name: person.profile?.display_name ?? null,
        profile_pic: person.profile?.profile_pic ?? null,
      });
    }

    cursor =
      data.pagination?.hasMore && data.pagination.nextCursor
        ? data.pagination.nextCursor
        : undefined;
  } while (cursor);

  return users;
}

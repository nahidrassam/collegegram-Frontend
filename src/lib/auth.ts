export const LOGIN_PATH = "/loginWithPass";

export function getToken(): string | undefined {
  return document.cookie
    .split("; ")
    .find((item) => item.startsWith("token="))
    ?.split("=")[1];
}

export function getCurrentUserId(): number | null {
  const token = getToken();
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));

    return Number.isSafeInteger(payload.userId) && payload.userId > 0
      ? payload.userId
      : null;
  } catch {
    return null;
  }
}

export function clearToken() {
  document.cookie = "token=; path=/; Max-Age=0;  SameSite=Lax";
}

// فقط شکل توکن و تاریخ انقضا را در مرورگر چک می‌کند.
// اعتبار واقعی (امضا) را سرور بررسی می‌کند.
export function hasValidToken(): boolean {
  const token = getToken();
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

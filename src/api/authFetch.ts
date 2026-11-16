import { clearToken, getToken, LOGIN_PATH } from "@/lib/auth";

let redirecting = false;

function redirectToLogin(): Promise<never> {
  clearToken();
  if (!redirecting) {
    redirecting = true;
    window.location.replace(LOGIN_PATH);
  }
  // Promise که هیچ‌وقت تمام نمی‌شود تا صفحه تا لحظه‌ی رفتن پیام خطا نشان ندهد
  return new Promise<never>(() => {});
}

// fetch برای درخواست‌هایی که به لاگین نیاز دارند:
// هدر Authorization را اضافه می‌کند و در صورت 401 کاربر را به صفحه ورود می‌برد.
export async function authFetch(
  input: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = getToken();
  if (!token) return redirectToLogin();

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(input, { ...init, headers });

  if (response.status === 401) return redirectToLogin();

  return response;
}

import type { SendOTPRequest } from "../types/auth";

export async function sendOTP(email: string) {
  const response = await fetch("/api/send-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const result = await response.json();

  return result;
}
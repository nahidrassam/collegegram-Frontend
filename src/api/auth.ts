import type { SendOTPRequest } from "../types/auth";

export async function sendOTP(email: string) {
  const payload: SendOTPRequest = { email };

  const response = await fetch("/api/send-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to send OTP");
  }

  return response.json();
}
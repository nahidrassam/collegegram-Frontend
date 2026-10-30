import { AwardIcon } from "lucide-react";
import type { SendIdentifierAndPass, SendOTPRequest } from "../types/auth";

export async function sendOTP(email: string) {
  const payload: SendOTPRequest = { email };

  const response = await fetch("/api/send-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const result = await response.json();

  return result;
}

export async function SendIdentifierAndPassword(
  identifier: string,
  isemail: boolean,
  password: string,
) {
  const payload: SendIdentifierAndPass = { identifier, password };

  if (isemail) {
    const response = await fetch("/api/loginWithEmail", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    return result;
  } else {
    const response = await fetch("/api/loginWithUsername", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    return result;
  }
}

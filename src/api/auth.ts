import { AwardIcon } from "lucide-react";
import type { SendIdentifierAndPass, SendOTPRequest } from "../types/auth";
async function handleResponse<T>(response: Response): Promise<T>;
async function handleResponse<T>(response: Response): Promise<T> {
  let result: T;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      response.ok
        ? "پاسخ دریافتی از سرور معتبر نیست."
        : `درخواست با خطای ${response.status} مواجه شد.`,
    );
  }

  if (!response.ok) {
    const errorResult = result as { message?: string };

    throw new Error(errorResult.message || `خطای سرور: ${response.status}`);
  }

  return result;
}

import type {
  SignupRequest,
  SignupResponse,
  VerifyOTPRequest,
  SendOTPResponse,
  VerifyOTPResponse,
} from "../types/auth";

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

export async function signup(
  email: string,
  username: string,
  password: string,
): Promise<SignupResponse> {
  const payload: SignupRequest = { email, username, password };

  const response = await fetch("/api/auth/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return handleResponse<SignupResponse>(response);
}

export async function sendLoginOTP(email: string): Promise<SendOTPResponse> {
  const payload: SendOTPRequest = { email };

  const response = await fetch("/api/auth/send-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return handleResponse<SendOTPResponse>(response);
}

export async function verifyLoginOTP(
  email: string,
  code: string,
): Promise<VerifyOTPResponse> {
  const payload: VerifyOTPRequest = { email, code };

  const response = await fetch("/api/auth/verify-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return handleResponse<VerifyOTPResponse>(response);
}

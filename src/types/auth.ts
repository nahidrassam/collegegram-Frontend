export interface SendOTPRequest {
  email: string;
}

export interface SendIdentifierAndPass {
  identifier: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  username: string;
  password: string;
}

export interface SignupResponse {
  success: boolean;
  message: string;
}

export interface VerifyOTPRequest {
  email: string;
  code: string;
}

export interface SendOTPRequest {
  email: string;
}

export interface SendOTPResponse {
  message: string;
}

export interface VerifyOTPResponse {
  message: string;
  token: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp_code: string;
  password: string;
}

export interface ResetPasswordResponse {
  message: string;
}

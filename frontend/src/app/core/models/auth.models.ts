/** Supported login roles — future backend role-based auth */
export type UserRole = 'Customer' | 'Admin' | 'SME';

/** Login request payload */
export interface LoginRequest {
  role: UserRole;
  email: string;
  password: string;
  rememberMe?: boolean;
}

/** Login API success response */
export interface LoginResponse {
  token: string;
  role: UserRole;
  email: string;
  username?: string;
  message: string;
  forcePasswordChange?: boolean;
}

/** Forgot password request payload */
export interface ForgotPasswordRequest {
  email: string;
  role: UserRole;
}

/** Forgot password API success response */
export interface ForgotPasswordResponse {
  message: string;
}

/** Password recovery flow state passed between auth pages */
export interface PasswordRecoveryFlow {
  email: string;
  role: UserRole;
  otpSessionId?: string;
  otpVerified?: boolean;
  resetToken?: string;
}

/** Send OTP request */
export interface SendOtpRequest {
  email: string;
  role: UserRole;
}

/** Send OTP success response */
export interface SendOtpResponse {
  message: string;
  otpSessionId: string;
}

/** Verify OTP request */
export interface VerifyOtpRequest {
  email: string;
  role: UserRole;
  otp: string;
}

/** Verify OTP success response — TODO: secure reset token from backend */
export interface VerifyOtpResponse {
  message: string;
  resetToken: string;
}

/** Reset password after OTP verification */
export interface ResetPasswordRequest {
  email: string;
  role: UserRole;
  resetToken: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}

/** Change password for authenticated user */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

/** First-login force password change */
export interface ForceChangePasswordRequest {
  temporaryPassword: string;
  newPassword: string;
}

export interface ForceChangePasswordResponse {
  message: string;
}

import { UserRole } from './auth.models';

/** Backend POST /api/auth/login request */
export interface BackendLoginRequest {
  username: string;
  password: string;
  role: string;
}

/** Backend POST /api/auth/login response */
export interface BackendLoginResponse {
  token: string;
  userId: number;
  username: string;
  role: string;
  customerId?: number | null;
  customerName?: string | null;
  forcePasswordChange?: boolean;
  expiresIn?: number;
  message: string;
}

/** Backend POST /api/auth/register request */
export interface BackendRegisterRequest {
  consumerNumber: string;
  fullName: string;
  address: string;
  email: string;
  mobileNumber: string;
  customerType: string;
  electricalSection: string;
  username: string;
  password: string;
  confirmPassword: string;
}

/** Backend POST /api/auth/register response */
export interface BackendRegisterResponse {
  customerId: number;
  customerName: string;
  email: string;
  consumerNumber: string;
  message: string;
}

/** Backend POST /api/auth/customer/register request */
export interface BackendCustomerSelfRegistrationRequest {
  fullName: string;
  address: string;
  email: string;
  mobileNumber: string;
  customerType: string;
  electricalSection: string;
  userId: string;
  password: string;
  confirmPassword: string;
}

/** Backend POST /api/auth/customer/register response */
export interface BackendCustomerSelfRegistrationResponse {
  customerId: number;
  customerName: string;
  email: string;
  consumerNumber: string;
  userId: string;
  message: string;
}

/** Backend POST /api/auth/forgot-password request */
export interface BackendForgotPasswordRequest {
  userIdOrEmail: string;
}

/** Backend POST /api/auth/forgot-password response */
export interface BackendForgotPasswordResponse {
  otpSessionId: string;
  message: string;
}

/** Backend POST /api/auth/verify-otp request */
export interface BackendVerifyOtpRequest {
  otpSessionId: string;
  otpCode: string;
}

/** Backend POST /api/auth/verify-otp response */
export interface BackendVerifyOtpResponse {
  resetToken: string;
  message: string;
}

/** Backend POST /api/auth/reset-password request */
export interface BackendResetPasswordRequest {
  resetToken: string;
  newPassword: string;
  confirmNewPassword: string;
}

/** Generic backend message response */
export interface BackendApiResponse {
  message: string;
}

/** Backend PUT /api/auth/change-password request */
export interface BackendChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

/** Backend error body from GlobalExceptionHandler */
export interface BackendErrorBody {
  message?: string;
}

export function mapRoleToBackend(role: UserRole): string {
  return role.toUpperCase();
}

export function mapRoleFromBackend(role: string): UserRole {
  const normalized = role.trim().toUpperCase();

  if (normalized === 'CUSTOMER' || normalized === 'USER') {
    return 'Customer';
  }
  if (normalized === 'ADMIN') {
    return 'Admin';
  }
  if (normalized === 'SME') {
    return 'SME';
  }

  return 'Customer';
}

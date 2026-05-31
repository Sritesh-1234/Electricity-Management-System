import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

import {
  BackendApiResponse,
  BackendChangePasswordRequest,
  BackendCustomerSelfRegistrationRequest,
  BackendCustomerSelfRegistrationResponse,
  BackendForgotPasswordRequest,
  BackendForgotPasswordResponse,
  BackendLoginRequest,
  BackendLoginResponse,
  BackendResetPasswordRequest,
  BackendVerifyOtpRequest,
  BackendVerifyOtpResponse,
  mapRoleFromBackend,
  mapRoleToBackend,
} from '../../models/auth-api.models';
import {
  ChangePasswordRequest,
  ChangePasswordResponse,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  SendOtpRequest,
  SendOtpResponse,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from '../../models/auth.models';
import {
  CustomerRegistrationRequest,
  CustomerRegistrationResponse,
} from '../../models/customer-registration.models';

export function toBackendLoginRequest(credentials: LoginRequest): BackendLoginRequest {
  return {
    username: credentials.email.trim(),
    password: credentials.password,
    role: mapRoleToBackend(credentials.role),
  };
}

export function toLoginResponse(
  response: BackendLoginResponse,
  loginEmail: string,
): LoginResponse {
  return {
    token: response.token,
    role: mapRoleFromBackend(response.role),
    email: loginEmail.trim(),
    username: response.username,
    message: response.message ?? 'Login successful',
    forcePasswordChange: response.forcePasswordChange === true,
  };
}

export function toBackendCustomerRegisterRequest(
  payload: CustomerRegistrationRequest,
): BackendCustomerSelfRegistrationRequest {
  return {
    fullName: payload.fullName,
    address: payload.address,
    email: payload.email,
    mobileNumber: payload.mobileNumber,
    customerType: payload.customerType.trim().toUpperCase(),
    electricalSection: payload.electricitySection.trim(),
    userId: payload.userId.trim(),
    password: payload.password,
    confirmPassword: payload.confirmPassword,
  };
}

export function toCustomerRegisterResponse(
  response: BackendCustomerSelfRegistrationResponse,
): CustomerRegistrationResponse {
  return {
    customerId: String(response.customerId),
    customerName: response.customerName,
    email: response.email,
    consumerNumber: response.consumerNumber,
    userId: response.userId,
    message: response.message ?? 'Registration successful',
  };
}

export function toBackendForgotPasswordRequest(
  data: SendOtpRequest,
): BackendForgotPasswordRequest {
  return {
    userIdOrEmail: data.email.trim(),
  };
}

export function toSendOtpResponse(
  response: BackendForgotPasswordResponse,
): SendOtpResponse {
  return {
    otpSessionId: response.otpSessionId,
    message: response.message ?? 'OTP sent successfully',
  };
}

export function toBackendVerifyOtpRequest(
  otpSessionId: string,
  data: VerifyOtpRequest,
): BackendVerifyOtpRequest {
  return {
    otpSessionId,
    otpCode: data.otp,
  };
}

export function toVerifyOtpResponse(
  response: BackendVerifyOtpResponse,
): VerifyOtpResponse {
  return {
    resetToken: response.resetToken,
    message: response.message ?? 'OTP verified successfully',
  };
}

export function toBackendResetPasswordRequest(
  data: ResetPasswordRequest,
  confirmPassword: string,
): BackendResetPasswordRequest {
  return {
    resetToken: data.resetToken,
    newPassword: data.newPassword,
    confirmNewPassword: confirmPassword,
  };
}

export function toResetPasswordResponse(
  response: BackendApiResponse,
): ResetPasswordResponse {
  return {
    message: response.message ?? 'Password reset successfully',
  };
}

export function toBackendChangePasswordRequest(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): BackendChangePasswordRequest {
  return {
    oldPassword: currentPassword,
    newPassword,
    confirmNewPassword: confirmPassword,
  };
}

export function toChangePasswordResponse(
  response: BackendApiResponse,
): ChangePasswordResponse {
  return {
    message: response.message ?? 'Password updated successfully',
  };
}

export function mapChangePasswordError(error: HttpErrorResponse) {
  const message = (error.error?.message as string | undefined)?.toLowerCase() ?? '';

  if (message.includes('old password is incorrect')) {
    return throwError(() => ({ code: 'invalid_current_password' as const }));
  }

  return throwError(() => ({
    code: 'request_failed' as const,
    message: getBackendErrorMessage(error),
  }));
}

export function mapForgotPasswordError(error: HttpErrorResponse) {
  const message = (error.error?.message as string | undefined)?.toLowerCase() ?? '';

  if (error.status === 404 || message.includes('not found')) {
    return throwError(() => ({ code: 'account_not_found' as const }));
  }

  return throwError(() => ({ code: 'request_failed' as const, message: getBackendErrorMessage(error) }));
}

export function mapVerifyOtpError(error: HttpErrorResponse) {
  const message = (error.error?.message as string | undefined)?.toLowerCase() ?? '';

  if (message.includes('invalid otp') || message.includes('otp expired')) {
    return throwError(() => ({ code: 'invalid_otp' as const }));
  }

  return throwError(() => ({ code: 'request_failed' as const, message: getBackendErrorMessage(error) }));
}

export function mapResetPasswordError(error: HttpErrorResponse) {
  return throwError(() => ({
    code: 'request_failed' as const,
    message: getBackendErrorMessage(error),
  }));
}

export function mapLoginError(error: HttpErrorResponse) {
  const message = (error.error?.message as string | undefined)?.toLowerCase() ?? '';

  if (message.includes('role')) {
    return throwError(() => ({ code: 'incorrect_role' as const }));
  }

  return throwError(() => ({ code: 'invalid_credentials' as const }));
}

export function getBackendErrorMessage(error: HttpErrorResponse): string {
  return (error.error?.message as string | undefined) ?? 'Something went wrong. Please try again.';
}

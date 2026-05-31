import { Injectable, inject } from '@angular/core';
import { Observable, catchError, delay, map, of, switchMap, throwError, timer } from 'rxjs';

import {
  CustomerRegistrationRequest,
  CustomerRegistrationResponse,
} from '../../models/customer-registration.models';
import {
  ChangePasswordRequest,
  ChangePasswordResponse,
  ForceChangePasswordRequest,
  ForceChangePasswordResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  SendOtpRequest,
  SendOtpResponse,
  UserRole,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from '../../models/auth.models';
import {
  BackendApiResponse,
  BackendCustomerSelfRegistrationResponse,
  BackendForgotPasswordResponse,
  BackendLoginResponse,
  BackendVerifyOtpResponse,
} from '../../models/auth-api.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  mapChangePasswordError,
  mapForgotPasswordError,
  mapLoginError,
  mapResetPasswordError,
  mapVerifyOtpError,
  toBackendChangePasswordRequest,
  toBackendCustomerRegisterRequest,
  toBackendForgotPasswordRequest,
  toBackendLoginRequest,
  toBackendResetPasswordRequest,
  toBackendVerifyOtpRequest,
  toChangePasswordResponse,
  toCustomerRegisterResponse,
  toLoginResponse,
  toResetPasswordResponse,
  toSendOtpResponse,
  toVerifyOtpResponse,
} from './auth.mapper';
import {
  MOCK_CURRENT_PASSWORD,
  MOCK_LOGIN_CREDENTIALS,
  MOCK_OTP,
  MOCK_TEMPORARY_PASSWORD,
} from '../../data/mock-auth.data';

const USE_MOCK_REGISTRATION = false;
const USE_MOCK_LOGIN = false;
const USE_MOCK_OTP = false;
const USE_MOCK_PASSWORD = false;

/**
 * Auth-related API calls only.
 * Components should call these methods — not HttpClient directly.
 *
 * TODO: JWT auth — store access/refresh tokens securely
 * TODO: bcrypt password hashing — backend responsibility only
 * TODO: route guards — protect role-specific routes
 * TODO: token refresh — silent refresh before expiry
 * TODO: OTP expiry — enforce server-side expiration
 * TODO: rate limiting — throttle OTP send/resend requests
 * TODO: password history validation — prevent reusing recent passwords
 * TODO: first login check from backend — redirect to /force-change-password
 * TODO: force redirect middleware / route guard for mandatory password change
 * TODO: JWT refresh after password update
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpService);

  login(credentials: LoginRequest): Observable<LoginResponse> {
    if (USE_MOCK_LOGIN) {
      return this.mockLogin(credentials);
    }

    return this.http
      .post<BackendLoginResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        toBackendLoginRequest(credentials),
      )
      .pipe(
        map((response) => toLoginResponse(response, credentials.email)),
        catchError((error) => mapLoginError(error)),
      );
  }

  register(
    payload: CustomerRegistrationRequest,
  ): Observable<CustomerRegistrationResponse> {
    if (USE_MOCK_REGISTRATION) {
      return this.mockRegister(payload);
    }

    return this.http
      .post<BackendCustomerSelfRegistrationResponse>(
        API_ENDPOINTS.AUTH.CUSTOMER_REGISTER,
        toBackendCustomerRegisterRequest(payload),
      )
      .pipe(map((response) => toCustomerRegisterResponse(response)));
  }

  /** @deprecated Use sendOtp() for OTP-based recovery flow */
  forgotPassword(
    data: ForgotPasswordRequest,
  ): Observable<ForgotPasswordResponse> {
    return this.sendOtp(data).pipe(
      switchMap((response) => of({ message: response.message })),
    );
  }

  /** Send OTP to registered email for password recovery */
  sendOtp(data: SendOtpRequest): Observable<SendOtpResponse> {
    if (USE_MOCK_OTP) {
      return this.mockSendOtp(data);
    }

    return this.http
      .post<BackendForgotPasswordResponse>(
        API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        toBackendForgotPasswordRequest(data),
      )
      .pipe(
        map((response) => toSendOtpResponse(response)),
        catchError((error) => mapForgotPasswordError(error)),
      );
  }

  /** Resend OTP — issues a new OTP session via forgot-password */
  resendOtp(data: SendOtpRequest): Observable<SendOtpResponse> {
    return this.sendOtp(data);
  }

  /** Verify OTP and receive secure reset token */
  verifyOtp(
    otpSessionId: string,
    data: VerifyOtpRequest,
  ): Observable<VerifyOtpResponse> {
    if (USE_MOCK_OTP) {
      return this.mockVerifyOtp(data);
    }

    return this.http
      .post<BackendVerifyOtpResponse>(
        API_ENDPOINTS.AUTH.VERIFY_OTP,
        toBackendVerifyOtpRequest(otpSessionId, data),
      )
      .pipe(
        map((response) => toVerifyOtpResponse(response)),
        catchError((error) => mapVerifyOtpError(error)),
      );
  }

  /** Reset password using secure reset token from OTP verification */
  resetPassword(
    data: ResetPasswordRequest,
    confirmPassword: string,
  ): Observable<ResetPasswordResponse> {
    if (USE_MOCK_PASSWORD) {
      return this.mockResetPassword(data);
    }

    return this.http
      .post<BackendApiResponse>(
        API_ENDPOINTS.AUTH.RESET_PASSWORD,
        toBackendResetPasswordRequest(data, confirmPassword),
      )
      .pipe(
        map((response) => toResetPasswordResponse(response)),
        catchError((error) => mapResetPasswordError(error)),
      );
  }

  /**
   * Change password for logged-in user (also used for first-login force change).
   * Requires JWT — temporary/current password sent as oldPassword.
   */
  changePassword(
    data: ChangePasswordRequest,
    confirmPassword: string,
  ): Observable<ChangePasswordResponse> {
    if (USE_MOCK_PASSWORD) {
      return this.mockChangePassword(data);
    }

    return this.http
      .put<BackendApiResponse>(
        API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
        toBackendChangePasswordRequest(
          data.currentPassword,
          data.newPassword,
          confirmPassword,
        ),
      )
      .pipe(
        map((response) => toChangePasswordResponse(response)),
        catchError((error) => mapChangePasswordError(error)),
      );
  }

  /** First-login mandatory password change — same API as changePassword */
  forceChangePassword(
    data: ForceChangePasswordRequest,
    confirmPassword: string,
  ): Observable<ForceChangePasswordResponse> {
    return this.changePassword(
      {
        currentPassword: data.temporaryPassword,
        newPassword: data.newPassword,
      },
      confirmPassword,
    );
  }

  private mockLogin(credentials: LoginRequest): Observable<LoginResponse> {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    let matchedRole: UserRole | null = null;
    for (const [role, creds] of Object.entries(MOCK_LOGIN_CREDENTIALS)) {
      if (
        email === creds.email.toLowerCase() &&
        password === creds.password
      ) {
        matchedRole = role as UserRole;
        break;
      }
    }

    if (!matchedRole) {
      return timer(900).pipe(
        switchMap(() => throwError(() => ({ code: 'invalid_credentials' }))),
      );
    }

    if (matchedRole !== credentials.role) {
      return timer(900).pipe(
        switchMap(() => throwError(() => ({ code: 'incorrect_role' }))),
      );
    }

    const mockResponse: LoginResponse = {
      token: `mock-jwt-${matchedRole.toLowerCase()}-${Date.now()}`,
      role: matchedRole,
      email: credentials.email.trim(),
      message: 'Login successful',
    };

    return of(mockResponse).pipe(delay(1200));
  }

  private mockSendOtp(data: SendOtpRequest): Observable<SendOtpResponse> {
    const email = data.email.trim().toLowerCase();
    const expected = MOCK_LOGIN_CREDENTIALS[data.role]?.email.toLowerCase();

    if (email !== expected) {
      return timer(800).pipe(
        switchMap(() => throwError(() => ({ code: 'account_not_found' }))),
      );
    }

    return of({
      message: 'OTP sent successfully',
      otpSessionId: `mock-otp-session-${Date.now()}`,
    }).pipe(delay(1000));
  }

  private mockVerifyOtp(data: VerifyOtpRequest): Observable<VerifyOtpResponse> {
    if (data.otp !== MOCK_OTP) {
      return timer(700).pipe(
        switchMap(() => throwError(() => ({ code: 'invalid_otp' }))),
      );
    }

    return of({
      message: 'OTP verified successfully',
      resetToken: `mock-reset-${Date.now()}`,
    }).pipe(delay(900));
  }

  private mockRegister(
    payload: CustomerRegistrationRequest,
  ): Observable<CustomerRegistrationResponse> {
    const mockResponse: CustomerRegistrationResponse = {
      customerId: `CUS${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: payload.fullName,
      email: payload.email,
      message: 'Registration successful',
    };

    return of(mockResponse).pipe(delay(1500));
  }

  private mockResetPassword(
    _data: ResetPasswordRequest,
  ): Observable<ResetPasswordResponse> {
    return of({ message: 'Password reset successfully' }).pipe(delay(1000));
  }

  private mockChangePassword(
    data: ChangePasswordRequest,
  ): Observable<ChangePasswordResponse> {
    if (data.currentPassword !== MOCK_CURRENT_PASSWORD) {
      return timer(700).pipe(
        switchMap(() =>
          throwError(() => ({ code: 'invalid_current_password' })),
        ),
      );
    }

    return of({ message: 'Password updated successfully' }).pipe(delay(1000));
  }

  private mockForceChangePassword(
    data: ForceChangePasswordRequest,
  ): Observable<ForceChangePasswordResponse> {
    if (data.temporaryPassword !== MOCK_TEMPORARY_PASSWORD) {
      return timer(700).pipe(
        switchMap(() =>
          throwError(() => ({ code: 'invalid_temporary_password' })),
        ),
      );
    }

    return of({ message: 'Password updated successfully' }).pipe(delay(1000));
  }
}

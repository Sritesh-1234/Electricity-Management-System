import { UserRole } from '../models/auth.models';

/** Mock credentials until backend auth is ready */
export const MOCK_LOGIN_CREDENTIALS: Record<
  UserRole,
  { email: string; password: string }
> = {
  Customer: { email: 'customer@test.com', password: 'Customer@123' },
  Admin: { email: 'admin@test.com', password: 'Admin@123' },
  SME: { email: 'sme@test.com', password: 'Sme@1234' },
};

/** Role-based post-login routes — TODO: protect with route guards */
export const LOGIN_REDIRECT_BY_ROLE: Record<UserRole, string> = {
  Customer: '/customer/dashboard',
  Admin: '/admin/dashboard',
  SME: '/sme/dashboard',
};

export const REMEMBER_ME_STORAGE_KEY = 'ems_remembered_email';

/** Mock OTP until backend verification is ready */
export const MOCK_OTP = '123456';

/** Resend OTP countdown (seconds) */
export const OTP_RESEND_SECONDS = 30;

export const PASSWORD_RECOVERY_FLOW_KEY = 'ems_password_recovery_flow';

/** Mock current password for change-password flow */
export const MOCK_CURRENT_PASSWORD = 'Password@123';

/** Mock temporary password for first-login force change flow */
export const MOCK_TEMPORARY_PASSWORD = 'Temp@123';

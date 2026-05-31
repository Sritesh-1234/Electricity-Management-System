/**
 * Keys used in localStorage / sessionStorage.
 * Keeping keys in one place avoids typos across the app.
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_ROLE: 'user_role',
  USER_NAME: 'user_display_name',
  USER_EMAIL: 'user_email',
  /** Set when login response has forcePasswordChange — cleared after password change */
  FORCE_PASSWORD_CHANGE: 'force_password_change',
  THEME: 'app_theme',
} as const;

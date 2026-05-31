import { HttpInterceptorFn } from '@angular/common/http';

import { STORAGE_KEYS } from '../constants/storage.constants';

/**
 * Attaches JWT (or any auth token) to every API request automatically.
 *
 * Flow:
 * 1. Read token from localStorage (saved after login)
 * 2. If token exists, add header: Authorization: Bearer <token>
 * 3. Pass request to next handler
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(req);
};

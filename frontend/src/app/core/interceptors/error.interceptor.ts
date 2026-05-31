import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { catchError, throwError } from 'rxjs';

import { AuthSessionService } from '../services/auth-session.service';

let handlingUnauthorized = false;

/**
 * Global HTTP error handling — redirects to login on expired/invalid JWT (401).
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const messageService = inject(MessageService);
  const authSession = inject(AuthSessionService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthLoginRequest = req.url.includes('/auth/login');

      if (error.status === 401 && !isAuthLoginRequest && !handlingUnauthorized) {
        handlingUnauthorized = true;
        authSession.clearSession();

        messageService.add({
          severity: 'warn',
          summary: 'Session Expired',
          detail: 'Session expired. Please login again.',
          life: 5000,
        });

        void router.navigate(['/login'], { replaceUrl: true }).finally(() => {
          handlingUnauthorized = false;
        });
      }

      return throwError(() => error);
    }),
  );
};

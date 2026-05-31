import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthSessionService } from '../services/auth-session.service';

/** Blocks app routes until mandatory first-login password change is complete. */
export const forcePasswordGuard: CanActivateFn = () => {
  const authSession = inject(AuthSessionService);
  const router = inject(Router);

  if (!authSession.isLoggedIn() || !authSession.mustForcePasswordChange()) {
    return true;
  }

  return router.createUrlTree(['/force-change-password']);
};

/** Allows only users who still owe a mandatory password change. */
export const forcePasswordPageGuard: CanActivateFn = () => {
  const authSession = inject(AuthSessionService);
  const router = inject(Router);

  if (!authSession.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  if (!authSession.mustForcePasswordChange()) {
    return router.createUrlTree([authSession.getHomeRoute()]);
  }

  return true;
};

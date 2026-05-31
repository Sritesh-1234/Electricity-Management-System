import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { UserRole } from '../models/auth.models';
import { STORAGE_KEYS } from '../constants/storage.constants';
import { LOGIN_REDIRECT_BY_ROLE } from '../data/mock-auth.data';
import { CustomerProfileService } from './api/customer-profile.service';

/**
 * Central auth session: token, role, display name, home route, logout.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthSessionService {
  private readonly router = inject(Router);
  private readonly customerProfileService = inject(CustomerProfileService);

  private readonly displayNameSignal = signal('');

  readonly displayName = this.displayNameSignal.asReadonly();

  isLoggedIn(): boolean {
    return !!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  }

  getRole(): UserRole | null {
    const role = localStorage.getItem(STORAGE_KEYS.USER_ROLE);
    return role as UserRole | null;
  }

  /** Landing `/` when logged out; role dashboard when logged in. */
  getHomeRoute(): string {
    if (!this.isLoggedIn()) {
      return '/';
    }

    const role = this.getRole();
    if (role && LOGIN_REDIRECT_BY_ROLE[role]) {
      return LOGIN_REDIRECT_BY_ROLE[role];
    }

    return '/';
  }

  navigateHome(): void {
    void this.router.navigateByUrl(this.getHomeRoute());
  }

  persistLoginSession(token: string, role: UserRole, email: string, displayName?: string): void {
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    localStorage.setItem(STORAGE_KEYS.USER_ROLE, role);
    localStorage.setItem(STORAGE_KEYS.USER_EMAIL, email.trim());

    const name = displayName?.trim() || email.trim();
    localStorage.setItem(STORAGE_KEYS.USER_NAME, name);
    this.displayNameSignal.set(name);
  }

  setDisplayName(name: string): void {
    const value = name?.trim();
    if (!value) {
      return;
    }
    localStorage.setItem(STORAGE_KEYS.USER_NAME, value);
    this.displayNameSignal.set(value);
  }

  /** Load customer full name for navbar — uses cache then GET profile. */
  refreshCustomerDisplayName(): void {
    if (this.getRole() !== 'Customer' || !this.isLoggedIn()) {
      return;
    }

    const cached = localStorage.getItem(STORAGE_KEYS.USER_NAME);
    if (cached) {
      this.displayNameSignal.set(cached);
    }

    this.customerProfileService.getProfile().subscribe({
      next: (profile) => this.setDisplayName(profile.fullName),
      error: () => {
        if (cached) {
          this.displayNameSignal.set(cached);
        }
      },
    });
  }

  getDisplayName(): string {
    return (
      this.displayNameSignal() ||
      localStorage.getItem(STORAGE_KEYS.USER_NAME) ||
      'Customer'
    );
  }

  getAvatarLabel(): string {
    const name = this.getDisplayName().trim();
    if (!name) {
      return '?';
    }
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  }

  mustForcePasswordChange(): boolean {
    return localStorage.getItem(STORAGE_KEYS.FORCE_PASSWORD_CHANGE) === 'true';
  }

  setForcePasswordChange(required: boolean): void {
    if (required) {
      localStorage.setItem(STORAGE_KEYS.FORCE_PASSWORD_CHANGE, 'true');
    } else {
      localStorage.removeItem(STORAGE_KEYS.FORCE_PASSWORD_CHANGE);
    }
  }

  clearSession(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
    localStorage.removeItem(STORAGE_KEYS.USER_NAME);
    localStorage.removeItem(STORAGE_KEYS.USER_EMAIL);
    localStorage.removeItem(STORAGE_KEYS.FORCE_PASSWORD_CHANGE);
    this.displayNameSignal.set('');
  }

  logout(): void {
    this.clearSession();
    void this.router.navigate(['/login'], { replaceUrl: true });
  }
}

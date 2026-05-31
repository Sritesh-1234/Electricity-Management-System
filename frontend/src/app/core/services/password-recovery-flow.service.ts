import { Injectable } from '@angular/core';

import { PASSWORD_RECOVERY_FLOW_KEY } from '../data/mock-auth.data';
import {
  PasswordRecoveryFlow,
  UserRole,
} from '../models/auth.models';

/**
 * Stores password recovery context between /forgot-password → /verify-otp → /reset-password.
 * TODO: Replace with secure backend-issued reset token flow.
 */
@Injectable({
  providedIn: 'root',
})
export class PasswordRecoveryFlowService {
  save(email: string, role: UserRole, otpSessionId: string): void {
    const flow: PasswordRecoveryFlow = {
      email: email.trim(),
      role,
      otpSessionId,
    };
    sessionStorage.setItem(PASSWORD_RECOVERY_FLOW_KEY, JSON.stringify(flow));
  }

  updateOtpSession(otpSessionId: string): void {
    const flow = this.get();
    if (!flow) {
      return;
    }
    sessionStorage.setItem(
      PASSWORD_RECOVERY_FLOW_KEY,
      JSON.stringify({ ...flow, otpSessionId, otpVerified: false, resetToken: undefined }),
    );
  }

  get(): PasswordRecoveryFlow | null {
    const raw = sessionStorage.getItem(PASSWORD_RECOVERY_FLOW_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as PasswordRecoveryFlow;
    } catch {
      return null;
    }
  }

  markOtpVerified(resetToken?: string): void {
    const flow = this.get();
    if (!flow) {
      return;
    }
    sessionStorage.setItem(
      PASSWORD_RECOVERY_FLOW_KEY,
      JSON.stringify({ ...flow, otpVerified: true, resetToken }),
    );
  }

  clear(): void {
    sessionStorage.removeItem(PASSWORD_RECOVERY_FLOW_KEY);
  }

  /** Masks email for display — e.g. customer@test.com → cus*****@test.com */
  maskEmail(email: string): string {
    const trimmed = email.trim();
    const atIndex = trimmed.indexOf('@');
    if (atIndex <= 0) {
      return trimmed;
    }

    const local = trimmed.slice(0, atIndex);
    const domain = trimmed.slice(atIndex + 1);
    const visible = local.slice(0, Math.min(3, local.length));
    return `${visible}*****@${domain}`;
  }
}

import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChildren,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { MOCK_OTP, OTP_RESEND_SECONDS } from '../../../core/data/mock-auth.data';
import { UserRole } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/api/auth.service';
import { PasswordRecoveryFlowService } from '../../../core/services/password-recovery-flow.service';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../home/data/home-dashboard.data';
import { VERIFY_OTP_HERO_FEATURES } from './verify-otp.constants';

@Component({
  selector: 'app-verify-otp',
  imports: [RouterLink, Button, Toast, ThemeToggleComponent],
  templateUrl: './verify-otp.html',
  styleUrl: './verify-otp.scss',
  providers: [MessageService],
})
export class VerifyOtpPage implements OnInit, AfterViewInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly flowService = inject(PasswordRecoveryFlowService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  readonly projectName = PROJECT_NAME;
  readonly heroFeatures = VERIFY_OTP_HERO_FEATURES;
  readonly otpLength = 6;
  readonly demoOtp = MOCK_OTP;

  readonly digits = signal<string[]>(Array(this.otpLength).fill(''));
  readonly resendSeconds = signal(OTP_RESEND_SECONDS);
  readonly otpError = signal<'incomplete' | 'invalid' | null>(null);

  email = '';
  role!: UserRole;
  maskedEmail = '';
  isVerifying = false;
  isResending = false;

  private timerId?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    const flow = this.flowService.get();
    if (!flow?.otpSessionId) {
      this.router.navigate(['/forgot-password']);
      return;
    }

    this.email = flow.email;
    this.role = flow.role;
    this.maskedEmail = this.flowService.maskEmail(flow.email);
    this.startResendTimer();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.focusInput(0), 0);
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  get otpValue(): string {
    return this.digits().join('');
  }

  get isOtpComplete(): boolean {
    return this.otpValue.length === this.otpLength && /^\d{6}$/.test(this.otpValue);
  }

  get canResend(): boolean {
    return this.resendSeconds() === 0 && !this.isResending;
  }

  get formattedTimer(): string {
    const seconds = this.resendSeconds();
    return `00:${seconds.toString().padStart(2, '0')}`;
  }

  onDigitInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '');

    if (!value) {
      this.updateDigit(index, '');
      return;
    }

    const char = value.slice(-1);
    this.updateDigit(index, char);
    input.value = char;
    this.otpError.set(null);

    if (index < this.otpLength - 1) {
      this.focusInput(index + 1);
    }
  }

  onDigitKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace') {
      const current = this.digits()[index];
      if (!current && index > 0) {
        this.updateDigit(index - 1, '');
        this.focusInput(index - 1);
      } else {
        this.updateDigit(index, '');
      }
      this.otpError.set(null);
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusInput(index - 1);
    }

    if (event.key === 'ArrowRight' && index < this.otpLength - 1) {
      event.preventDefault();
      this.focusInput(index + 1);
    }
  }

  onDigitPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text') ?? '';
    const numbers = pasted.replace(/\D/g, '').slice(0, this.otpLength);

    if (!numbers) {
      return;
    }

    const next = Array(this.otpLength).fill('');
    numbers.split('').forEach((digit, index) => {
      next[index] = digit;
    });
    this.digits.set(next);
    this.syncInputElements();
    this.otpError.set(null);

    const focusIndex = Math.min(numbers.length, this.otpLength - 1);
    this.focusInput(focusIndex);
  }

  verifyOtp(): void {
    if (this.isVerifying) {
      return;
    }

    this.syncDigitsFromInputs();

    if (!this.isOtpComplete) {
      this.otpError.set('incomplete');
      this.messageService.add({
        severity: 'warn',
        summary: 'Incomplete OTP',
        detail: 'Please enter complete OTP',
        life: 4000,
      });
      return;
    }

    this.otpError.set(null);
    this.isVerifying = true;

    const flow = this.flowService.get();
    if (!flow?.otpSessionId) {
      this.router.navigate(['/forgot-password']);
      return;
    }

    this.authService
      .verifyOtp(flow.otpSessionId, {
        email: this.email,
        role: this.role,
        otp: this.otpValue,
      })
      .pipe(finalize(() => (this.isVerifying = false)))
      .subscribe({
        next: (response) => {
          this.flowService.markOtpVerified(response.resetToken);

          this.messageService.add({
            severity: 'success',
            summary: 'Verified',
            detail: 'OTP verified successfully',
            life: 4000,
          });

          // TODO: secure token flow — pass resetToken via httpOnly cookie
          this.router.navigate(['/reset-password']);
        },
        error: (err: { code?: string; message?: string }) => {
          if (err?.code === 'invalid_otp') {
            this.otpError.set('invalid');
            this.messageService.add({
              severity: 'error',
              summary: 'Verification Failed',
              detail: 'Invalid OTP',
              life: 5000,
            });
            return;
          }

          this.messageService.add({
            severity: 'error',
            summary: 'Verification Failed',
            detail: err.message ?? 'Something went wrong. Please try again.',
            life: 5000,
          });
        },
      });
  }

  resendOtp(): void {
    if (!this.canResend) {
      return;
    }

    this.isResending = true;
    this.digits.set(Array(this.otpLength).fill(''));
    this.syncInputElements();
    this.otpError.set(null);

    this.authService
      .resendOtp({ email: this.email, role: this.role })
      .pipe(finalize(() => (this.isResending = false)))
      .subscribe({
        next: (response) => {
          this.flowService.updateOtpSession(response.otpSessionId);

          this.messageService.add({
            severity: 'success',
            summary: 'OTP Resent',
            detail: response.message || 'OTP resent successfully',
            life: 4000,
          });
          this.startResendTimer();
          this.focusInput(0);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Resend Failed',
            detail: 'Could not resend OTP. Please try again.',
            life: 5000,
          });
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/forgot-password']);
  }

  private updateDigit(index: number, value: string): void {
    const next = [...this.digits()];
    next[index] = value;
    this.digits.set(next);
  }

  private focusInput(index: number): void {
    const input = this.otpInputs?.get(index)?.nativeElement;
    input?.focus();
    input?.select();
  }

  private syncInputElements(): void {
    this.otpInputs?.forEach((ref, index) => {
      ref.nativeElement.value = this.digits()[index] ?? '';
    });
  }

  private syncDigitsFromInputs(): void {
    const next = Array.from({ length: this.otpLength }, (_, index) => {
      const el = this.otpInputs?.get(index)?.nativeElement;
      return (el?.value ?? '').replace(/\D/g, '').slice(-1);
    });
    this.digits.set(next);
  }

  private startResendTimer(): void {
    this.clearTimer();
    this.resendSeconds.set(OTP_RESEND_SECONDS);

    this.timerId = setInterval(() => {
      const current = this.resendSeconds();
      if (current <= 1) {
        this.resendSeconds.set(0);
        this.clearTimer();
        return;
      }
      this.resendSeconds.set(current - 1);
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = undefined;
    }
  }
}

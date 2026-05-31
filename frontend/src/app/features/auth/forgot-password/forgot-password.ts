import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { FloatLabel } from 'primeng/floatlabel';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { UserRole } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/api/auth.service';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { PasswordRecoveryFlowService } from '../../../core/services/password-recovery-flow.service';
import {
  trimText,
  VOLTIX_USER_ID_OR_EMAIL_VALIDATORS,
} from '../../../shared/validators/voltix-form.validators';
import { getBackendErrorMessage } from '../../../core/services/api/auth.mapper';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../home/data/home-dashboard.data';
import { LOGIN_ROLE_OPTIONS } from '../login/login.constants';
import { FORGOT_PASSWORD_HERO_FEATURES } from './forgot-password.constants';

@Component({
  selector: 'app-forgot-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputText,
    Button,
    Toast,
    FloatLabel,
    IconField,
    InputIcon,
    ThemeToggleComponent,
  ],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
  providers: [MessageService],
})
export class ForgotPasswordPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly flowService = inject(PasswordRecoveryFlowService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly authSession = inject(AuthSessionService);

  readonly projectName = PROJECT_NAME;
  readonly homeRoute = '/';
  readonly roleOptions = LOGIN_ROLE_OPTIONS;
  readonly heroFeatures = FORGOT_PASSWORD_HERO_FEATURES;

  form!: FormGroup;
  isSubmitting = false;

  ngOnInit(): void {
    this.form = this.fb.group({
      role: [null as UserRole | null, Validators.required],
      email: ['', VOLTIX_USER_ID_OR_EMAIL_VALIDATORS],
    });

    const existing = this.flowService.get();
    if (existing) {
      this.form.patchValue({
        email: existing.email,
        role: existing.role,
      });
    }
  }

  selectRole(role: UserRole): void {
    this.form.patchValue({ role });
    this.form.get('role')?.markAsTouched();
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getErrorMessage(controlName: string): string {
    const control = this.form.get(controlName);
    if (!control?.errors) {
      return '';
    }

    const errors = control.errors;

    if (errors['required']) {
      if (controlName === 'role') {
        return 'Please select role.';
      }
      if (controlName === 'email') {
        return 'Email is required.';
      }
    }
    if (errors['email'] || errors['userIdOrEmail']) {
      return 'Enter a valid email or User ID.';
    }

    return 'Invalid value.';
  }

  onSubmit(): void {
    this.form.patchValue({
      email: trimText(this.form.get('email')?.value),
    });

    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const { email, role } = this.form.getRawValue();

    this.authService
      .sendOtp({ email: email.trim(), role })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (response) => {
          this.flowService.save(email.trim(), role, response.otpSessionId);

          this.messageService.add({
            severity: 'success',
            summary: 'OTP Sent',
            detail: response.message || 'OTP sent successfully',
            life: 4000,
          });

          this.router.navigate(['/verify-otp']);
        },
        error: (err: { code?: string; message?: string } | HttpErrorResponse) => {
          const code = 'code' in err ? err.code : undefined;
          const detail =
            'message' in err && err.message
              ? err.message
              : err instanceof HttpErrorResponse
                ? getBackendErrorMessage(err)
                : 'Something went wrong. Please try again.';

          if (code === 'account_not_found') {
            this.messageService.add({
              severity: 'error',
              summary: 'Not Found',
              detail: 'Account not found',
              life: 5000,
            });
            return;
          }

          this.messageService.add({
            severity: 'error',
            summary: 'Request Failed',
            detail,
            life: 5000,
          });
        },
      });
  }
}

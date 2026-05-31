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
import { Password } from 'primeng/password';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { UserRole } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/api/auth.service';
import { PasswordRecoveryFlowService } from '../../../core/services/password-recovery-flow.service';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../home/data/home-dashboard.data';
import {
  PASSWORD_VALIDATORS,
  getPasswordFieldErrorMessage,
} from '../auth.validators';
import {
  getFailedRuleLabel,
  getPasswordRuleChecks,
  getPasswordStrength,
} from '../password-form.utils';
import { passwordMatchValidator } from '../register/register.validators';
import { RESET_PASSWORD_HERO_FEATURES } from './reset-password.constants';

@Component({
  selector: 'app-reset-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Password,
    Button,
    Toast,
    FloatLabel,
    ThemeToggleComponent,
  ],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
  providers: [MessageService],
})
export class ResetPasswordPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly flowService = inject(PasswordRecoveryFlowService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  readonly projectName = PROJECT_NAME;
  readonly heroFeatures = RESET_PASSWORD_HERO_FEATURES;

  form: FormGroup | null = null;
  isSubmitting = false;

  private email = '';
  private role!: UserRole;
  private resetToken = '';

  ngOnInit(): void {
    const flow = this.flowService.get();
    if (!flow?.otpSessionId || !flow.otpVerified || !flow.resetToken) {
      this.router.navigate(['/forgot-password']);
      return;
    }

    this.email = flow.email;
    this.role = flow.role;
    this.resetToken = flow.resetToken;

    this.form = this.fb.group({
      password: ['', PASSWORD_VALIDATORS],
      confirmPassword: [
        '',
        [Validators.required, passwordMatchValidator('password')],
      ],
    });

    this.form.get('password')?.valueChanges.subscribe(() => {
      this.form?.get('confirmPassword')?.updateValueAndValidity();
    });
  }

  get passwordStrength() {
    return getPasswordStrength(this.form?.get('password')?.value ?? '');
  }

  get passwordRules() {
    return getPasswordRuleChecks(this.form?.get('password')?.value ?? '');
  }

  get failedRuleHint(): string | null {
    return getFailedRuleLabel(this.form?.get('password')?.value ?? '');
  }

  isInvalid(controlName: string): boolean {
    const control = this.form?.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  isValid(controlName: string): boolean {
    const control = this.form?.get(controlName);
    return !!control && control.valid && !!control.value && (control.dirty || control.touched);
  }

  getErrorMessage(controlName: string): string {
    const control = this.form?.get(controlName);
    if (!control?.errors) {
      return '';
    }
    return getPasswordFieldErrorMessage(control.errors);
  }

  onSubmit(): void {
    if (!this.form || this.form.invalid || this.isSubmitting) {
      this.form?.markAllAsTouched();
      if (this.form?.invalid) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Validation',
          detail: 'Please complete required fields',
          life: 4000,
        });
      }
      return;
    }

    this.isSubmitting = true;
    const { password, confirmPassword } = this.form.getRawValue();

    this.authService
      .resetPassword(
        {
          email: this.email,
          role: this.role,
          resetToken: this.resetToken,
          newPassword: password,
        },
        confirmPassword,
      )
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          this.flowService.clear();
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Password reset successfully',
            life: 4000,
          });
          this.router.navigate(['/login']);
        },
        error: (err: { message?: string }) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Reset Failed',
            detail: err.message ?? 'Something went wrong. Please try again.',
            life: 5000,
          });
        },
      });
  }
}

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

import { LOGIN_REDIRECT_BY_ROLE } from '../../../core/data/mock-auth.data';
import { UserRole } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/api/auth.service';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../home/data/home-dashboard.data';
import {
  PASSWORD_VALIDATORS,
  differentFromFieldValidator,
  getPasswordFieldErrorMessage,
} from '../auth.validators';
import {
  getFailedRuleLabel,
  getPasswordRuleChecks,
  getPasswordStrength,
} from '../password-form.utils';
import { passwordMatchValidator } from '../register/register.validators';
import { FORCE_CHANGE_PASSWORD_HERO_FEATURES } from './force-change-password.constants';

/**
 * Mandatory first-login password change after temporary password.
 * TODO: first login check from backend — auto-redirect from /login
 * TODO: force redirect middleware — block dashboard until complete
 */
@Component({
  selector: 'app-force-change-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Password,
    Button,
    Toast,
    FloatLabel,
    ThemeToggleComponent,
  ],
  templateUrl: './force-change-password.html',
  styleUrl: './force-change-password.scss',
  providers: [MessageService],
})
export class ForceChangePasswordPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly authSession = inject(AuthSessionService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  readonly projectName = PROJECT_NAME;
  readonly heroFeatures = FORCE_CHANGE_PASSWORD_HERO_FEATURES;
  form!: FormGroup;
  isSubmitting = false;

  ngOnInit(): void {
    if (!this.authSession.isLoggedIn()) {
      void this.router.navigate(['/login'], { replaceUrl: true });
      return;
    }

    this.form = this.fb.group({
      temporaryPassword: ['', Validators.required],
      password: [
        '',
        [
          ...PASSWORD_VALIDATORS,
          differentFromFieldValidator('temporaryPassword', 'sameAsTemporary'),
        ],
      ],
      confirmPassword: [
        '',
        [Validators.required, passwordMatchValidator('password')],
      ],
    });

    this.form.get('temporaryPassword')?.valueChanges.subscribe(() => {
      this.form.get('password')?.updateValueAndValidity();
    });

    this.form.get('password')?.valueChanges.subscribe(() => {
      this.form.get('confirmPassword')?.updateValueAndValidity();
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
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  isValid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.valid && !!control.value && (control.dirty || control.touched);
  }

  getErrorMessage(controlName: string): string {
    const control = this.form.get(controlName);
    if (!control?.errors) {
      return '';
    }
    if (controlName === 'temporaryPassword' && control.errors['required']) {
      return 'This field is required.';
    }
    return getPasswordFieldErrorMessage(control.errors);
  }

  onSubmit(): void {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      if (this.form.invalid) {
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
    const { temporaryPassword, password, confirmPassword } = this.form.getRawValue();

    this.authService
      .forceChangePassword(
        {
          temporaryPassword,
          newPassword: password,
        },
        confirmPassword,
      )
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (response) => {
          this.authSession.setForcePasswordChange(false);

          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: response.message || 'Password updated successfully',
            life: 4000,
          });

          const role = (this.authSession.getRole() as UserRole | null) ?? 'Customer';
          void this.router.navigate([LOGIN_REDIRECT_BY_ROLE[role]], { replaceUrl: true });
        },
        error: (err: { code?: string; message?: string }) => {
          if (err?.code === 'invalid_current_password') {
            this.messageService.add({
              severity: 'error',
              summary: 'Verification Failed',
              detail: 'Temporary password is incorrect',
              life: 5000,
            });
            return;
          }

          this.messageService.add({
            severity: 'error',
            summary: 'Update Failed',
            detail: err.message ?? 'Something went wrong. Please try again.',
            life: 5000,
          });
        },
      });
  }

  logout(): void {
    this.authSession.logout();
  }
}

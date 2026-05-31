import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { FloatLabel } from 'primeng/floatlabel';
import { Password } from 'primeng/password';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { STORAGE_KEYS } from '../../../core/constants/storage.constants';
import { AuthService } from '../../../core/services/api/auth.service';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle';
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

@Component({
  selector: 'app-change-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Password,
    Button,
    Toast,
    FloatLabel,
    ThemeToggleComponent,
  ],
  templateUrl: './change-password.html',
  styleUrl: './change-password.scss',
  providers: [MessageService],
})
export class ChangePasswordPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly authSession = inject(AuthSessionService);
  private readonly router = inject(Router);

  readonly homeRoute = this.authSession.getHomeRoute();

  form!: FormGroup;
  isSubmitting = false;

  ngOnInit(): void {
    if (!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)) {
      void this.router.navigate(['/login']);
      return;
    }

    this.form = this.fb.group({
      currentPassword: ['', Validators.required],
      password: [
        '',
        [
          ...PASSWORD_VALIDATORS,
          differentFromFieldValidator('currentPassword'),
        ],
      ],
      confirmPassword: [
        '',
        [Validators.required, passwordMatchValidator('password')],
      ],
    });

    this.form.get('currentPassword')?.valueChanges.subscribe(() => {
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
    if (controlName === 'currentPassword' && control.errors['required']) {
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
    const { currentPassword, password, confirmPassword } = this.form.getRawValue();

    this.authService
      .changePassword(
        {
          currentPassword,
          newPassword: password,
        },
        confirmPassword,
      )
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Password changed successfully',
            life: 4000,
          });
          this.form.reset();
          this.form.markAsUntouched();
          setTimeout(() => {
            void this.router.navigateByUrl(this.authSession.getHomeRoute(), { replaceUrl: true });
          }, 600);
        },
        error: (err: { code?: string; message?: string }) => {
          if (err?.code === 'invalid_current_password') {
            this.messageService.add({
              severity: 'error',
              summary: 'Update Failed',
              detail: 'Current password is incorrect',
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

  cancel(): void {
    void this.router.navigateByUrl(this.authSession.getHomeRoute());
  }
}

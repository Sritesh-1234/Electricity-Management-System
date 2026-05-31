import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Divider } from 'primeng/divider';
import { FloatLabel } from 'primeng/floatlabel';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { CustomerRegistrationResponse } from '../../../core/models/customer-registration.models';
import { AuthService } from '../../../core/services/api/auth.service';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { getBackendErrorMessage } from '../../../core/services/api/auth.mapper';
import { normalizeWhitespace, trimText } from '../../../shared/validators/voltix-form.validators';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../home/data/home-dashboard.data';
import {
  CUSTOMER_TYPE_OPTIONS,
  ELECTRICITY_SECTION_OPTIONS,
  REGISTER_HERO_FEATURES,
} from './register.constants';
import { passwordMatchValidator, registerFieldValidators } from './register.validators';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputText,
    Textarea,
    Password,
    Select,
    Button,
    Toast,
    Divider,
    FloatLabel,
    IconField,
    InputIcon,
    Dialog,
    ThemeToggleComponent,
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss',
  providers: [MessageService],
})
export class RegisterComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly authSession = inject(AuthSessionService);

  readonly homeRoute = this.authSession.getHomeRoute();

  readonly projectName = PROJECT_NAME;
  readonly customerTypes = CUSTOMER_TYPE_OPTIONS;
  readonly electricitySections = ELECTRICITY_SECTION_OPTIONS;
  readonly heroFeatures = REGISTER_HERO_FEATURES;

  registerForm!: FormGroup;
  isSubmitting = false;

  readonly successVisible = signal(false);
  readonly registrationResult = signal<CustomerRegistrationResponse | null>(null);

  ngOnInit(): void {
    this.buildForm();
  }

  /** Builds reactive form with validators from register.validators.ts */
  private buildForm(): void {
    this.registerForm = this.fb.group({
      fullName: ['', registerFieldValidators.fullName],
      address: ['', registerFieldValidators.address],
      email: ['', registerFieldValidators.email],
      mobileNumber: ['', registerFieldValidators.mobileNumber],
      customerType: [null, registerFieldValidators.customerType],
      electricitySection: [null, registerFieldValidators.electricitySection],
      userId: ['', registerFieldValidators.userId],
      password: ['', registerFieldValidators.password],
      confirmPassword: [
        '',
        [...registerFieldValidators.confirmPassword, passwordMatchValidator()],
      ],
    });

    this.registerForm.get('password')?.valueChanges.subscribe(() => {
      this.registerForm.get('confirmPassword')?.updateValueAndValidity();
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.registerForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  isValid(controlName: string): boolean {
    const control = this.registerForm.get(controlName);
    return !!control && control.valid && !!control.value && (control.dirty || control.touched);
  }

  get passwordStrength(): { label: string; percent: number; barClass: string } | null {
    const pwd = this.registerForm.get('password')?.value as string;
    if (!pwd) {
      return null;
    }

    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[@$!%*?&#^()_+\-=[\]{}|;:'",.<>/\\`~]/.test(pwd)) score++;

    if (score <= 2) {
      return { label: 'Weak', percent: 33, barClass: 'register-strength-weak' };
    }
    if (score <= 4) {
      return { label: 'Medium', percent: 66, barClass: 'register-strength-medium' };
    }
    return { label: 'Strong', percent: 100, barClass: 'register-strength-strong' };
  }

  getErrorMessage(controlName: string): string {
    const control = this.registerForm.get(controlName);
    if (!control?.errors) {
      return '';
    }

    const errors = control.errors;

    if (errors['taken']) {
      if (controlName === 'email') {
        return 'This email is already registered.';
      }
      if (controlName === 'userId') {
        return 'User ID already exists. Please choose a different User ID.';
      }
    }
    if (errors['required']) {
      return 'This field is required.';
    }
    if (errors['email']) {
      return 'Incorrect email format.';
    }
    if (errors['minlength']) {
      return `Minimum ${errors['minlength'].requiredLength} characters required.`;
    }
    if (errors['maxlength']) {
      return `Maximum ${errors['maxlength'].requiredLength} characters allowed.`;
    }
    if (errors['pattern']) {
      return this.getPatternMessage(controlName);
    }
    if (errors['passwordMismatch']) {
      return 'Passwords do not match.';
    }

    return 'Invalid value.';
  }

  private getPatternMessage(controlName: string): string {
    const messages: Record<string, string> = {
      fullName: 'Full name can contain letters and spaces only.',
      mobileNumber: 'Mobile number must be 10 digits and start with 6, 7, 8, or 9.',
      password:
        'Password must contain at least 8 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character.',
      userId: 'User ID must be 5–20 characters.',
    };
    return messages[controlName] ?? 'Invalid format.';
  }

  private normalizeFormValues(): void {
    this.registerForm.patchValue({
      fullName: normalizeWhitespace(this.registerForm.get('fullName')?.value),
      address: normalizeWhitespace(this.registerForm.get('address')?.value),
      email: trimText(this.registerForm.get('email')?.value),
      mobileNumber: trimText(this.registerForm.get('mobileNumber')?.value),
      userId: trimText(this.registerForm.get('userId')?.value),
    });
  }

  /** Submit handler — calls AuthService (mock or real API).
   * TODO: Password hashing/encryption handled securely in backend using bcrypt or industry-standard mechanism.
   */
  onSubmit(): void {
    this.normalizeFormValues();

    if (this.registerForm.invalid || this.isSubmitting) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const payload = this.buildPayload();

    this.authService
      .register(payload)
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (response) => {
          this.registrationResult.set(response);
          this.successVisible.set(true);
          this.registerForm.reset();
        },
        error: (error: HttpErrorResponse) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Registration Failed',
            detail: getBackendErrorMessage(error),
            life: 5000,
          });
        },
      });
  }

  resetForm(): void {
    this.registerForm.reset();
    this.registerForm.markAsUntouched();
  }

  goToLogin(): void {
    this.successVisible.set(false);
    this.router.navigate(['/login']);
  }

  goToHome(): void {
    this.successVisible.set(false);
    this.router.navigate(['/']);
  }

  private buildPayload() {
    const value = this.registerForm.getRawValue();
    return {
      fullName: normalizeWhitespace(value.fullName),
      address: normalizeWhitespace(value.address),
      email: trimText(value.email),
      mobileNumber: trimText(value.mobileNumber),
      customerType: value.customerType,
      electricitySection: value.electricitySection,
      userId: trimText(value.userId),
      password: value.password,
      confirmPassword: value.confirmPassword,
    };
  }
}

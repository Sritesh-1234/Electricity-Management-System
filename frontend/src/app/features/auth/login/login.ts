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
import { Checkbox } from 'primeng/checkbox';
import { FloatLabel } from 'primeng/floatlabel';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import {
  PASSWORD_VALIDATORS,
  PASSWORD_VALIDATION_MESSAGE,
} from '../auth.validators';
import { LoginResponse, UserRole } from '../../../core/models/auth.models';
import { LOGIN_REDIRECT_BY_ROLE } from '../../../core/data/mock-auth.data';
import { AuthService } from '../../../core/services/api/auth.service';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { trimText, VOLTIX_EMAIL_VALIDATORS } from '../../../shared/validators/voltix-form.validators';
import { ThemeToggleComponent } from '../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../home/data/home-dashboard.data';
import {
  LOGIN_HERO_FEATURES,
  LOGIN_ROLE_OPTIONS,
  MOCK_LOGIN_CREDENTIALS,
  REMEMBER_ME_STORAGE_KEY,
} from './login.constants';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputText,
    Password,
    Button,
    Toast,
    FloatLabel,
    IconField,
    InputIcon,
    Checkbox,
    ThemeToggleComponent,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  providers: [MessageService],
})
export class LoginPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly authSession = inject(AuthSessionService);

  readonly homeRoute = this.authSession.getHomeRoute();

  readonly projectName = PROJECT_NAME;
  readonly roleOptions = LOGIN_ROLE_OPTIONS;
  readonly heroFeatures = LOGIN_HERO_FEATURES;
  readonly demoCredentials = MOCK_LOGIN_CREDENTIALS;

  loginForm!: FormGroup;
  isSubmitting = false;

  ngOnInit(): void {
    this.buildForm();
    this.restoreRememberedEmail();

    if (this.authSession.isLoggedIn() && this.authSession.mustForcePasswordChange()) {
      void this.router.navigate(['/force-change-password'], { replaceUrl: true });
    }
  }

  private buildForm(): void {
    this.loginForm = this.fb.group({
      role: [null as UserRole | null, Validators.required],
      email: ['', VOLTIX_EMAIL_VALIDATORS],
      password: ['', PASSWORD_VALIDATORS],
      rememberMe: [false],
    });
  }

  private restoreRememberedEmail(): void {
    const savedEmail = localStorage.getItem(REMEMBER_ME_STORAGE_KEY);
    if (savedEmail) {
      this.loginForm.patchValue({ email: savedEmail, rememberMe: true });
    }
  }

  selectRole(role: UserRole): void {
    this.loginForm.patchValue({ role });
    this.loginForm.get('role')?.markAsTouched();
  }

  isInvalid(controlName: string): boolean {
    const control = this.loginForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getErrorMessage(controlName: string): string {
    const control = this.loginForm.get(controlName);
    if (!control?.errors) {
      return '';
    }

    const errors = control.errors;

    if (errors['required']) {
      if (controlName === 'role') {
        return 'Please select role.';
      }
      return 'This field is required.';
    }
    if (errors['email']) {
      return 'Incorrect email format.';
    }
    if (errors['pattern'] && controlName === 'password') {
      return PASSWORD_VALIDATION_MESSAGE;
    }
    if (errors['minlength']) {
      return PASSWORD_VALIDATION_MESSAGE;
    }

    return 'Invalid value.';
  }

  onSubmit(): void {
    this.loginForm.patchValue({
      email: trimText(this.loginForm.get('email')?.value),
    });

    if (this.loginForm.invalid || this.isSubmitting) {
      this.loginForm.markAllAsTouched();
      if (this.loginForm.invalid) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Validation',
          detail: 'Please fill all required fields',
          life: 4000,
        });
      }
      return;
    }

    this.isSubmitting = true;
    const { role, email, password, rememberMe } = this.loginForm.getRawValue();

    this.authService
      .login({ role, email, password, rememberMe })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (response) => {
          this.persistSession(response, email, rememberMe);

          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: response.message || 'Login successful',
            life: 3000,
          });

          if (response.forcePasswordChange) {
            void this.router.navigate(['/force-change-password'], { replaceUrl: true });
            return;
          }

          void this.router.navigate([LOGIN_REDIRECT_BY_ROLE[response.role]], { replaceUrl: true });
        },
        error: (err: { code?: string }) => {
          if (err?.code === 'incorrect_role') {
            this.messageService.add({
              severity: 'error',
              summary: 'Login Failed',
              detail: 'Incorrect role selected',
              life: 5000,
            });
            return;
          }

          this.messageService.add({
            severity: 'error',
            summary: 'Login Failed',
            detail: 'Invalid credentials',
            life: 5000,
          });
        },
      });
  }

  private persistSession(
    response: LoginResponse,
    email: string,
    rememberMe: boolean,
  ): void {
    this.authSession.persistLoginSession(
      response.token,
      response.role,
      email,
      response.username || email,
    );
    this.authSession.setForcePasswordChange(response.forcePasswordChange === true);

    if (rememberMe) {
      localStorage.setItem(REMEMBER_ME_STORAGE_KEY, email.trim());
    } else {
      localStorage.removeItem(REMEMBER_ME_STORAGE_KEY);
    }
  }
}

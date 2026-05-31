import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export const VOLTIX_FULL_NAME_PATTERN = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
export const VOLTIX_EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
export const VOLTIX_INDIAN_MOBILE_PATTERN = /^[6-9]\d{9}$/;

export function normalizeWhitespace(value: unknown): string {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

export function trimText(value: unknown): string {
  return String(value ?? '').trim();
}

export function fullNameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = normalizeWhitespace(control.value);
    if (!value) {
      return { required: true };
    }
    return VOLTIX_FULL_NAME_PATTERN.test(value) ? null : { pattern: true };
  };
}

export function addressValidator(minLength = 10): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = normalizeWhitespace(control.value);
    if (!value) {
      return { required: true };
    }
    if (value.length < minLength) {
      return {
        minlength: {
          requiredLength: minLength,
          actualLength: value.length,
        },
      };
    }
    return null;
  };
}

export function emailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = trimText(control.value);
    if (!value) {
      return { required: true };
    }
    return VOLTIX_EMAIL_PATTERN.test(value) ? null : { email: true };
  };
}

export function indianMobileValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = trimText(control.value);
    if (!value) {
      return { required: true };
    }
    return VOLTIX_INDIAN_MOBILE_PATTERN.test(value) ? null : { pattern: true };
  };
}

export function cardholderNameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = normalizeWhitespace(control.value);
    if (!value) {
      return { required: true };
    }
    if (value.length < 2) {
      return {
        minlength: {
          requiredLength: 2,
          actualLength: value.length,
        },
      };
    }
    return VOLTIX_FULL_NAME_PATTERN.test(value) ? null : { pattern: true };
  };
}

export const VOLTIX_USER_ID_PATTERN = /^[A-Za-z0-9_]{5,20}$/;

/** Accepts registered email or User ID (login / forgot-password). */
export function userIdOrEmailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = trimText(control.value);
    if (!value) {
      return { required: true };
    }
    if (VOLTIX_EMAIL_PATTERN.test(value) || VOLTIX_USER_ID_PATTERN.test(value)) {
      return null;
    }
    return { userIdOrEmail: true };
  };
}

export const VOLTIX_EMAIL_VALIDATORS = [Validators.required, emailValidator()];
export const VOLTIX_USER_ID_OR_EMAIL_VALIDATORS = [
  Validators.required,
  userIdOrEmailValidator(),
];
export const VOLTIX_MOBILE_VALIDATORS = [Validators.required, indianMobileValidator()];

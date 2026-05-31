import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

import {
  addressValidator,
  fullNameValidator,
  VOLTIX_EMAIL_VALIDATORS,
  VOLTIX_FULL_NAME_PATTERN,
  VOLTIX_INDIAN_MOBILE_PATTERN,
  VOLTIX_MOBILE_VALIDATORS,
} from '../../../shared/validators/voltix-form.validators';
import { passwordRulesValidator } from '../auth.validators';

export const FULL_NAME_PATTERN = VOLTIX_FULL_NAME_PATTERN;
export const MOBILE_PATTERN = VOLTIX_INDIAN_MOBILE_PATTERN;

export const registerFieldValidators = {
  fullName: [
    Validators.required,
    Validators.maxLength(50),
    fullNameValidator(),
  ],
  address: [Validators.required, addressValidator(10)],
  email: VOLTIX_EMAIL_VALIDATORS,
  mobileNumber: VOLTIX_MOBILE_VALIDATORS,
  customerType: [Validators.required],
  electricitySection: [Validators.required],
  userId: [
    Validators.required,
    Validators.minLength(5),
    Validators.maxLength(20),
  ],
  password: [Validators.required, passwordRulesValidator()],
  confirmPassword: [Validators.required],
};

export function passwordMatchValidator(passwordField = 'password'): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const parent = control.parent;
    if (!parent) {
      return null;
    }

    const password = parent.get(passwordField)?.value;
    const confirm = control.value;

    if (!confirm) {
      return null;
    }

    return password === confirm ? null : { passwordMismatch: true };
  };
}

export function takenValueValidator(
  takenList: string[],
  normalize: (value: string) => string = (v) => v.toLowerCase(),
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null;
    }
    const normalized = normalize(String(value).trim());
    const exists = takenList.some((item) => normalize(item) === normalized);
    return exists ? { taken: true } : null;
  };
}

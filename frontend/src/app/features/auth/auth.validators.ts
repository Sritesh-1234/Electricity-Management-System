import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

/** Special characters allowed in passwords */
export const PASSWORD_SPECIAL_CHAR_REGEX =
  /[@$!%*?&#^()_+\-=[\]{}|;:'",.<>/\\`~]/;

/**
 * Password rules:
 * - min 8 chars
 * - one uppercase, one lowercase, one number, one special character
 */
export const PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=[\]{}|;:'",.<>/\\`~]).{8,}$/;

/** Granular password rule validation with specific error keys */
export function passwordRulesValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) {
      return null;
    }

    if (value.length < 8) {
      return { minLength: true };
    }
    if (!/[A-Z]/.test(value)) {
      return { uppercase: true };
    }
    if (!/[a-z]/.test(value)) {
      return { lowercase: true };
    }
    if (!/\d/.test(value)) {
      return { number: true };
    }
    if (!PASSWORD_SPECIAL_CHAR_REGEX.test(value)) {
      return { special: true };
    }

    return null;
  };
}

export const PASSWORD_VALIDATORS = [
  Validators.required,
  passwordRulesValidator(),
];

export const PASSWORD_VALIDATION_MESSAGE =
  'Password must contain at least 8 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character.';

/** Maps password control errors to user-facing messages */
export function getPasswordFieldErrorMessage(
  errors: ValidationErrors,
): string {
  if (errors['required']) {
    return 'This field is required.';
  }
  if (errors['minLength']) {
    return 'Password must be at least 8 characters.';
  }
  if (errors['uppercase']) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (errors['lowercase']) {
    return 'Password must contain at least one lowercase letter.';
  }
  if (errors['number']) {
    return 'Password must contain at least one number.';
  }
  if (errors['special']) {
    return 'Password must contain at least one special character.';
  }
  if (errors['pattern']) {
    return PASSWORD_VALIDATION_MESSAGE;
  }
  if (errors['sameAsCurrent']) {
    return 'New password cannot be same as current password.';
  }
  if (errors['sameAsTemporary']) {
    return 'New password cannot be same as temporary password.';
  }
  if (errors['passwordMismatch']) {
    return 'Passwords do not match.';
  }

  return 'Invalid password.';
}

/** New password must differ from another field (e.g. current password) */
export function differentFromFieldValidator(
  otherFieldName: string,
  errorKey = 'sameAsCurrent',
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const parent = control.parent;
    if (!parent || !control.value) {
      return null;
    }

    const otherValue = parent.get(otherFieldName)?.value;
    if (!otherValue) {
      return null;
    }

    return control.value === otherValue ? { [errorKey]: true } : null;
  };
}

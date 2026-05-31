import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { cardholderNameValidator } from '../../../../shared/validators/voltix-form.validators';

export { cardholderNameValidator };

/** Strip spaces from card number */
export function digitsOnly(value: string): string {
  return (value ?? '').replace(/\D/g, '');
}

/** Card number: exactly 16 digits */
export function cardNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const digits = digitsOnly(control.value);
    if (digits.length !== 16) {
      return { invalidCardNumber: true };
    }
    return null;
  };
}

/** Expiry MM/YY — must be valid and not in the past */
export function expiryDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? '').trim();
    const match = /^(\d{2})\/(\d{2})$/.exec(value);
    if (!match) {
      return { invalidExpiry: true };
    }

    const month = parseInt(match[1], 10);
    const year = parseInt(match[2], 10) + 2000;

    if (month < 1 || month > 12) {
      return { invalidExpiry: true };
    }

    const now = new Date();
    const expiry = new Date(year, month, 0);
    if (expiry < now) {
      return { cardExpired: true };
    }

    return null;
  };
}

/** CVV: 3 or 4 digits */
export function cvvValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = digitsOnly(control.value);
    if (value.length !== 3 && value.length !== 4) {
      return { invalidCvv: true };
    }
    return null;
  };
}

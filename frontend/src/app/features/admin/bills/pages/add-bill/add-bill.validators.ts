import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

/** 13-digit numeric OR CN + 11 digits (e.g. CN10023456789) */
export const CONSUMER_NUMBER_PATTERN = /^(\d{13}|CN\d{11})$/i;

export function normalizeConsumerNumber(value: string): string {
  return value.trim().toUpperCase();
}

/** Compare calendar dates only — ignores time-of-day */
export function startOfDay(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d;
}

export const addBillFieldValidators = {
  consumerNumber: [
    Validators.required,
    Validators.pattern(CONSUMER_NUMBER_PATTERN),
  ],
  billingPeriod: [Validators.required],
  billDate: [Validators.required],
  dueDate: [Validators.required],
  disconnectionDate: [Validators.required],
  previousReading: [Validators.required, Validators.min(0)],
  currentReading: [Validators.required, Validators.min(0)],
  serviceCharges: [Validators.required, Validators.min(0)],
  fixedCharges: [Validators.required, Validators.min(0)],
  otherCharges: [Validators.min(0)],
  lateFee: [Validators.min(0)],
  status: [Validators.required],
};

/** Current reading must be >= previous reading */
export function currentReadingValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const group = control.parent;
    if (!group) {
      return null;
    }

    const previous = Number(group.get('previousReading')?.value);
    const current = Number(control.value);

    if (Number.isNaN(previous) || Number.isNaN(current)) {
      return null;
    }

    if (current < previous) {
      return { currentBelowPrevious: true };
    }

    return null;
  };
}

/** Bill Date must be strictly before Due Date */
export function billDateBeforeDueDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const group = control.parent;
    if (!group) {
      return null;
    }

    const billDate = control.value as Date | null;
    const dueDate = group.get('dueDate')?.value as Date | null;

    if (!billDate || !dueDate) {
      return null;
    }

    if (startOfDay(billDate) >= startOfDay(dueDate)) {
      return { billDateBeforeDue: true };
    }

    return null;
  };
}

/** Due Date must be strictly after Bill Date */
export function dueDateAfterBillDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const group = control.parent;
    if (!group) {
      return null;
    }

    const billDate = group.get('billDate')?.value as Date | null;
    const dueDate = control.value as Date | null;

    if (!billDate || !dueDate) {
      return null;
    }

    if (startOfDay(dueDate) <= startOfDay(billDate)) {
      return { dueDateAfterBill: true };
    }

    return null;
  };
}

/** Disconnection Date must be strictly after Due Date */
export function disconnectionAfterDueDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const group = control.parent;
    if (!group) {
      return null;
    }

    const dueDate = group.get('dueDate')?.value as Date | null;
    const disconnectionDate = control.value as Date | null;

    if (!dueDate || !disconnectionDate) {
      return null;
    }

    if (startOfDay(disconnectionDate) <= startOfDay(dueDate)) {
      return { disconnectionAfterDue: true };
    }

    return null;
  };
}

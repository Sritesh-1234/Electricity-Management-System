import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteSelectEvent,
} from 'primeng/autocomplete';
import { MessageService } from 'primeng/api';
import { AutoComplete } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { Dialog } from 'primeng/dialog';
import { FileUpload, FileUploadHandlerEvent } from 'primeng/fileupload';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import {
  AdminBillConsumerSummary,
  AdminCreateBillResponse,
} from '../../../../../core/models/admin-bill.models';
import { BillService } from '../../../../../core/services/api/bill.service';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import {
  ADD_BILL_FIELD_ERRORS,
  BILL_STATUS_OPTIONS,
  ENERGY_UNIT_RATE,
  EXAMPLE_CONSUMER_NUMBERS,
} from './add-bill.constants';
import {
  addBillFieldValidators,
  addDays,
  billDateBeforeDueDateValidator,
  currentReadingValidator,
  disconnectionAfterDueDateValidator,
  dueDateAfterBillDateValidator,
  normalizeConsumerNumber,
  startOfDay,
} from './add-bill.validators';

export interface BillPreviewState {
  consumerNumber: string;
  billingPeriod: string;
  billDate: Date | null;
  dueDate: Date | null;
  disconnectionDate: Date | null;
  billAmount: number;
  lateFee: number;
  finalAmount: number;
  status: string;
}

const EMPTY_PREVIEW: BillPreviewState = {
  consumerNumber: '—',
  billingPeriod: '—',
  billDate: null,
  dueDate: null,
  disconnectionDate: null,
  billAmount: 0,
  lateFee: 0,
  finalAmount: 0,
  status: 'Unpaid',
};

@Component({
  selector: 'app-add-bill',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    AutoComplete,
    InputText,
    InputNumber,
    Select,
    DatePicker,
    Button,
    Toast,
    Dialog,
    FileUpload,
    AdminNavbar,
  ],
  templateUrl: './add-bill.html',
  styleUrl: './add-bill.scss',
  providers: [MessageService],
})
export class AddBillPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly billService = inject(BillService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly statusOptions = BILL_STATUS_OPTIONS;
  readonly exampleConsumers = EXAMPLE_CONSUMER_NUMBERS;
  readonly energyUnitRate = ENERGY_UNIT_RATE;

  form!: FormGroup;
  isSubmitting = false;
  isValidatingConsumer = false;
  isBulkUploading = false;

  consumerSearchModel: AdminBillConsumerSummary | null = null;
  consumerSuggestions: AdminBillConsumerSummary[] = [];

  readonly validatedConsumer = signal<AdminBillConsumerSummary | null>(null);
  readonly consumerNotFound = signal(false);
  readonly successVisible = signal(false);
  readonly savedBill = signal<AdminCreateBillResponse | null>(null);

  /** Drives live preview + date min/max bindings */
  readonly formSnapshot = signal<ReturnType<FormGroup['getRawValue']>>({});

  readonly preview = signal<BillPreviewState>(EMPTY_PREVIEW);

  readonly canSave = computed(() => {
    this.formSnapshot();
    return this.form?.valid === true && this.validatedConsumer() !== null;
  });

  readonly dueDateMin = computed(() => {
    const billDate = this.formSnapshot()['billDate'] as Date | null;
    return billDate ? addDays(new Date(billDate), 1) : undefined;
  });

  readonly dueDateMax = computed(() => {
    const disconnect = this.formSnapshot()['disconnectionDate'] as Date | null;
    return disconnect ? addDays(new Date(disconnect), -1) : undefined;
  });

  readonly disconnectionDateMin = computed(() => {
    const dueDate = this.formSnapshot()['dueDate'] as Date | null;
    return dueDate ? addDays(new Date(dueDate), 1) : undefined;
  });

  readonly billDateMax = computed(() => {
    const dueDate = this.formSnapshot()['dueDate'] as Date | null;
    return dueDate ? addDays(new Date(dueDate), -1) : undefined;
  });

  readonly lateFeeApplicable = computed(() => {
    const dueDate = this.formSnapshot()['dueDate'] as Date | null;
    if (!dueDate) {
      return false;
    }
    const todayStart = startOfDay(new Date());
    return todayStart > startOfDay(new Date(dueDate));
  });

  ngOnInit(): void {
    this.buildForm();
    this.setupLiveUpdates();
    this.syncFormState();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      consumerNumber: ['', addBillFieldValidators.consumerNumber],
      billingPeriod: [null, addBillFieldValidators.billingPeriod],
      billDate: [null, addBillFieldValidators.billDate],
      dueDate: [null, addBillFieldValidators.dueDate],
      disconnectionDate: [null, addBillFieldValidators.disconnectionDate],
      previousReading: [null, addBillFieldValidators.previousReading],
      currentReading: [null, addBillFieldValidators.currentReading],
      serviceCharges: [0, addBillFieldValidators.serviceCharges],
      fixedCharges: [0, addBillFieldValidators.fixedCharges],
      otherCharges: [null, addBillFieldValidators.otherCharges],
      lateFee: [0, addBillFieldValidators.lateFee],
      status: ['Unpaid', addBillFieldValidators.status],
    });

    this.form.get('billDate')?.addValidators(billDateBeforeDueDateValidator());
    this.form.get('dueDate')?.addValidators(dueDateAfterBillDateValidator());
    this.form.get('disconnectionDate')?.addValidators(disconnectionAfterDueDateValidator());
    this.form.get('currentReading')?.addValidators(currentReadingValidator());

    this.form
      .get('previousReading')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.form.get('currentReading')?.updateValueAndValidity({ emitEvent: false });
        this.syncFormState();
      });
  }

  /** Bill amount from readings and charges (energy + service + fixed + other) */
  computeBillAmount(raw: Record<string, unknown>): number {
    const previous = Number(raw['previousReading']) || 0;
    const current = Number(raw['currentReading']) || 0;
    const units = Math.max(0, current - previous);
    const energyCharge = Math.round(units * ENERGY_UNIT_RATE * 100) / 100;
    const service = Number(raw['serviceCharges']) || 0;
    const fixed = Number(raw['fixedCharges']) || 0;
    const other = Number(raw['otherCharges']) || 0;
    return Math.round((energyCharge + service + fixed + other) * 100) / 100;
  }

  private setupLiveUpdates(): void {
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.syncFormState();
    });

    this.form
      .get('billDate')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((billDate) => {
        this.autofillBillingPeriodFromBillDate(billDate as Date | null);
        this.form.get('dueDate')?.updateValueAndValidity({ emitEvent: false });
        this.form.get('disconnectionDate')?.updateValueAndValidity({ emitEvent: false });
        this.syncFormState();
      });

    this.form
      .get('dueDate')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.form.get('billDate')?.updateValueAndValidity({ emitEvent: false });
        this.form.get('disconnectionDate')?.updateValueAndValidity({ emitEvent: false });
        this.syncFormState();
      });

    this.form
      .get('disconnectionDate')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.form.get('dueDate')?.updateValueAndValidity({ emitEvent: false });
        this.form.get('billDate')?.updateValueAndValidity({ emitEvent: false });
        this.syncFormState();
      });
  }

  private syncFormState(): void {
    this.formSnapshot.set(this.form.getRawValue());
    this.preview.set(this.buildPreview());
  }

  private buildPreview(): BillPreviewState {
    const v = this.form.getRawValue();
    const billAmount = this.computeBillAmount(v);
    const configuredLateFee = Number(v.lateFee) || 0;
    const lateFee = this.calculateApplicableLateFee(configuredLateFee, v.dueDate ?? null);

    return {
      consumerNumber: v.consumerNumber?.trim() || '—',
      billingPeriod: v.billingPeriod || '—',
      billDate: v.billDate ?? null,
      dueDate: v.dueDate ?? null,
      disconnectionDate: v.disconnectionDate ?? null,
      billAmount,
      lateFee,
      finalAmount: billAmount + lateFee,
      status: v.status || 'Unpaid',
    };
  }

  private autofillBillingPeriodFromBillDate(billDate: Date | null): void {
    if (!billDate) {
      return;
    }
    const currentBillingPeriod = String(this.form.get('billingPeriod')?.value ?? '').trim();
    if (currentBillingPeriod) {
      return;
    }
    this.form.patchValue(
      { billingPeriod: this.formatBillingPeriod(billDate) },
      { emitEvent: false },
    );
  }

  private formatBillingPeriod(date: Date): string {
    const normalized = new Date(date);
    normalized.setHours(12, 0, 0, 0);
    return normalized.toLocaleString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
  }

  private calculateApplicableLateFee(rawLateFee: number, dueDate: Date | null): number {
    if (!dueDate) {
      return 0;
    }
    const dueDateStart = startOfDay(new Date(dueDate));
    const todayStart = startOfDay(new Date());
    if (todayStart <= dueDateStart) {
      return 0;
    }
    return Math.max(0, Math.round(rawLateFee * 100) / 100);
  }

  searchConsumers(event: AutoCompleteCompleteEvent): void {
    const query = event.query.trim();
    if (!query) {
      this.consumerSuggestions = [];
      return;
    }

    this.billService.searchConsumers(query).subscribe({
      next: (results) => {
        this.consumerSuggestions = results;
      },
    });
  }

  onConsumerSelected(event: AutoCompleteSelectEvent): void {
    const consumer = event.value as AdminBillConsumerSummary;
    this.applyValidatedConsumer(consumer);
  }

  onConsumerCleared(): void {
    this.validatedConsumer.set(null);
    this.consumerNotFound.set(false);
    this.form.get('consumerNumber')?.enable({ emitEvent: false });
    this.form.patchValue({ consumerNumber: '' });
    this.syncFormState();
  }

  validateConsumerNumber(): void {
    const raw = this.form.get('consumerNumber')?.value?.trim();
    if (!raw) {
      return;
    }

    const normalized = normalizeConsumerNumber(raw);
    this.form.patchValue({ consumerNumber: normalized });
    this.isValidatingConsumer = true;
    this.consumerNotFound.set(false);

    this.billService
      .validateConsumer(normalized)
      .pipe(finalize(() => (this.isValidatingConsumer = false)))
      .subscribe({
        next: (consumer) => {
          if (consumer) {
            this.applyValidatedConsumer(consumer);
          } else {
            this.validatedConsumer.set(null);
            this.consumerNotFound.set(true);
            this.messageService.add({
              severity: 'error',
              summary: 'Invalid Consumer',
              detail: 'Consumer number does not exist.',
              life: 4000,
            });
          }
          this.syncFormState();
        },
      });
  }

  private applyValidatedConsumer(consumer: AdminBillConsumerSummary): void {
    this.validatedConsumer.set(consumer);
    this.consumerNotFound.set(false);
    this.consumerSearchModel = consumer;
    this.form.patchValue({ consumerNumber: consumer.consumerNumber });
    this.form.get('consumerNumber')?.disable({ emitEvent: false });
    this.form.get('consumerNumber')?.markAsTouched();
    this.syncFormState();
  }

  submit(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid || !this.validatedConsumer()) {
      return;
    }

    const raw = this.form.getRawValue();
    const consumerNumber = normalizeConsumerNumber(raw.consumerNumber);
    const billAmount = this.computeBillAmount(raw);
    const applicableLateFee = this.calculateApplicableLateFee(
      Number(raw.lateFee) || 0,
      raw.dueDate ?? null,
    );

    if (billAmount <= 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Invalid Amount',
        detail: 'Calculated bill amount must be greater than zero.',
        life: 4000,
      });
      return;
    }

    this.isSubmitting = true;

    this.billService
      .createBill({
        consumerNumber,
        billingPeriod: raw.billingPeriod,
        billDate: raw.billDate,
        dueDate: raw.dueDate,
        disconnectionDate: raw.disconnectionDate,
        previousReading: Number(raw.previousReading) || 0,
        currentReading: Number(raw.currentReading) || 0,
        serviceCharges: Number(raw.serviceCharges) || 0,
        fixedCharges: Number(raw.fixedCharges) || 0,
        otherCharges: Number(raw.otherCharges) || 0,
        lateFee: applicableLateFee,
        status: raw.status,
      })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (response) => {
          this.savedBill.set(response);
          this.successVisible.set(true);
          this.messageService.add({
            severity: 'success',
            summary: 'Bill Created',
            detail: 'Bill created successfully',
            life: 3500,
          });
        },
        error: (err: { code?: string; message?: string }) => {
          if (err?.code === 'DUPLICATE_BILL') {
            this.messageService.add({
              severity: 'error',
              summary: 'Duplicate Bill',
              detail: err.message ?? 'Bill already exists for this billing period.',
              life: 4500,
            });
            return;
          }
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.message ?? 'Something went wrong. Please try again.',
            life: 4000,
          });
        },
      });
  }

  resetForm(): void {
    this.form.reset({
      consumerNumber: '',
      billingPeriod: null,
      billDate: null,
      dueDate: null,
      disconnectionDate: null,
      previousReading: null,
      currentReading: null,
      serviceCharges: 0,
      fixedCharges: 0,
      otherCharges: null,
      lateFee: 0,
      status: 'Unpaid',
    });
    this.form.get('consumerNumber')?.enable({ emitEvent: false });
    this.validatedConsumer.set(null);
    this.consumerNotFound.set(false);
    this.consumerSearchModel = null;
    this.syncFormState();
    this.messageService.add({
      severity: 'info',
      summary: 'Reset',
      detail: 'Form cleared',
      life: 2500,
    });
  }

  onBulkUpload(event: FileUploadHandlerEvent): void {
    const file = event.files[0];
    if (!file) {
      return;
    }

    this.isBulkUploading = true;
    this.billService
      .bulkUploadBills(file)
      .pipe(finalize(() => (this.isBulkUploading = false)))
      .subscribe({
        next: ({ uploadedCount, fileName }) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Bulk Upload',
            detail: `Bulk upload completed — ${uploadedCount} bills processed from ${fileName}`,
            life: 5000,
          });
        },
        error: (err: { message?: string }) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Upload Failed',
            detail: err?.message ?? 'Something went wrong',
            life: 4000,
          });
        },
      });
  }

  addAnotherBill(): void {
    this.successVisible.set(false);
    this.savedBill.set(null);
    this.resetForm();
  }

  goToDashboard(): void {
    void this.router.navigate(['/admin/dashboard']);
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  /** Show date cross-field errors as soon as both related dates are set */
  isDateInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    if (!control?.value) {
      return !!(control?.invalid && control.touched && control.errors?.['required']);
    }
    return !!(control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(controlName: string): string {
    const control = this.form.get(controlName);
    if (!control?.errors) {
      return '';
    }

    if (control.errors['required']) {
      return controlName === 'consumerNumber'
        ? ADD_BILL_FIELD_ERRORS['consumerNumber']
        : ADD_BILL_FIELD_ERRORS['required'];
    }

    if (controlName === 'consumerNumber' && control.errors['pattern']) {
      return ADD_BILL_FIELD_ERRORS['consumerNumber'];
    }

    if (controlName === 'currentReading' && control.errors['currentBelowPrevious']) {
      return ADD_BILL_FIELD_ERRORS['currentReading'];
    }

    if (
      (controlName === 'previousReading' || controlName === 'currentReading') &&
      control.errors['min']
    ) {
      return ADD_BILL_FIELD_ERRORS['readingMin'];
    }

    if (
      (controlName === 'serviceCharges' ||
        controlName === 'fixedCharges' ||
        controlName === 'otherCharges') &&
      control.errors['min']
    ) {
      return ADD_BILL_FIELD_ERRORS[controlName] ?? ADD_BILL_FIELD_ERRORS['required'];
    }

    if (controlName === 'lateFee' && control.errors['min']) {
      return ADD_BILL_FIELD_ERRORS['lateFeeMin'];
    }

    if (controlName === 'billDate' && control.errors['billDateBeforeDue']) {
      return ADD_BILL_FIELD_ERRORS['billDateBeforeDue'];
    }

    if (controlName === 'dueDate' && control.errors['dueDateAfterBill']) {
      return ADD_BILL_FIELD_ERRORS['dueDateAfterBill'];
    }

    if (controlName === 'disconnectionDate' && control.errors['disconnectionAfterDue']) {
      return ADD_BILL_FIELD_ERRORS['disconnectionAfterDue'];
    }

    return ADD_BILL_FIELD_ERRORS['required'];
  }

  hasInvalidDateChain(): boolean {
    return (
      !!this.form.get('billDate')?.errors?.['billDateBeforeDue'] ||
      !!this.form.get('dueDate')?.errors?.['dueDateAfterBill'] ||
      !!this.form.get('disconnectionDate')?.errors?.['disconnectionAfterDue']
    );
  }
}

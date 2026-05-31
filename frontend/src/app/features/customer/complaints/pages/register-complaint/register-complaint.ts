import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { RadioButton } from 'primeng/radiobutton';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { catchError, of } from 'rxjs';

import {
  ComplaintType,
  ContactMethod,
  RegisterComplaintResult,
} from '../../../../../core/models/complaint.models';
import { ComplaintService } from '../../../../../core/services/api/complaint.service';
import { CustomerRegistrationContext } from '../../../../../core/services/api/customer-dashboard.mapper';
import { CustomerContextService } from '../../../../../core/services/customer-context.service';
import { COMPLAINT_TYPE_OPTIONS } from '../../../../../shared/mock-data/complaints.mock';
import { trimText } from '../../../../../shared/validators/voltix-form.validators';
import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { registerComplaintValidators } from './register-complaint.validators';

@Component({
  selector: 'app-register-complaint',
  imports: [
    HomeNavbar,
    ReactiveFormsModule,
    RouterLink,
    Select,
    Textarea,
    InputText,
    RadioButton,
    Button,
    Dialog,
  ],
  templateUrl: './register-complaint.html',
  styles: `
    :host ::ng-deep .p-radiobutton {
      align-items: center;
    }
  `,
})
export class RegisterComplaintPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly complaintService = inject(ComplaintService);
  private readonly customerContext = inject(CustomerContextService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  readonly complaintTypeOptions = COMPLAINT_TYPE_OPTIONS;
  readonly contactMethods: { label: string; value: ContactMethod }[] = [
    { label: 'Email', value: 'Email' },
    { label: 'Phone', value: 'Phone' },
  ];

  readonly consumerOptions = signal<{ label: string; value: string }[]>([]);
  readonly contextError = signal<string | null>(null);
  readonly categoryOptions = signal<{ label: string; value: string }[]>([]);

  /** Initialized before first render — avoids [formGroup] binding to undefined */
  readonly form: FormGroup = this.fb.group({
    consumerNo: ['', Validators.required],
    complaintType: [null, registerComplaintValidators.complaintType],
    category: [{ value: null, disabled: true }, registerComplaintValidators.category],
    description: ['', registerComplaintValidators.description],
    contactMethod: ['Email' as ContactMethod, registerComplaintValidators.contactMethod],
    contactEmail: ['', registerComplaintValidators.contactEmail],
    contactPhone: ['', registerComplaintValidators.contactPhone],
  });

  isSubmitting = false;
  submitError: string | null = null;

  readonly successVisible = signal(false);
  readonly submissionResult = signal<RegisterComplaintResult | null>(null);

  constructor() {
    const cached = this.customerContext.peekContext();
    if (cached) {
      this.applyContext(cached);
    }

    this.form.controls['complaintType'].valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((type: ComplaintType | null) => {
        this.onComplaintTypeChange(type);
      });
  }

  ngOnInit(): void {
    if (this.customerContext.peekContext()) {
      return;
    }

    this.customerContext
      .ensureRegistrationContext()
      .pipe(
        catchError((err: { message?: string }) => {
          this.contextError.set(
            err?.message ?? 'Unable to load your account details. Please try again.',
          );
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((ctx) => {
        if (ctx) {
          this.applyContext(ctx);
        }
      });
  }

  private applyContext(ctx: CustomerRegistrationContext): void {
    this.consumerOptions.set(ctx.consumers.map((number) => ({ label: number, value: number })));

    if (ctx.consumers.length === 0) {
      this.contextError.set('No consumer numbers linked to this account.');
      return;
    }

    this.contextError.set(null);
    this.form.patchValue({
      consumerNo: ctx.consumers[0],
      contactEmail: ctx.email,
      contactPhone: ctx.mobile,
    });
  }

  private onComplaintTypeChange(type: ComplaintType | null): void {
    this.categoryOptions.set([]);
    this.form.controls['category'].reset({ value: null, disabled: true });

    if (!type) {
      return;
    }

    this.complaintService.getCategoriesByType(type).subscribe({
      next: (categories) => {
        this.categoryOptions.set(categories.map((c) => ({ label: c, value: c })));
        if (categories.length > 0) {
          this.form.controls['category'].enable();
        }
      },
      error: () => {
        this.categoryOptions.set([]);
      },
    });
  }

  get descriptionLength(): number {
    return (this.form.get('description')?.value as string)?.length ?? 0;
  }

  isInvalid(controlName: string): boolean {
    const c = this.form.get(controlName);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  getError(controlName: string): string {
    const c = this.form.get(controlName);
    if (!c?.errors) {
      return '';
    }
    if (c.errors['required']) {
      switch (controlName) {
        case 'complaintType':
          return 'Please select complaint type';
        case 'category':
          return 'Please select a category';
        case 'description':
          return 'Please enter a description';
        case 'contactMethod':
          return 'Please select contact method';
        case 'consumerNo':
          return 'Please select consumer number';
        case 'contactEmail':
          return 'Please enter your email';
        case 'contactPhone':
          return 'Please enter your phone number';
        default:
          return 'This field is required';
      }
    }
    if (c.errors['minlength']) {
      return 'Description must contain at least 20 characters';
    }
    if (c.errors['maxlength']) {
      return 'Description cannot exceed 500 characters';
    }
    if (c.errors['pattern']) {
      if (controlName === 'contactEmail') {
        return 'Please enter valid email';
      }
      if (controlName === 'contactPhone') {
        return 'Phone number must be 10 digits and start with 6, 7, 8, or 9';
      }
    }
    return 'Invalid value';
  }

  submit(): void {
    this.submitError = null;
    this.form.patchValue({
      contactEmail: trimText(this.form.get('contactEmail')?.value),
      contactPhone: trimText(this.form.get('contactPhone')?.value),
    });

    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    this.isSubmitting = true;
    const v = this.form.getRawValue();

    this.complaintService
      .registerComplaint({
        consumerNo: v.consumerNo,
        complaintType: v.complaintType,
        category: v.category,
        description: v.description.trim(),
        contactMethod: v.contactMethod,
        contactEmail: v.contactEmail.trim(),
        contactPhone: v.contactPhone.trim(),
      })
      .subscribe({
        next: (result) => {
          this.isSubmitting = false;
          this.submissionResult.set(result);
          this.successVisible.set(true);
        },
        error: (err: { message?: string }) => {
          this.isSubmitting = false;
          this.submitError = err?.message ?? 'Unable to register complaint. Please try again.';
        },
      });
  }

  resetForm(): void {
    const defaultConsumer = this.consumerOptions()[0]?.value ?? '';
    const email = this.form.get('contactEmail')?.value ?? '';
    const phone = this.form.get('contactPhone')?.value ?? '';

    this.form.reset({
      complaintType: null,
      consumerNo: defaultConsumer,
      category: null,
      description: '',
      contactMethod: 'Email',
      contactEmail: email,
      contactPhone: phone,
    });
    this.form.controls['category'].disable();
    this.categoryOptions.set([]);
    this.form.markAsUntouched();
    this.submitError = null;
  }

  goHome(): void {
    this.successVisible.set(false);
    this.router.navigate(['/customer/dashboard']);
  }

  viewComplaints(): void {
    this.successVisible.set(false);
    const id = this.submissionResult()?.complaintId;
    if (id) {
      this.router.navigate(['/customer/complaints/status', id]);
      return;
    }
    this.router.navigate(['/customer/complaints/status']);
  }

  descriptionSummary(text: string): string {
    return text.length > 120 ? text.slice(0, 120) + '…' : text;
  }

  hasMultipleConsumers(): boolean {
    return this.consumerOptions().length > 1;
  }

  hasConsumers(): boolean {
    return this.consumerOptions().length > 0;
  }

  selectedConsumerNo(): string {
    return this.form.get('consumerNo')?.value ?? this.consumerOptions()[0]?.value ?? '—';
  }
}

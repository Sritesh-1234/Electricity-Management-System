import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { AdminCreateCustomerResponse } from '../../../../../core/models/admin-customer.models';
import { AdminCustomerService } from '../../../../../core/services/api/admin-customer.service';
import { normalizeWhitespace, trimText } from '../../../../../shared/validators/voltix-form.validators';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import {
  ADMIN_CUSTOMER_TYPE_OPTIONS,
  ADMIN_ELECTRICAL_SECTION_OPTIONS,
} from './new-customer.constants';
import { adminCustomerFieldValidators } from './new-customer.validators';

@Component({
  selector: 'app-new-customer',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputText,
    Textarea,
    Select,
    Button,
    Toast,
    Dialog,
    Message,
    AdminNavbar,
  ],
  templateUrl: './new-customer.html',
  styleUrl: './new-customer.scss',
  providers: [MessageService],
})
export class NewCustomerPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminCustomerService = inject(AdminCustomerService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  readonly customerTypes = ADMIN_CUSTOMER_TYPE_OPTIONS;
  readonly electricalSections = ADMIN_ELECTRICAL_SECTION_OPTIONS;

  form!: FormGroup;
  isSubmitting = false;

  readonly successVisible = signal(false);
  readonly createResult = signal<AdminCreateCustomerResponse | null>(null);

  ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      fullName: ['', adminCustomerFieldValidators.fullName],
      address: ['', adminCustomerFieldValidators.address],
      phoneNumber: ['', adminCustomerFieldValidators.phoneNumber],
      email: ['', adminCustomerFieldValidators.email],
      customerType: [null, adminCustomerFieldValidators.customerType],
      consumerNumber: ['', adminCustomerFieldValidators.consumerNumber],
      electricalSection: [null, adminCustomerFieldValidators.electricalSection],
      userId: ['', adminCustomerFieldValidators.userId],
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getErrorMessage(controlName: string): string {
    const control = this.form.get(controlName);
    if (!control?.errors) {
      return '';
    }

    const errors = control.errors;

    if (errors['required']) {
      const labels: Record<string, string> = {
        fullName: 'Please enter full name.',
        address: 'Please enter address.',
        phoneNumber: 'Invalid contact number.',
        email: 'Please enter email.',
        customerType: 'Please select customer type.',
        consumerNumber: 'Please enter a valid 13-digit consumer number.',
        electricalSection: 'Please select electrical section.',
        userId: 'Please enter User ID.',
      };
      return labels[controlName] ?? 'This field is required.';
    }

    if (controlName === 'fullName' && errors['pattern']) {
      return 'Full name must contain letters only.';
    }
    if (controlName === 'fullName' && errors['maxlength']) {
      return 'Full name cannot exceed 50 characters.';
    }
    if (controlName === 'address' && errors['minlength']) {
      return 'Address must be at least 10 characters.';
    }
    if (controlName === 'phoneNumber' && errors['pattern']) {
      return 'Phone number must be 10 digits and start with 6, 7, 8, or 9.';
    }
    if (controlName === 'email' && errors['email']) {
      return 'Incorrect email format.';
    }
    if (controlName === 'consumerNumber' && errors['pattern']) {
      return 'Consumer number must be exactly 13 digits.';
    }
    if (controlName === 'userId' && (errors['minlength'] || errors['maxlength'])) {
      return 'User ID must be between 5 and 20 characters.';
    }
    return 'Invalid form data';
  }

  submit(): void {
    this.normalizeFormValues();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation',
        detail: 'Invalid form data',
        life: 4000,
      });
      return;
    }

    this.isSubmitting = true;
    const value = this.form.getRawValue();

    this.adminCustomerService
      .createCustomer({
        fullName: normalizeWhitespace(value.fullName),
        address: normalizeWhitespace(value.address),
        phoneNumber: trimText(value.phoneNumber),
        email: trimText(value.email),
        customerType: value.customerType,
        userId: trimText(value.userId),
        consumerNumber: trimText(value.consumerNumber),
        electricalSection: value.electricalSection,
      })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (result) => {
          this.createResult.set(result);
          this.successVisible.set(true);
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Customer created successfully',
            life: 5000,
          });
        },
        error: (err: { code?: string; message?: string }) => {
          const code = err?.code;
          if (code === 'EMAIL_EXISTS') {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: err.message ?? 'Email already exists',
              life: 5000,
            });
            return;
          }
          if (code === 'USER_ID_EXISTS') {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: err.message ?? 'User ID already exists',
              life: 5000,
            });
            return;
          }
          if (code === 'CONSUMER_EXISTS') {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: err.message ?? 'Consumer number already exists',
              life: 5000,
            });
            return;
          }
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.message ?? 'Unable to create customer. Please try again.',
            life: 5000,
          });
        },
      });
  }

  resetForm(): void {
    this.form.reset();
    this.successVisible.set(false);
    this.createResult.set(null);
  }

  private normalizeFormValues(): void {
    this.form.patchValue({
      fullName: normalizeWhitespace(this.form.get('fullName')?.value),
      address: normalizeWhitespace(this.form.get('address')?.value),
      phoneNumber: trimText(this.form.get('phoneNumber')?.value),
      email: trimText(this.form.get('email')?.value),
      consumerNumber: trimText(this.form.get('consumerNumber')?.value),
      userId: trimText(this.form.get('userId')?.value),
    });
  }

  goToCustomerList(): void {
    this.successVisible.set(false);
    void this.router.navigate(['/admin/customers']);
  }

  goToAddConsumer(): void {
    this.successVisible.set(false);
    const customerId = this.createResult()?.customerId;
    void this.router.navigate(['/admin/consumers/new'], {
      queryParams: customerId ? { customerId } : undefined,
    });
  }
}

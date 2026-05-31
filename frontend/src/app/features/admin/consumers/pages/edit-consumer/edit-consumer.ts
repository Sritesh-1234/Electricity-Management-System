import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { Tag } from 'primeng/tag';
import { Textarea } from 'primeng/textarea';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import {
  AdminConsumerListItem,
  AdminUpdateConsumerResponse,
} from '../../../../../core/models/admin-consumer.models';
import { AdminConsumerService } from '../../../../../core/services/api/admin-consumer.service';
import { normalizeWhitespace, trimText } from '../../../../../shared/validators/voltix-form.validators';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import { ADMIN_CONSUMER_TYPE_OPTIONS } from './edit-consumer.constants';
import { editConsumerFieldValidators } from './edit-consumer.validators';

@Component({
  selector: 'app-edit-consumer',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputText,
    Textarea,
    Select,
    Button,
    Toast,
    Dialog,
    Tag,
    Skeleton,
    AdminNavbar,
  ],
  templateUrl: './edit-consumer.html',
  styleUrl: './edit-consumer.scss',
  providers: [MessageService],
})
export class EditConsumerPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminConsumerService = inject(AdminConsumerService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly customerTypes = ADMIN_CONSUMER_TYPE_OPTIONS;

  form!: FormGroup;
  isSubmitting = false;

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly consumer = signal<AdminConsumerListItem | null>(null);
  readonly successVisible = signal(false);
  readonly updateResult = signal<AdminUpdateConsumerResponse | null>(null);

  /** Route param — maps to consumerNumber in mock data */
  private consumerId = '';

  ngOnInit(): void {
    this.buildForm();
    this.consumerId = this.route.snapshot.paramMap.get('consumerId') ?? '';
    this.loadConsumer();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      fullName: ['', editConsumerFieldValidators.fullName],
      address: ['', editConsumerFieldValidators.address],
      phoneNumber: ['', editConsumerFieldValidators.phoneNumber],
      customerType: [null, editConsumerFieldValidators.customerType],
    });
  }

  private loadConsumer(): void {
    if (!this.consumerId) {
      this.handleNotFound();
      return;
    }

    this.loading.set(true);
    this.loadError.set(null);
    this.adminConsumerService
      .getConsumerById(this.consumerId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (item) => {
          if (!item) {
            this.handleNotFound();
            return;
          }
          this.consumer.set(item);
          this.form.patchValue({
            fullName: item.customerName,
            address: item.address,
            phoneNumber: item.phone,
            customerType: item.customerType,
          });
        },
        error: (err: { message?: string }) => {
          this.loadError.set(err?.message ?? 'Unable to load consumer.');
          this.handleNotFound();
        },
      });
  }

  private handleNotFound(): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Not Found',
      detail: 'Consumer not found',
      life: 4000,
    });
    void this.router.navigate(['/admin/consumers']);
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
        customerType: 'Please select customer type.',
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

    return 'Invalid form details';
  }

  submit(): void {
    this.normalizeFormValues();

    const current = this.consumer();
    if (!current) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation',
        detail: 'Validation failed',
        life: 4000,
      });
      return;
    }

    this.isSubmitting = true;
    const value = this.form.getRawValue();

    // TODO: API integration — PUT /admin/consumers/:consumerId
    this.adminConsumerService
      .updateConsumer({
        consumerNumber: current.consumerNumber,
        customerId: current.customerId,
        customerName: normalizeWhitespace(value.fullName),
        address: normalizeWhitespace(value.address),
        phone: trimText(value.phoneNumber),
        email: current.email,
        customerType: value.customerType,
      })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (result) => {
          this.updateResult.set(result);
          this.successVisible.set(true);
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Consumer updated successfully',
            life: 5000,
          });
        },
        error: (err: { code?: string; message?: string }) => {
          if (err?.code === 'CONSUMER_NOT_FOUND') {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Consumer not found.',
              life: 5000,
            });
            return;
          }
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.message ?? 'Unable to update consumer.',
            life: 5000,
          });
        },
      });
  }

  goToConsumerList(): void {
    this.successVisible.set(false);
    void this.router.navigate(['/admin/consumers']);
  }

  private normalizeFormValues(): void {
    this.form.patchValue({
      fullName: normalizeWhitespace(this.form.get('fullName')?.value),
      address: normalizeWhitespace(this.form.get('address')?.value),
      phoneNumber: trimText(this.form.get('phoneNumber')?.value),
    });
  }

  viewConsumer(): void {
    this.successVisible.set(false);
    // TODO: navigate to consumer detail page when implemented
    void this.router.navigate(['/admin/consumers']);
  }

  statusSeverity(status: AdminConsumerListItem['status']): 'success' | 'secondary' {
    return status === 'Active' ? 'success' : 'secondary';
  }
}

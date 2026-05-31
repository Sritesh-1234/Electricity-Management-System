import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AutoCompleteCompleteEvent, AutoCompleteSelectEvent } from 'primeng/autocomplete';
import { MessageService } from 'primeng/api';
import { AutoComplete } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Textarea } from 'primeng/textarea';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import {
  AdminCustomerRecord,
  AdminLinkConsumerResponse,
  LinkedConsumerRecord,
} from '../../../../../core/models/admin-consumer.models';
import { AdminConsumerService } from '../../../../../core/services/api/admin-consumer.service';
import { normalizeWhitespace, trimText } from '../../../../../shared/validators/voltix-form.validators';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import { ADMIN_CONSUMER_TYPE_OPTIONS } from './new-consumer.constants';
import { adminConsumerFieldValidators } from './new-consumer.validators';

@Component({
  selector: 'app-new-consumer',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    AutoComplete,
    InputText,
    Textarea,
    Select,
    Button,
    Toast,
    Dialog,
    TableModule,
    Tag,
    AdminNavbar,
  ],
  templateUrl: './new-consumer.html',
  styleUrl: './new-consumer.scss',
  providers: [MessageService],
})
export class NewConsumerPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminConsumerService = inject(AdminConsumerService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly customerTypes = ADMIN_CONSUMER_TYPE_OPTIONS;

  form!: FormGroup;
  isSubmitting = false;

  customerSearchModel: AdminCustomerRecord | null = null;
  customerSuggestions: AdminCustomerRecord[] = [];
  showCustomerNotFound = false;

  readonly selectedCustomer = signal<AdminCustomerRecord | null>(null);
  readonly linkedConsumers = signal<LinkedConsumerRecord[]>([]);
  readonly loadingLinked = signal(false);

  readonly successVisible = signal(false);
  readonly linkResult = signal<AdminLinkConsumerResponse | null>(null);

  ngOnInit(): void {
    this.buildForm();
    this.prefillCustomerFromQuery();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      consumerNumber: ['', adminConsumerFieldValidators.consumerNumber],
      address: ['', adminConsumerFieldValidators.address],
      phoneNumber: ['', adminConsumerFieldValidators.phoneNumber],
      email: ['', adminConsumerFieldValidators.email],
      customerType: [null, adminConsumerFieldValidators.customerType],
    });
  }

  private prefillCustomerFromQuery(): void {
    const customerId = this.route.snapshot.queryParamMap.get('customerId');
    if (!customerId) {
      return;
    }

    // TODO: requires adminAuthGuard — pre-select customer from US011 success flow
    this.adminConsumerService.getCustomerById(customerId).subscribe({
      next: (customer) => {
        if (customer) {
          this.selectCustomer(customer);
        }
      },
    });
  }

  searchCustomers(event: AutoCompleteCompleteEvent): void {
    const query = event.query.trim();
    this.showCustomerNotFound = false;

    if (!query) {
      this.customerSuggestions = [];
      return;
    }

    this.adminConsumerService.searchCustomers(query).subscribe({
      next: (results) => {
        this.customerSuggestions = results;
        const notFound = query.length >= 2 && results.length === 0;
        this.showCustomerNotFound = notFound;
        if (notFound) {
          this.messageService.add({
            severity: 'warn',
            summary: 'Not Found',
            detail: 'Customer not found',
            life: 4000,
          });
        }
      },
    });
  }

  onCustomerSelected(event: AutoCompleteSelectEvent): void {
    const customer = event.value as AdminCustomerRecord;
    this.selectCustomer(customer);
  }

  onCustomerCleared(): void {
    this.selectedCustomer.set(null);
    this.linkedConsumers.set([]);
    this.showCustomerNotFound = false;
    this.form.reset();
  }

  private selectCustomer(customer: AdminCustomerRecord): void {
    this.selectedCustomer.set(customer);
    this.customerSearchModel = customer;
    this.showCustomerNotFound = false;
    this.loadLinkedConsumers(customer);

    this.form.patchValue({
      phoneNumber: customer.phone,
      email: customer.email,
      customerType: customer.customerType,
    });
  }

  private loadLinkedConsumers(customer: AdminCustomerRecord): void {
    this.loadingLinked.set(true);
    this.adminConsumerService
      .getLinkedConsumers(customer.customerId, customer.customerDbId)
      .pipe(finalize(() => this.loadingLinked.set(false)))
      .subscribe({
        next: (consumers) => this.linkedConsumers.set(consumers),
      });
  }

  private refreshSelectedCustomer(customerId: string): void {
    this.adminConsumerService.getCustomerById(customerId).subscribe({
      next: (customer) => {
        if (customer) {
          this.selectedCustomer.set(customer);
          this.customerSearchModel = customer;
        }
      },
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
        consumerNumber: 'Please enter a valid 13-digit consumer number.',
        address: 'Please enter address.',
        phoneNumber: 'Invalid contact number.',
        email: 'Please enter email.',
        customerType: 'Please select customer type.',
      };
      return labels[controlName] ?? 'This field is required.';
    }

    if (controlName === 'consumerNumber' && errors['pattern']) {
      return 'Consumer number must be exactly 13 digits.';
    }
    if (controlName === 'phoneNumber' && errors['pattern']) {
      return 'Phone number must be 10 digits and start with 6, 7, 8, or 9.';
    }
    if (controlName === 'email' && errors['email']) {
      return 'Incorrect email format.';
    }

    return 'Invalid form data';
  }

  submit(): void {
    this.normalizeFormValues();

    const customer = this.selectedCustomer();
    if (!customer) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation',
        detail: 'Please select a customer first',
        life: 4000,
      });
      return;
    }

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

    // TODO: API integration — requires adminAuthGuard and backend POST /admin/consumers
    this.adminConsumerService
      .linkConsumer({
        customerDbId: customer.customerDbId,
        customerId: customer.customerId,
        consumerNumber: '',
        address: normalizeWhitespace(value.address),
        phoneNumber: trimText(value.phoneNumber),
        email: trimText(value.email),
        customerType: value.customerType,
      })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (result) => {
          this.linkResult.set(result);
          this.form.patchValue({ consumerNumber: result.consumerNumber });
          this.successVisible.set(true);
          this.loadLinkedConsumers(customer);
          this.refreshSelectedCustomer(customer.customerId);
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Consumer linked successfully',
            life: 5000,
          });
        },
        error: (err: { code?: string; message?: string }) => {
          const code = err?.code;
          if (code === 'CONSUMER_EXISTS') {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: err.message ?? 'Consumer number already exists',
              life: 5000,
            });
            return;
          }
          if (code === 'CUSTOMER_NOT_FOUND') {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: err.message ?? 'Customer not found',
              life: 5000,
            });
            return;
          }
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.message ?? 'Unable to link consumer. Please try again.',
            life: 5000,
          });
        },
      });
  }

  resetForm(): void {
    const customer = this.selectedCustomer();
    this.form.reset();
    if (customer) {
      this.form.patchValue({
        phoneNumber: customer.phone,
        email: customer.email,
        customerType: customer.customerType,
      });
    }
  }

  addAnotherConsumer(): void {
    this.successVisible.set(false);
    this.linkResult.set(null);
    this.form.patchValue({ address: '', consumerNumber: '' });
    this.form.get('address')?.markAsUntouched();
  }

  private normalizeFormValues(): void {
    this.form.patchValue({
      address: normalizeWhitespace(this.form.get('address')?.value),
      phoneNumber: trimText(this.form.get('phoneNumber')?.value),
      email: trimText(this.form.get('email')?.value),
    });
  }

  viewCustomer(): void {
    this.successVisible.set(false);
    // TODO: navigate to /admin/customers/:id when customer detail page exists
    void this.router.navigate(['/admin/customers']);
  }

}

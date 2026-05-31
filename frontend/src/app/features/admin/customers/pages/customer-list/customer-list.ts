import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { finalize } from 'rxjs/operators';

import { AdminCustomerRecord } from '../../../../../core/models/admin-consumer.models';
import { AdminCustomerService } from '../../../../../core/services/api/admin-customer.service';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import { CUSTOMER_TYPE_FILTER_OPTIONS } from './customer-list.constants';

@Component({
  selector: 'app-customer-list',
  imports: [
    FormsModule,
    RouterLink,
    Button,
    InputText,
    IconField,
    InputIcon,
    Select,
    TableModule,
    Tag,
    Dialog,
    Skeleton,
    AdminNavbar,
  ],
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.scss',
})
export class CustomerListPage implements OnInit {
  private readonly adminCustomerService = inject(AdminCustomerService);

  readonly typeOptions = CUSTOMER_TYPE_FILTER_OPTIONS;

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly allCustomers = signal<AdminCustomerRecord[]>([]);
  readonly detailVisible = signal(false);
  readonly selectedCustomer = signal<AdminCustomerRecord | null>(null);
  readonly searchQuery = signal('');
  readonly typeFilter = signal('All');

  readonly filteredCustomers = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const type = this.typeFilter();

    return this.allCustomers().filter((c) => {
      const matchesType = type === 'All' || c.customerType === type;
      if (!matchesType) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        c.customerId.toLowerCase().includes(q) ||
        c.customerName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
    });
  });

  readonly isEmpty = computed(() => !this.loading() && this.filteredCustomers().length === 0);

  ngOnInit(): void {
    this.loadCustomers();
  }

  private loadCustomers(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.adminCustomerService
      .listCustomers()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (customers) => this.allCustomers.set(customers),
        error: (err: { message?: string }) => {
          this.loadError.set(err?.message ?? 'Unable to load customers.');
          this.allCustomers.set([]);
        },
      });
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.typeFilter.set('All');
  }

  consumerCount(customer: AdminCustomerRecord): number {
    return customer.consumerNumbers.length;
  }

  viewCustomer(customer: AdminCustomerRecord): void {
    this.selectedCustomer.set(customer);
    this.detailVisible.set(true);
  }

  customerElectricalSection(customer: AdminCustomerRecord): string {
    return customer.electricalSection?.trim() || 'N/A';
  }
}

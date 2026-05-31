import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteSelectEvent,
} from 'primeng/autocomplete';
import { MessageService } from 'primeng/api';
import { AutoComplete } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import {
  AdminBillDetail,
  AdminBillHistoryFilters,
  AdminBillHistoryItem,
  AdminBillSearchResult,
} from '../../../../../core/models/admin-bill.models';
import { AdminDocumentService } from '../../../../../core/services/api/admin-document.service';
import { BillService } from '../../../../../core/services/api/bill.service';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import {
  CUSTOM_YEAR_OPTIONS,
  DEFAULT_BILL_HISTORY_FILTERS,
  EXAMPLE_BILL_SEARCH,
  PAYMENT_STATUS_FILTER_OPTIONS,
  PERIOD_RANGE_OPTIONS,
  SORT_BY_OPTIONS,
} from './bill-management.constants';

@Component({
  selector: 'app-bill-management',
  imports: [
    FormsModule,
    RouterLink,
    CurrencyPipe,
    AutoComplete,
    Select,
    Button,
    TableModule,
    Tag,
    Dialog,
    Skeleton,
    Toast,
    AdminNavbar,
  ],
  templateUrl: './bill-management.html',
  styleUrl: './bill-management.scss',
  providers: [MessageService],
})
export class BillManagementPage {
  private readonly billService = inject(BillService);
  private readonly adminDocumentService = inject(AdminDocumentService);
  private readonly messageService = inject(MessageService);

  readonly downloadingBillId = signal<string | null>(null);

  readonly periodOptions = PERIOD_RANGE_OPTIONS;
  readonly paymentOptions = PAYMENT_STATUS_FILTER_OPTIONS;
  readonly sortByOptions = SORT_BY_OPTIONS;
  readonly customYearOptions = CUSTOM_YEAR_OPTIONS;
  readonly exampleSearch = EXAMPLE_BILL_SEARCH;

  readonly loading = signal(false);
  readonly searchNotFound = signal(false);
  readonly selectedCustomer = signal<AdminBillSearchResult | null>(null);
  readonly allBills = signal<AdminBillHistoryItem[]>([]);
  readonly detailVisible = signal(false);
  readonly selectedBill = signal<AdminBillDetail | null>(null);
  readonly exporting = signal<'pdf' | 'csv' | null>(null);

  readonly filters = signal<AdminBillHistoryFilters>({ ...DEFAULT_BILL_HISTORY_FILTERS });

  searchModel: AdminBillSearchResult | null = null;
  searchSuggestions: AdminBillSearchResult[] = [];

  readonly filteredBills = computed(() =>
    this.billService.filterBillHistoryLocal(this.allBills(), this.filters()),
  );

  /** Derived from visible table rows — unpaid bills only */
  readonly billSummary = computed(() => {
    const unpaid = this.filteredBills().filter((b) => b.paymentStatus === 'Unpaid');
    return {
      activeBills: unpaid.length,
      totalPendingAmount: unpaid.reduce((sum, b) => sum + b.billAmount + b.lateFee, 0),
    };
  });

  readonly hasSearched = computed(() => this.selectedCustomer() !== null);

  readonly isEmpty = computed(
    () => this.hasSearched() && !this.loading() && this.filteredBills().length === 0,
  );

  readonly showCustomYear = computed(() => this.filters().periodRange === 'customYear');

  searchInput = '';

  onSearchInputChange(value: AdminBillSearchResult | string | null): void {
    if (typeof value === 'string') {
      this.searchInput = value;
    }
  }

  searchCustomers(event: AutoCompleteCompleteEvent): void {
    const query = event.query.trim();
    this.searchNotFound.set(false);

    if (!query) {
      this.searchSuggestions = [];
      return;
    }

    this.billService.searchCustomerBills(query).subscribe({
      next: (results) => {
        this.searchSuggestions = results;
        if (query.length >= 3 && results.length === 0) {
          this.searchNotFound.set(true);
        }
      },
    });
  }

  onSearchSelected(event: AutoCompleteSelectEvent): void {
    const result = event.value as AdminBillSearchResult;
    this.loadCustomerBills(result, true);
  }

  onSearchCleared(): void {
    this.searchNotFound.set(false);
    this.selectedCustomer.set(null);
    this.allBills.set([]);
    this.searchInput = '';
  }

  runSearch(): void {
    if (this.searchModel && typeof this.searchModel === 'object') {
      this.loadCustomerBills(this.searchModel, true);
      return;
    }

    const query = this.searchInput.trim();
    if (!query) {
      return;
    }

    this.billService.searchCustomerBills(query).subscribe({
      next: (results) => {
        if (results.length === 0) {
          this.searchNotFound.set(true);
          this.messageService.add({
            severity: 'error',
            summary: 'Not Found',
            detail: 'Customer or Consumer Number not found.',
            life: 4000,
          });
          return;
        }

        const isConsumerQuery = /^(\d{13}|CN\d{11})$/i.test(query);
        if (isConsumerQuery && results[0]) {
          this.searchModel = results[0];
          this.loadCustomerBills(results[0], true);
        } else {
          this.searchModel = results[0]!;
          this.loadCustomerBills(results[0]!, false);
        }
      },
    });
  }

  private loadCustomerBills(search: AdminBillSearchResult, byConsumer: boolean): void {
    this.loading.set(true);
    this.searchNotFound.set(false);
    this.searchModel = search;

    this.billService
      .getBillHistory(
        byConsumer
          ? { consumerNumber: search.consumerNumber }
          : { customerId: search.customerId, customerDbId: search.customerDbId },
      )
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (bills) => {
          this.allBills.set(bills);
          this.selectedCustomer.set(search);
        },
        error: (err: { message?: string }) => {
          this.allBills.set([]);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.message ?? 'Unable to load bill history.',
            life: 4000,
          });
        },
      });
  }

  updateFilter<K extends keyof AdminBillHistoryFilters>(
    key: K,
    value: AdminBillHistoryFilters[K],
  ): void {
    this.filters.update((f) => ({ ...f, [key]: value }));
  }

  resetFilters(): void {
    this.filters.set({ ...DEFAULT_BILL_HISTORY_FILTERS });
    this.messageService.add({
      severity: 'info',
      summary: 'Filters',
      detail: 'Filters cleared',
      life: 2500,
    });
  }

  viewDetails(bill: AdminBillHistoryItem): void {
    this.billService.getBillDetails(bill.billId).subscribe({
      next: (detail) => {
        if (detail) {
          this.selectedBill.set(detail);
          this.detailVisible.set(true);
        }
      },
      error: (err: { message?: string }) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err?.message ?? 'Unable to load bill details.',
          life: 4000,
        });
      },
    });
  }

  downloadBillPdf(bill: AdminBillHistoryItem): void {
    const customer = this.selectedCustomer();
    if (!customer) {
      return;
    }

    this.downloadingBillId.set(bill.billId);
    this.billService
      .getBillDetails(bill.billId)
      .pipe(finalize(() => this.downloadingBillId.set(null)))
      .subscribe({
        next: (detail) => {
          if (!detail) {
            this.messageService.add({
              severity: 'error',
              summary: 'Download Failed',
              detail: 'Bill details not available.',
              life: 4000,
            });
            return;
          }
          this.adminDocumentService.downloadBillPdf(detail, customer.customerName).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Download Ready',
                detail: 'Bill document downloaded. Open the HTML file and use Print → Save as PDF.',
                life: 5000,
              });
            },
          });
        },
      });
  }

  exportHistory(format: 'pdf' | 'csv'): void {
    const bills = this.filteredBills();
    if (bills.length === 0) {
      return;
    }

    const customer = this.selectedCustomer();
    if (!customer) {
      return;
    }

    this.exporting.set(format);
    this.billService
      .exportBillHistory(
        {
          format,
          billIds: bills.map((b) => b.billId),
        },
        {
          customerDbId: customer.customerDbId,
          consumerNumber: customer.consumerNumber,
          filters: this.filters(),
        },
      )
      .pipe(finalize(() => this.exporting.set(null)))
      .subscribe({
        next: ({ fileName, recordCount }) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Export Complete',
            detail: `Bill history exported — ${recordCount} records (${fileName})`,
            life: 4500,
          });
        },
        error: (err: { message?: string }) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Export Failed',
            detail: err?.message ?? 'Unable to export bill history.',
            life: 4000,
          });
        },
      });
  }

  paymentSeverity(status: AdminBillHistoryItem['paymentStatus']): 'success' | 'warn' {
    return status === 'Paid' ? 'success' : 'warn';
  }
}

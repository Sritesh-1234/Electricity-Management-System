import { Injectable, computed, inject, signal } from '@angular/core';

import {
  BillRecord,
  BillSummaryStats,
  PaymentSummary,
} from '../../../../core/models/bill.models';
import { ElectricityService } from '../../../../core/services/api/electricity.service';

export type PaymentStatusFilter = 'all' | 'paid' | 'unpaid';
export type ConnectionTypeFilter = 'all' | 'Domestic' | 'Commercial';

/**
 * Bills page state — filters, selection, totals.
 * Keeps components thin; easy to swap mock for API later.
 */
@Injectable()
export class BillsViewService {
  private readonly electricityService = inject(ElectricityService);

  readonly loading = signal(true);
  readonly allBills = signal<BillRecord[]>([]);
  readonly selectedBills = signal<BillRecord[]>([]);

  readonly searchQuery = signal('');
  readonly paymentStatusFilter = signal<PaymentStatusFilter>('all');
  readonly connectionTypeFilter = signal<ConnectionTypeFilter>('all');

  /** Bills after search + dropdown filters */
  readonly filteredBills = computed(() => {
    let list = this.allBills();
    const search = this.searchQuery().trim().toLowerCase();
    const payment = this.paymentStatusFilter();
    const connection = this.connectionTypeFilter();

    if (search) {
      list = list.filter((b) => b.billNumber.toLowerCase().includes(search));
    }
    if (payment !== 'all') {
      list = list.filter((b) => b.paymentStatus === payment);
    }
    if (connection !== 'all') {
      list = list.filter((b) => b.connectionType === connection);
    }
    return list;
  });

  readonly summaryStats = computed<BillSummaryStats>(() => {
    const bills = this.filteredBills();
    const unpaid = bills.filter((b) => b.paymentStatus === 'unpaid');
    return {
      totalBills: bills.length,
      unpaidBills: unpaid.length,
      paidBills: bills.filter((b) => b.paymentStatus === 'paid').length,
      totalDueAmount: unpaid.reduce((sum, b) => sum + b.dueAmount, 0),
    };
  });

  /** Total from selected rows' payable amounts */
  readonly paymentSummary = computed<PaymentSummary>(() => {
    const selected = this.selectedBills();
    return {
      selectedCount: selected.length,
      totalPayable: selected.reduce((sum, b) => sum + (b.payableAmount || 0), 0),
      pendingBills: selected.filter((b) => b.paymentStatus === 'unpaid').length,
    };
  });

  readonly hasBills = computed(() => this.allBills().length > 0);
  readonly isEmpty = computed(() => !this.loading() && this.filteredBills().length === 0);

  /** Load bills — uses centralized ElectricityService */
  loadBills(): void {
    this.loading.set(true);
    this.electricityService.getBillRecords().subscribe({
      next: (bills) => {
        this.allBills.set(bills);
        this.syncSelection();
        this.loading.set(false);
      },
      error: () => {
        this.allBills.set([]);
        this.loading.set(false);
      },
    });
  }

  setSearch(value: string): void {
    this.searchQuery.set(value);
    this.syncSelection();
  }

  setPaymentFilter(value: PaymentStatusFilter): void {
    this.paymentStatusFilter.set(value);
    this.syncSelection();
  }

  setConnectionFilter(value: ConnectionTypeFilter): void {
    this.connectionTypeFilter.set(value);
    this.syncSelection();
  }

  setSelectedBills(bills: BillRecord[]): void {
    this.selectedBills.set(bills.filter((b) => b.paymentStatus === 'unpaid'));
  }

  isBillSelectable(bill: BillRecord): boolean {
    return bill.paymentStatus === 'unpaid';
  }

  /** Update payable amount when user edits a cell */
  updatePayableAmount(billNumber: string, amount: number): void {
    const safeAmount = Math.max(0, amount);
    this.allBills.update((bills) =>
      bills.map((b) =>
        b.billNumber === billNumber ? { ...b, payableAmount: safeAmount } : b,
      ),
    );
    this.selectedBills.update((selected) =>
      selected.map((b) =>
        b.billNumber === billNumber ? { ...b, payableAmount: safeAmount } : b,
      ),
    );
  }

  /** Keep only selections that are still visible after filter */
  private syncSelection(): void {
    const visible = new Set(this.filteredBills().map((b) => b.billNumber));
    this.selectedBills.update((sel) =>
      sel.filter((b) => visible.has(b.billNumber) && b.paymentStatus === 'unpaid'),
    );
  }
}

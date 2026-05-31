import { Injectable, computed, inject, signal } from '@angular/core';

import {
  BillSummaryStats,
  CheckoutTotals,
  mapBillRecordToSummaryItem,
  mapSummaryItemToBillRecord,
  PaymentMethodType,
  SelectedBillItem,
} from '../../../../core/models/bill-summary.models';
import { BillCheckoutService } from '../../../../core/services/bill-checkout.service';

/** Flat service charge — aligned with checkout convenience fee */
const SERVICE_CHARGE_FLAT = 49.0;

/**
 * US004 bill summary state — selection, totals, payment method.
 */
@Injectable()
export class BillSummaryViewService {
  private readonly checkout = inject(BillCheckoutService);

  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly selectedBills = signal<SelectedBillItem[]>([]);
  readonly paymentMethod = signal<PaymentMethodType>('debit');

  readonly isEmpty = computed(() => !this.loading() && !this.loadError() && this.selectedBills().length === 0);

  readonly summaryStats = computed<BillSummaryStats>(() => {
    const bills = this.selectedBills();
    const dueDates = bills.map((b) => parseDueDate(b.dueDate));
    const earliest = dueDates.length ? formatDueDate(Math.min(...dueDates)) : '—';

    return {
      selectedBills: bills.length,
      totalAmount: bills.reduce((sum, b) => sum + b.billAmount, 0),
      earliestDueDate: earliest,
      pendingPayments: bills.length,
    };
  });

  readonly checkoutTotals = computed<CheckoutTotals>(() => {
    const bills = this.selectedBills();
    const totalBillAmount = bills.reduce((sum, b) => sum + b.billAmount, 0);
    const serviceCharges = bills.length > 0 ? SERVICE_CHARGE_FLAT : 0;

    return {
      selectedCount: bills.length,
      totalBillAmount,
      serviceCharges,
      finalPayable: totalBillAmount + serviceCharges,
    };
  });

  /** Load bills from checkout session (US003 → US004) */
  loadSelectedBills(): void {
    this.loading.set(true);
    this.loadError.set(false);

    const fromCheckout = this.checkout.getCheckoutBills();

    if (fromCheckout.length > 0) {
      this.selectedBills.set(fromCheckout.map(mapBillRecordToSummaryItem));
      this.loading.set(false);
      return;
    }

    this.selectedBills.set([]);
    this.loadError.set(false);
    this.loading.set(false);
  }

  retryLoad(): void {
    this.loadSelectedBills();
  }

  setPaymentMethod(method: PaymentMethodType): void {
    this.paymentMethod.set(method);
  }

  removeBill(billNumber: string): void {
    this.selectedBills.update((bills) => bills.filter((b) => b.billNumber !== billNumber));
    this.syncCheckout();
  }

  private syncCheckout(): void {
    const records = this.selectedBills().map(mapSummaryItemToBillRecord);
    this.checkout.setCheckoutBills(records);
  }
}

function parseDueDate(dateStr: string): number {
  const parsed = Date.parse(dateStr.replace(/(\d+) (\w+) (\d+)/, '$2 $1, $3'));
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

function formatDueDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

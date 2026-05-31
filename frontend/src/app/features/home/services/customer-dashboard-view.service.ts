import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { STORAGE_KEYS } from '../../../core/constants/storage.constants';
import { BackendLatestBillSummary } from '../../../core/models/customer-api.models';
import {
  CurrentBill,
  CustomerProfile,
  QuickActionItem,
} from '../../../core/models/customer-dashboard.models';
import { QUICK_ACTIONS } from '../../../core/data/mock-customer.data';
import { CustomerDashboardService } from '../../../core/services/api/customer-dashboard.service';
import {
  DashboardStatusChip,
  mapLatestBillSummaryToCheckoutRecord,
} from '../../../core/services/api/customer-dashboard.mapper';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { BillCheckoutService } from '../../../core/services/bill-checkout.service';

/**
 * US002 — Customer dashboard page state.
 */
@Injectable()
export class CustomerDashboardViewService {
  private readonly dashboardService = inject(CustomerDashboardService);
  private readonly router = inject(Router);
  private readonly authSession = inject(AuthSessionService);
  private readonly checkout = inject(BillCheckoutService);

  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly customer = signal<CustomerProfile>({
    name: '—',
    customerId: '—',
    billingAddress: '—',
    email: '—',
  });
  readonly currentBill = signal<CurrentBill | null>(null);
  readonly latestBillSummary = signal<BackendLatestBillSummary | null>(null);
  readonly statusChips = signal<DashboardStatusChip[]>([]);
  readonly quickActions = signal<QuickActionItem[]>(QUICK_ACTIONS);

  loadDashboard(): void {
    if (!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)) {
      void this.router.navigate(['/login']);
      return;
    }

    this.loading.set(true);
    this.loadError.set(false);

    this.dashboardService.getDashboard().subscribe({
      next: (data) => {
        this.customer.set(data.customer);
        this.currentBill.set(data.currentBill);
        this.latestBillSummary.set(data.latestBillSummary);
        this.statusChips.set(data.statusChips);
        this.authSession.setDisplayName(data.customer.name);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }

  /** Pay current bill from dashboard — sets checkout then opens bill summary. */
  payCurrentBill(): void {
    const summary = this.latestBillSummary();
    if (summary?.payNowVisible) {
      this.checkout.setCheckoutBills([mapLatestBillSummaryToCheckoutRecord(summary)]);
      void this.router.navigate(['/customer/bill-summary']);
      return;
    }

    void this.router.navigate(['/customer/bills']);
  }
}

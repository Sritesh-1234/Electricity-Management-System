import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from 'primeng/button';

import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { PaymentMethodSection } from '../../components/payment-method-section/payment-method-section';
import { SelectedBillsTable } from '../../components/selected-bills-table/selected-bills-table';
import { SummaryHeader } from '../../components/summary-header/summary-header';
import { SummarySidebar } from '../../components/summary-sidebar/summary-sidebar';
import { SummaryStats } from '../../components/summary-stats/summary-stats';
import { BillCheckoutService } from '../../../../../core/services/bill-checkout.service';
import { BillSummaryViewService } from '../../services/bill-summary-view.service';

/** US004 — Multi-bill payment summary / checkout */
@Component({
  selector: 'app-bill-summary',
  imports: [
    HomeNavbar,
    SummaryHeader,
    SummaryStats,
    SelectedBillsTable,
    PaymentMethodSection,
    SummarySidebar,
    Button,
  ],
  templateUrl: './bill-summary.html',
  providers: [BillSummaryViewService],
})
export class BillSummaryPage implements OnInit {
  private readonly summaryView = inject(BillSummaryViewService);
  private readonly checkout = inject(BillCheckoutService);
  private readonly router = inject(Router);

  readonly loading = this.summaryView.loading;
  readonly loadError = this.summaryView.loadError;
  readonly isEmpty = this.summaryView.isEmpty;

  ngOnInit(): void {
    this.summaryView.loadSelectedBills();
  }

  retryLoad(): void {
    this.summaryView.retryLoad();
  }

  goToBills(): void {
    this.router.navigate(['/customer/bills']);
  }

  proceedToPayment(): void {
    if (this.summaryView.checkoutTotals().selectedCount === 0) {
      return;
    }
    this.checkout.setPaymentMethod(this.summaryView.paymentMethod());
    this.router.navigate(['/customer/pay-bill']);
  }
}

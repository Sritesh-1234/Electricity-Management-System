import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { BillsFilters } from '../../components/bills-filters/bills-filters';
import { BillsHeader } from '../../components/bills-header/bills-header';
import { BillsStats } from '../../components/bills-stats/bills-stats';
import { BillsTable } from '../../components/bills-table/bills-table';
import { PaymentSummary } from '../../components/payment-summary/payment-summary';
import { BillCheckoutService } from '../../../../../core/services/bill-checkout.service';
import { BillsViewService } from '../../services/bills-view.service';

/** US003 — Customer bills page */
@Component({
  selector: 'app-bills',
  imports: [
    HomeNavbar,
    BillsHeader,
    BillsStats,
    BillsFilters,
    BillsTable,
    PaymentSummary,
  ],
  templateUrl: './bills.html',
  providers: [BillsViewService],
})
export class BillsPage implements OnInit {
  private readonly billsView = inject(BillsViewService);
  private readonly checkout = inject(BillCheckoutService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.billsView.loadBills();
  }

  onPaySelected(): void {
    this.goToPayment();
  }

  goToPayment(): void {
    if (this.billsView.paymentSummary().selectedCount === 0) {
      return;
    }
    // Pass selected bills to US004 bill-summary via checkout service
    this.checkout.setCheckoutBills(this.billsView.selectedBills());
    this.router.navigate(['/customer/bill-summary']);
  }
}

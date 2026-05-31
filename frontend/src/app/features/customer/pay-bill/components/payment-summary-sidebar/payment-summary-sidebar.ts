import { Component, inject } from '@angular/core';

import { PayBillViewService } from '../../services/pay-bill-view.service';

@Component({
  selector: 'app-payment-summary-sidebar',
  imports: [],
  templateUrl: './payment-summary-sidebar.html',
  styles: ``,
})
export class PaymentSummarySidebar {
  private readonly payBillView = inject(PayBillViewService);

  get summary() {
    return this.payBillView.getSummary();
  }

  formatInr(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      currencyDisplay: 'symbol',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  }
}

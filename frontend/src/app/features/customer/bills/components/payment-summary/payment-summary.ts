import { DecimalPipe } from '@angular/common';
import { Component, inject, output } from '@angular/core';
import { Button } from 'primeng/button';
import { Divider } from 'primeng/divider';

import { BillsViewService } from '../../services/bills-view.service';

@Component({
  selector: 'app-payment-summary',
  imports: [Button, Divider, DecimalPipe],
  templateUrl: './payment-summary.html',
  styles: ``,
})
export class PaymentSummary {
  private readonly billsView = inject(BillsViewService);

  readonly proceedPay = output<void>();
  readonly summary = this.billsView.paymentSummary;

  onProceed(): void {
    this.proceedPay.emit();
  }
}

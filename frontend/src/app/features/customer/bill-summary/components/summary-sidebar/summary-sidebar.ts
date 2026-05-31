import { DecimalPipe } from '@angular/common';
import { Component, inject, output } from '@angular/core';
import { Button } from 'primeng/button';
import { Divider } from 'primeng/divider';

import { BillSummaryViewService } from '../../services/bill-summary-view.service';

@Component({
  selector: 'app-summary-sidebar',
  imports: [Button, Divider, DecimalPipe],
  templateUrl: './summary-sidebar.html',
  styles: ``,
})
export class SummarySidebar {
  private readonly summaryView = inject(BillSummaryViewService);

  readonly proceedPayment = output<void>();
  readonly backToBills = output<void>();

  readonly totals = this.summaryView.checkoutTotals;
  readonly paymentMethod = this.summaryView.paymentMethod;

  get paymentLabel(): string {
    const labels: Record<string, string> = {
      upi: 'UPI',
      credit: 'Credit Card',
      debit: 'Debit Card',
      netbanking: 'Net Banking',
    };
    return labels[this.paymentMethod()] ?? 'UPI';
  }

  onProceed(): void {
    this.proceedPayment.emit();
  }

  onBack(): void {
    this.backToBills.emit();
  }
}

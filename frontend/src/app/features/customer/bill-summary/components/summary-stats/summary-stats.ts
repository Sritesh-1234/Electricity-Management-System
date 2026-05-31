import { Component, inject } from '@angular/core';

import { BillSummaryViewService } from '../../services/bill-summary-view.service';

@Component({
  selector: 'app-summary-stats',
  imports: [],
  templateUrl: './summary-stats.html',
  styles: ``,
})
export class SummaryStats {
  private readonly summaryView = inject(BillSummaryViewService);

  readonly stats = this.summaryView.summaryStats;

  readonly cards = [
    { key: 'count', label: 'Selected Bills', icon: 'pi pi-check-square', theme: 'action-icon-violet' },
    { key: 'total', label: 'Total Amount', icon: 'pi pi-wallet', theme: 'action-icon-blue' },
    { key: 'due', label: 'Earliest Due Date', icon: 'pi pi-calendar', theme: 'action-icon-amber' },
    { key: 'pending', label: 'Pending Payments', icon: 'pi pi-clock', theme: 'action-icon-rose' },
  ] as const;

  getDisplay(key: (typeof this.cards)[number]['key']): string {
    const s = this.stats();
    switch (key) {
      case 'count':
        return String(s.selectedBills);
      case 'total':
        return `₹${s.totalAmount.toFixed(2)}`;
      case 'due':
        return s.earliestDueDate;
      case 'pending':
        return String(s.pendingPayments);
    }
  }

  isAmount(key: string): boolean {
    return key === 'total';
  }
}

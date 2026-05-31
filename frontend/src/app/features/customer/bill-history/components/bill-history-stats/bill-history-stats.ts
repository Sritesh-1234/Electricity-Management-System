import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';

import { BillHistoryViewService } from '../../services/bill-history-view.service';

@Component({
  selector: 'app-bill-history-stats',
  imports: [DecimalPipe],
  templateUrl: './bill-history-stats.html',
  styles: ``,
})
export class BillHistoryStats {
  private readonly historyView = inject(BillHistoryViewService);

  readonly stats = this.historyView.summaryStats;
  readonly loading = this.historyView.loading;

  readonly statCards = [
    { key: 'total', label: 'Total Bills', icon: 'pi pi-file', theme: 'action-icon-violet' },
    { key: 'paid', label: 'Paid Bills', icon: 'pi pi-check-circle', theme: 'action-icon-emerald' },
    { key: 'pending', label: 'Pending Bills', icon: 'pi pi-clock', theme: 'action-icon-amber' },
    { key: 'amount', label: 'Total Paid Amount', icon: 'pi pi-wallet', theme: 'action-icon-blue' },
  ] as const;

  getValue(key: (typeof this.statCards)[number]['key']): number {
    const s = this.stats();
    switch (key) {
      case 'total':
        return s.totalBills;
      case 'paid':
        return s.paidBills;
      case 'pending':
        return s.pendingBills;
      case 'amount':
        return s.totalPaidAmount;
    }
  }

  isCurrency(key: string): boolean {
    return key === 'amount';
  }
}

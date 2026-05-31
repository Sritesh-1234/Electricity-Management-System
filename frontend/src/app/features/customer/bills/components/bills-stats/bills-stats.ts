import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';

import { BillsViewService } from '../../services/bills-view.service';

@Component({
  selector: 'app-bills-stats',
  imports: [DecimalPipe],
  templateUrl: './bills-stats.html',
  styles: ``,
})
export class BillsStats {
  private readonly billsView = inject(BillsViewService);

  readonly stats = this.billsView.summaryStats;
  readonly loading = this.billsView.loading;

  readonly statCards = [
    { key: 'total', label: 'Total Bills', icon: 'pi pi-file', theme: 'action-icon-violet' },
    { key: 'unpaid', label: 'Unpaid Bills', icon: 'pi pi-exclamation-circle', theme: 'action-icon-amber' },
    { key: 'paid', label: 'Paid Bills', icon: 'pi pi-check-circle', theme: 'action-icon-emerald' },
    { key: 'due', label: 'Total Due Amount', icon: 'pi pi-wallet', theme: 'action-icon-blue' },
  ] as const;

  getValue(key: (typeof this.statCards)[number]['key']): string | number {
    const s = this.stats();
    switch (key) {
      case 'total':
        return s.totalBills;
      case 'unpaid':
        return s.unpaidBills;
      case 'paid':
        return s.paidBills;
      case 'due':
        return s.totalDueAmount;
    }
  }

  isCurrency(key: string): boolean {
    return key === 'due';
  }
}

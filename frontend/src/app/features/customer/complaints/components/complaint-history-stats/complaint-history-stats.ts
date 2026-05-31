import { Component, inject } from '@angular/core';

import { ComplaintHistoryViewService } from '../../services/complaint-history-view.service';

@Component({
  selector: 'app-complaint-history-stats',
  imports: [],
  templateUrl: './complaint-history-stats.html',
  styles: ``,
})
export class ComplaintHistoryStats {
  private readonly historyView = inject(ComplaintHistoryViewService);

  readonly stats = this.historyView.summaryStats;
  readonly loading = this.historyView.loading;

  readonly statCards = [
    { key: 'total', label: 'Total Complaints', icon: 'pi pi-comments', theme: 'action-icon-violet' },
    { key: 'open', label: 'Open Complaints', icon: 'pi pi-clock', theme: 'action-icon-amber' },
    { key: 'resolved', label: 'Resolved Complaints', icon: 'pi pi-check-circle', theme: 'action-icon-emerald' },
    { key: 'closed', label: 'Closed Complaints', icon: 'pi pi-lock', theme: 'action-icon-blue' },
  ] as const;

  getValue(key: (typeof this.statCards)[number]['key']): number {
    const s = this.stats();
    switch (key) {
      case 'total':
        return s.totalComplaints;
      case 'open':
        return s.openComplaints;
      case 'resolved':
        return s.resolvedComplaints;
      case 'closed':
        return s.closedComplaints;
    }
  }
}

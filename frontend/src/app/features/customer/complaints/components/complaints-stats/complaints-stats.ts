import { Component, inject } from '@angular/core';

import { ComplaintsViewService } from '../../services/complaints-view.service';

@Component({
  selector: 'app-complaints-stats',
  imports: [],
  templateUrl: './complaints-stats.html',
  styles: ``,
})
export class ComplaintsStats {
  private readonly complaintsView = inject(ComplaintsViewService);

  readonly stats = this.complaintsView.summaryStats;
  readonly loading = this.complaintsView.loading;

  readonly statCards = [
    { key: 'total', label: 'Total Complaints', icon: 'pi pi-comments', theme: 'action-icon-violet' },
    { key: 'open', label: 'Open Complaints', icon: 'pi pi-clock', theme: 'action-icon-amber' },
    { key: 'resolved', label: 'Resolved Complaints', icon: 'pi pi-check-circle', theme: 'action-icon-emerald' },
    { key: 'avg', label: 'Avg Resolution Time', icon: 'pi pi-chart-line', theme: 'action-icon-blue' },
  ] as const;

  getValue(key: (typeof this.statCards)[number]['key']): string | number {
    const s = this.stats();
    switch (key) {
      case 'total':
        return s.totalComplaints;
      case 'open':
        return s.openComplaints;
      case 'resolved':
        return s.resolvedComplaints;
      case 'avg':
        return s.avgResolutionTime;
    }
  }

  isText(key: string): boolean {
    return key === 'avg';
  }
}

import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';

import { ComplaintHistoryRecord } from '../../../../../core/models/complaint.models';
import { ComplaintHistoryViewService } from '../../services/complaint-history-view.service';

@Component({
  selector: 'app-complaint-history-table',
  imports: [TableModule, Tag, Button, Dialog],
  templateUrl: './complaint-history-table.html',
  styles: `
    :host ::ng-deep .complaint-history-table .p-datatable-thead > tr > th {
      background: var(--color-surface-elevated);
      font-family: var(--font-heading);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-muted);
      border-color: var(--color-border);
      padding: 0.85rem 0.75rem;
    }
    :host ::ng-deep .complaint-history-table .p-datatable-tbody > tr > td {
      border-color: var(--color-border);
      padding: 0.75rem;
      font-size: 0.8125rem;
    }
    :host ::ng-deep .complaint-history-table .p-datatable-tbody > tr:nth-child(even) {
      background: color-mix(in srgb, var(--purple-50) 50%, transparent);
    }
    :host ::ng-deep .complaint-history-table .p-datatable-tbody > tr:hover {
      background: var(--color-surface-elevated) !important;
    }
  `,
})
export class ComplaintHistoryTable {
  readonly historyView = inject(ComplaintHistoryViewService);
  private readonly router = inject(Router);

  readonly records = this.historyView.filteredRecords;
  readonly loading = this.historyView.loading;
  readonly detailVisible = this.historyView.detailVisible;
  readonly selected = this.historyView.selectedRecord;

  statusSeverity(status: string): 'warn' | 'info' | 'success' | 'secondary' {
    switch (status) {
      case 'Pending':
        return 'warn';
      case 'In Progress':
        return 'info';
      case 'Resolved':
        return 'success';
      default:
        return 'secondary';
    }
  }

  preview(text: string): string {
    return text.length > 48 ? text.slice(0, 48) + '…' : text;
  }

  viewDetails(record: ComplaintHistoryRecord): void {
    this.historyView.openDetail(record);
  }

  trackStatus(record: ComplaintHistoryRecord): void {
    this.router.navigate(['/customer/complaints/status', record.complaintId]);
  }

  closeDetail(): void {
    this.historyView.closeDetail();
  }
}

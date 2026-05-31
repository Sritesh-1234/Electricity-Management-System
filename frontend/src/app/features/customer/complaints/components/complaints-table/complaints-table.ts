import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';

import { ComplaintRecord } from '../../../../../core/models/complaint.models';
import { ComplaintsViewService } from '../../services/complaints-view.service';

@Component({
  selector: 'app-complaints-table',
  imports: [TableModule, Tag, Button],
  templateUrl: './complaints-table.html',
  styles: `
    :host ::ng-deep .complaints-table .p-datatable-thead > tr > th {
      background: var(--color-surface-elevated);
      font-family: var(--font-heading);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-muted);
      border-color: var(--color-border);
      padding: 0.85rem 0.75rem;
    }
    :host ::ng-deep .complaints-table .p-datatable-tbody > tr > td {
      border-color: var(--color-border);
      padding: 0.75rem;
      font-size: 0.8125rem;
    }
    :host ::ng-deep .complaints-table .p-datatable-tbody > tr:nth-child(even) {
      background: color-mix(in srgb, var(--purple-50) 50%, transparent);
    }
    :host ::ng-deep .complaints-table .p-datatable-tbody > tr:hover {
      background: var(--color-surface-elevated) !important;
    }
    :host ::ng-deep .complaints-table .p-paginator {
      overflow: visible;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
    }
    :host ::ng-deep .complaints-table .p-paginator .p-select {
      min-width: 4.5rem;
    }
    :host ::ng-deep .complaints-table .p-paginator .p-select-overlay {
      z-index: 1000;
    }
  `,
})
export class ComplaintsTable {
  private readonly complaintsView = inject(ComplaintsViewService);
  private readonly router = inject(Router);

  readonly complaints = this.complaintsView.complaints;
  readonly loading = this.complaintsView.loading;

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

  trackComplaint(complaint: ComplaintRecord): void {
    this.router.navigate(['/customer/complaints/status', complaint.complaintId]);
  }
}

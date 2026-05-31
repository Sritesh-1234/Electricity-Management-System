import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';

import { BillSummaryViewService } from '../../services/bill-summary-view.service';

@Component({
  selector: 'app-selected-bills-table',
  imports: [TableModule, Tag, Button, DecimalPipe],
  templateUrl: './selected-bills-table.html',
  styles: `
    :host ::ng-deep .summary-table .p-datatable-thead > tr > th {
      background: var(--color-surface-elevated);
      font-family: var(--font-heading);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-muted);
      border-color: var(--color-border);
      padding: 0.85rem 0.75rem;
      position: sticky;
      top: 0;
      z-index: 1;
    }
    :host ::ng-deep .summary-table .p-datatable-tbody > tr > td {
      border-color: var(--color-border);
      padding: 0.85rem 0.75rem;
      font-size: 0.875rem;
    }
    :host ::ng-deep .summary-table .p-datatable-tbody > tr:nth-child(even) {
      background: color-mix(in srgb, var(--purple-50) 45%, transparent);
    }
    :host ::ng-deep .summary-table .p-datatable-tbody > tr:hover {
      background: var(--color-surface-elevated) !important;
    }
  `,
})
export class SelectedBillsTable {
  private readonly summaryView = inject(BillSummaryViewService);

  readonly bills = this.summaryView.selectedBills;

  removeBill(billNumber: string): void {
    this.summaryView.removeBill(billNumber);
  }
}

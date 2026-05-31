import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TableModule } from 'primeng/table';

import { InvoiceViewService } from '../../services/invoice-view.service';

@Component({
  selector: 'app-invoice-bills-table',
  imports: [TableModule, DecimalPipe],
  templateUrl: './invoice-bills-table.html',
  styles: `
    :host ::ng-deep .invoice-bills-table .p-datatable-thead > tr > th {
      background: var(--color-surface-elevated);
      font-family: var(--font-heading);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-muted);
      border-color: var(--color-border);
    }
    :host ::ng-deep .invoice-bills-table .p-datatable-tbody > tr:nth-child(even) {
      background: color-mix(in srgb, var(--purple-50) 40%, transparent);
    }
  `,
})
export class InvoiceBillsTable {
  readonly invoice = inject(InvoiceViewService).invoice;
}

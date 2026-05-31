import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BillRecord } from '../../../../../core/models/bill.models';
import { InputNumber } from 'primeng/inputnumber';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';

import { BillsViewService } from '../../services/bills-view.service';

@Component({
  selector: 'app-bills-table',
  imports: [TableModule, Tag, InputNumber, FormsModule, DecimalPipe],
  templateUrl: './bills-table.html',
  styles: `
    :host ::ng-deep .bills-table .p-datatable-thead > tr > th {
      background: var(--color-surface-elevated);
      font-family: var(--font-heading);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-muted);
      border-color: var(--color-border);
      padding: 0.85rem 0.75rem;
    }
    :host ::ng-deep .bills-table .p-datatable-tbody > tr > td {
      border-color: var(--color-border);
      padding: 0.75rem;
      font-size: 0.8125rem;
    }
    :host ::ng-deep .bills-table .p-datatable-tbody > tr:nth-child(even) {
      background: color-mix(in srgb, var(--purple-50) 50%, transparent);
    }
    :host ::ng-deep .bills-table .p-datatable-tbody > tr:hover {
      background: var(--color-surface-elevated) !important;
    }
    :host ::ng-deep .bills-table .p-datatable-table-container {
      border-radius: 1rem;
    }
  `,
})
export class BillsTable {
  private readonly billsView = inject(BillsViewService);

  readonly filteredBills = this.billsView.filteredBills;
  readonly loading = this.billsView.loading;
  readonly isEmpty = this.billsView.isEmpty;
  get selection(): BillRecord[] {
    return this.billsView.selectedBills();
  }

  set selection(bills: BillRecord[]) {
    this.billsView.setSelectedBills(bills ?? []);
  }

  onPayableChange(bill: BillRecord, value: number | null): void {
    this.billsView.updatePayableAmount(bill.billNumber, value ?? 0);
  }

  paymentSeverity(status: string): 'success' | 'warn' {
    return status === 'paid' ? 'success' : 'warn';
  }

  connectionSeverity(status: string): 'success' | 'danger' {
    return status === 'Connected' ? 'success' : 'danger';
  }

  isBillSelectable(bill: BillRecord): boolean {
    return this.billsView.isBillSelectable(bill);
  }
}

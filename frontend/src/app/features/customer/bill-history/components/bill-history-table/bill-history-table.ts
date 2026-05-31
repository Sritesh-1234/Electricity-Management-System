import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Toast } from 'primeng/toast';

import { BillHistoryRecord } from '../../../../../core/models/bill-history.models';
import { CustomerDocumentService } from '../../../../../core/services/api/customer-document.service';
import { BillHistoryViewService } from '../../services/bill-history-view.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-bill-history-table',
  imports: [TableModule, Tag, Button, DecimalPipe, Toast],
  templateUrl: './bill-history-table.html',
  providers: [MessageService],
  styles: `
    :host ::ng-deep .history-table .p-datatable-thead > tr > th {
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
    :host ::ng-deep .history-table .p-datatable-tbody > tr > td {
      border-color: var(--color-border);
      padding: 0.75rem;
      font-size: 0.8125rem;
    }
    :host ::ng-deep .history-table .p-datatable-tbody > tr:nth-child(even) {
      background: color-mix(in srgb, var(--purple-50) 50%, transparent);
    }
    :host ::ng-deep .history-table .p-datatable-tbody > tr:hover {
      background: var(--color-surface-elevated) !important;
    }
    :host ::ng-deep .history-table .p-datatable-table-container {
      border-radius: 1rem;
    }
  `,
})
export class BillHistoryTable {
  private readonly historyView = inject(BillHistoryViewService);
  private readonly documents = inject(CustomerDocumentService);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);

  downloadingBillId: number | null = null;

  readonly records = this.historyView.filteredRecords;
  readonly loading = this.historyView.loading;

  viewBill(record: BillHistoryRecord): void {
    if (!record.transactionId) {
      return;
    }
    this.router.navigate(['/customer/invoice', record.transactionId]);
  }

  downloadPdf(record: BillHistoryRecord): void {
    this.downloadingBillId = record.billId;
    this.documents
      .downloadBillPdf(record.billId, record.billingPeriod, {
        paymentStatus: record.paymentStatus,
        billAmount: record.billAmount,
        paymentDate: record.paymentDate,
      })
      .pipe(finalize(() => (this.downloadingBillId = null)))
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Download Started',
            detail: `Bill for ${record.billingPeriod} is downloading.`,
            life: 3500,
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Download Failed',
            detail: 'Could not download bill PDF. Please try again.',
            life: 5000,
          });
        },
      });
  }

  paymentSeverity(status: string): 'success' | 'warn' {
    return status === 'paid' ? 'success' : 'warn';
  }

  canViewBill(record: BillHistoryRecord): boolean {
    return record.paymentStatus === 'paid' && !!record.transactionId;
  }

  viewUnavailableReason(record: BillHistoryRecord): string {
    if (record.paymentStatus !== 'paid') {
      return 'Invoice view is available only for paid bills.';
    }
    if (!record.transactionId) {
      return 'Transaction ID is unavailable for this paid bill.';
    }
    return 'View invoice details';
  }
}

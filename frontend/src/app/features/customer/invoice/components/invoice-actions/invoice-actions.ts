import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { CustomerDocumentService } from '../../../../../core/services/api/customer-document.service';
import { InvoiceViewService } from '../../services/invoice-view.service';

@Component({
  selector: 'app-invoice-actions',
  imports: [Button, RouterLink, Toast],
  templateUrl: './invoice-actions.html',
  providers: [MessageService],
})
export class InvoiceActions {
  readonly transactionId = input.required<string>();

  private readonly documents = inject(CustomerDocumentService);
  private readonly messageService = inject(MessageService);
  private readonly invoiceView = inject(InvoiceViewService);

  downloading = false;

  downloadPdf(): void {
    const id = this.transactionId();
    if (!id) {
      return;
    }

    this.downloading = true;
    const invoice = this.invoiceView.invoice();
    const fallbackLines = invoice
      ? [
          `Transaction ID: ${id}`,
          `Total Bill Amount: Rs. ${invoice.totalBillAmount.toFixed(2)}`,
          `Convenience Charges: Rs. ${invoice.serviceCharges.toFixed(2)}`,
          `Transaction Amount: Rs. ${invoice.finalPaidAmount.toFixed(2)}`,
          `Final Paid Amount: Rs. ${invoice.finalPaidAmount.toFixed(2)}`,
        ]
      : [`Transaction ID: ${id}`];

    this.documents
      .downloadInvoicePdf(id, fallbackLines)
      .pipe(finalize(() => (this.downloading = false)))
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Download Started',
            detail: 'Your invoice is downloading.',
            life: 3000,
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Download Failed',
            detail: 'Could not download invoice. Please try again.',
            life: 5000,
          });
        },
      });
  }

  printInvoice(): void {
    window.print();
  }
}

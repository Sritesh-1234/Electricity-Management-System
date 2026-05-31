import { Injectable, inject, signal } from '@angular/core';

import { InvoiceDetail } from '../../../../core/models/invoice.models';
import { InvoiceService } from '../../../../core/services/api/invoice.service';
import { BillCheckoutService } from '../../../../core/services/bill-checkout.service';

/** US006 invoice page state */
@Injectable()
export class InvoiceViewService {
  private readonly invoiceService = inject(InvoiceService);
  private readonly checkout = inject(BillCheckoutService);

  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly invoice = signal<InvoiceDetail | null>(null);

  loadInvoice(transactionId: string): void {
    this.loading.set(true);
    this.loadError.set(false);

    this.invoiceService.getInvoice(transactionId).subscribe({
      next: (data) => {
        this.invoice.set(this.reconcileWithCheckout(transactionId, data));
        this.loading.set(false);
      },
      error: () => {
        this.invoice.set(null);
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }

  private reconcileWithCheckout(transactionId: string, invoice: InvoiceDetail): InvoiceDetail {
    const lastTransaction = this.checkout.getLastTransaction();
    if (
      !this.checkout.hasCheckoutBills() ||
      !lastTransaction ||
      lastTransaction.transactionId !== transactionId
    ) {
      return invoice;
    }

    const totalBillAmount = this.checkout.getTotalBillAmount();
    const convenienceCharges = this.checkout.getConvenienceCharges();
    const finalPaidAmount = totalBillAmount + convenienceCharges;

    if (totalBillAmount <= 0) {
      return invoice;
    }

    return {
      ...invoice,
      totalBillAmount: this.round2(totalBillAmount),
      serviceCharges: this.round2(convenienceCharges),
      finalPaidAmount: this.round2(finalPaidAmount),
    };
  }

  private round2(value: number): number {
    return Math.round((Number(value) || 0) * 100) / 100;
  }
}

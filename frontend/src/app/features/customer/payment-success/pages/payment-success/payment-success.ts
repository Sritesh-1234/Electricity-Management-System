import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { PaymentTransactionResult } from '../../../../../core/models/payment.models';
import { CustomerDocumentService } from '../../../../../core/services/api/customer-document.service';
import { InvoiceService } from '../../../../../core/services/api/invoice.service';
import { BillCheckoutService } from '../../../../../core/services/bill-checkout.service';
import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';

@Component({
  selector: 'app-payment-success',
  imports: [HomeNavbar, Card, Button, RouterLink, Toast, DecimalPipe],
  templateUrl: './payment-success.html',
  providers: [MessageService],
})
export class PaymentSuccessPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly checkout = inject(BillCheckoutService);
  private readonly invoiceService = inject(InvoiceService);
  private readonly documents = inject(CustomerDocumentService);
  private readonly messageService = inject(MessageService);

  readonly loading = signal(true);
  readonly loadError = signal(false);
  downloadingReceipt = false;

  transaction: PaymentTransactionResult | null = null;
  routeTransactionId = '';

  ngOnInit(): void {
    this.routeTransactionId = this.route.snapshot.paramMap.get('transactionId') ?? '';
    if (!this.routeTransactionId) {
      this.loading.set(false);
      this.loadError.set(true);
      return;
    }

    const fromCheckout = this.checkout.getLastTransaction();
    if (fromCheckout?.transactionId === this.routeTransactionId) {
      this.transaction = fromCheckout;
      this.loading.set(false);
      return;
    }

    this.invoiceService
      .getTransactionDetails(this.routeTransactionId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (details) => {
          const resolved = this.reconcileWithCheckout(details);
          this.transaction = resolved;
          this.checkout.setLastTransaction(resolved);
        },
        error: () => {
          this.transaction = null;
          this.loadError.set(true);
        },
      });
  }

  private reconcileWithCheckout(
    details: PaymentTransactionResult,
  ): PaymentTransactionResult {
    const lastTransaction = this.checkout.getLastTransaction();
    if (!lastTransaction || lastTransaction.transactionId !== details.transactionId) {
      return details;
    }

    return {
      ...details,
      transactionAmount: lastTransaction.transactionAmount,
      paymentMethod: lastTransaction.paymentMethod,
      cardLastFour: lastTransaction.cardLastFour,
    };
  }

  downloadReceipt(): void {
    const id = this.transaction?.transactionId ?? this.routeTransactionId;
    if (!id) {
      return;
    }

    this.downloadingReceipt = true;
    this.documents.downloadReceiptPdf(id, this.transaction).subscribe({
      next: () => {
        this.downloadingReceipt = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Download Started',
          detail: 'Your receipt is downloading.',
          life: 3000,
        });
      },
      error: () => {
        this.downloadingReceipt = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Download Failed',
          detail: 'Could not download receipt. Please try again.',
          life: 5000,
        });
      },
    });
  }
}

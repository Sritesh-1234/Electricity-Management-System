import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, switchMap, throwError } from 'rxjs';

import { BillHistoryRecord } from '../../models/bill-history.models';
import { PaymentTransactionResult } from '../../models/payment.models';
import { buildTextDocumentFallback, downloadBlob } from '../../utils/file-download.util';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';

@Injectable({
  providedIn: 'root',
})
export class CustomerDocumentService {
  private readonly http = inject(HttpService);

  downloadReceiptPdf(transactionId: string, fallback?: PaymentTransactionResult | null): Observable<void> {
    return this.downloadPdf(
      API_ENDPOINTS.CUSTOMER.RECEIPT_DOWNLOAD(transactionId),
      `receipt-${transactionId}.pdf`,
      () => this.receiptFallback(transactionId, fallback),
    );
  }

  downloadInvoicePdf(transactionId: string, lines?: string[]): Observable<void> {
    return this.downloadPdf(
      API_ENDPOINTS.CUSTOMER.INVOICE_DOWNLOAD(transactionId),
      `invoice-${transactionId}.pdf`,
      () =>
        of(
          buildTextDocumentFallback(
            `Invoice — ${transactionId}`,
            lines ?? [`Transaction ID: ${transactionId}`],
          ),
        ),
    );
  }

  downloadBillPdf(
    billId: number,
    billingPeriod: string,
    context?: { paymentStatus?: string; billAmount?: number; paymentDate?: string | null },
  ): Observable<void> {
    const isPaid = String(context?.paymentStatus ?? '').toLowerCase() === 'paid';
    const resolvedDue = isPaid ? 0 : Number(context?.billAmount ?? 0);
    const paymentStatus = isPaid ? 'PAID' : 'UNPAID';

    return this.downloadPdf(
      API_ENDPOINTS.CUSTOMER.BILL_DOWNLOAD(billId),
      `bill-${billId}.pdf`,
      () =>
        of(
          buildTextDocumentFallback(`Bill — ${billingPeriod}`, [
            `Bill ID: ${billId}`,
            `Billing period: ${billingPeriod}`,
            `Payment Status: ${paymentStatus}`,
            `Due Amount: ₹${resolvedDue.toFixed(2)}`,
            `Payment Date: ${context?.paymentDate ?? '—'}`,
          ]),
        ),
    );
  }

  exportBillHistoryCsv(records: BillHistoryRecord[], filename = 'bill-history.csv'): void {
    const headers = [
      'Bill Date',
      'Billing Period',
      'Due Date',
      'Amount',
      'Payment Status',
      'Payment Date',
      'Mode',
      'Transaction ID',
    ];
    const rows = records.map((r) =>
      [
        r.billDate,
        r.billingPeriod,
        r.dueDate,
        r.billAmount.toFixed(2),
        r.paymentStatus,
        r.paymentDate ?? '',
        r.modeOfPayment ?? '',
        r.transactionId ?? '',
      ]
        .map(escapeCsvCell)
        .join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), filename);
  }

  private downloadPdf(
    endpoint: string,
    filename: string,
    fallback: () => Observable<Blob>,
  ): Observable<void> {
    return this.http.getBlob(endpoint).pipe(
      switchMap((blob) => {
        if (blob.type.includes('json')) {
          return fallback().pipe(
            switchMap((fb) => {
              downloadBlob(fb, filename.replace('.pdf', '.txt'));
              return of(undefined);
            }),
          );
        }
        downloadBlob(blob, filename);
        return of(undefined);
      }),
      catchError(() =>
        fallback().pipe(
          switchMap((fb) => {
            const ext = fb.type.includes('pdf') ? '.pdf' : '.txt';
            downloadBlob(fb, filename.replace('.pdf', ext));
            return of(undefined);
          }),
        ),
      ),
    );
  }

  private receiptFallback(
    transactionId: string,
    tx: PaymentTransactionResult | null | undefined,
  ): Observable<Blob> {
    if (!tx) {
      return throwError(() => new Error('Receipt not available'));
    }
    return of(
      buildTextDocumentFallback(`Payment Receipt — ${transactionId}`, [
        `Receipt: ${tx.receiptNumber}`,
        `Payment ID: ${tx.paymentId}`,
        `Date: ${tx.transactionDate}`,
        `Amount: ₹${tx.transactionAmount.toFixed(2)}`,
        `Method: ${tx.paymentMethod}`,
        `Status: ${tx.transactionStatus}`,
      ]),
    );
  }
}

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

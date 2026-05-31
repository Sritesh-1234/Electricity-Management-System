import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';

import { AdminBillDetail } from '../../models/admin-bill.models';
import {
  BillPdfDocumentData,
  buildBillHtmlDocument,
  downloadBlob,
} from '../../utils/file-download.util';

@Injectable({ providedIn: 'root' })
export class AdminDocumentService {
  downloadBillPdf(bill: AdminBillDetail, customerName: string): Observable<void> {
    const data: BillPdfDocumentData = {
      billId: bill.billId,
      consumerNumber: bill.consumerNumber,
      customerName,
      customerId: bill.customerId,
      billingPeriod: bill.billingPeriod,
      billDate: bill.billDate,
      dueDate: bill.dueDate,
      disconnectionDate: bill.disconnectionDate,
      billAmount: bill.billAmount,
      lateFee: bill.lateFee,
      totalAmount: bill.totalAmount,
      paymentStatus: bill.paymentStatus,
      taxBreakdown: bill.taxBreakdown,
    };

    const blob = buildBillHtmlDocument(data);
    downloadBlob(blob, `bill-${bill.billId}.html`);
    return of(undefined);
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';

import { BackendInvoiceResponse } from '../../models/customer-api.models';
import { InvoiceDetail } from '../../models/invoice.models';
import { PaymentTransactionResult } from '../../models/payment.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  getBackendErrorMessage,
  mapInvoiceToDetail,
  mapInvoiceToTransaction,
} from './customer-bill.mapper';

@Injectable({
  providedIn: 'root',
})
export class InvoiceService {
  private readonly http = inject(HttpService);

  /** US006 — Fetch invoice by transaction ID */
  getInvoice(transactionId: string): Observable<InvoiceDetail> {
    return this.http
      .get<BackendInvoiceResponse>(API_ENDPOINTS.CUSTOMER.INVOICE(transactionId))
      .pipe(
        map((response) => mapInvoiceToDetail(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getBackendErrorMessage(error) })),
        ),
      );
  }

  /** Load payment success details from invoice API */
  getTransactionDetails(transactionId: string): Observable<PaymentTransactionResult> {
    return this.getInvoice(transactionId).pipe(
      map((invoice) => mapInvoiceToTransaction(invoice)),
    );
  }
}

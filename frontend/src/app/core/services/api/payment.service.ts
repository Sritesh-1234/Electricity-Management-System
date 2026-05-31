import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map } from 'rxjs';

import { BackendPaymentProcessResponse } from '../../models/customer-api.models';
import {
  PaymentTransactionResult,
  ProcessPaymentRequest,
} from '../../models/payment.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  mapPaymentError,
  toBackendPaymentProcessRequest,
  toPaymentTransactionResult,
} from './customer-bill.mapper';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private readonly http = inject(HttpService);

  /** US005 — Process multi-bill payment */
  processPayment(request: ProcessPaymentRequest): Observable<PaymentTransactionResult> {
    return this.http
      .post<BackendPaymentProcessResponse>(
        API_ENDPOINTS.CUSTOMER.PAYMENTS_PROCESS,
        toBackendPaymentProcessRequest(request),
      )
      .pipe(
        map((response) =>
          toPaymentTransactionResult(
            response,
            request.amount,
            request.paymentMethod,
            request.cardDetails,
          ),
        ),
        catchError((error) => mapPaymentError(error)),
      );
  }
}

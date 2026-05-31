import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { BackendCustomerBillHistoryResponse } from '../../models/customer-api.models';
import { BillHistoryRecord } from '../../models/bill-history.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import { mapHistoryItemToRecord } from './customer-bill.mapper';

export interface BillHistoryQuery {
  startDate?: string;
  endDate?: string;
  paymentStatus?: string;
  sortBy?: string;
  sortDirection?: string;
}

@Injectable({
  providedIn: 'root',
})
export class BillHistoryService {
  private readonly http = inject(HttpService);

  /** US007 — Customer bill history list */
  getBillHistory(query: BillHistoryQuery = {}): Observable<BillHistoryRecord[]> {
    const params = new URLSearchParams();

    if (query.startDate) {
      params.set('startDate', query.startDate);
    }
    if (query.endDate) {
      params.set('endDate', query.endDate);
    }
    if (query.paymentStatus) {
      params.set('paymentStatus', query.paymentStatus);
    }
    if (query.sortBy) {
      params.set('sortBy', query.sortBy);
    }
    if (query.sortDirection) {
      params.set('sortDirection', query.sortDirection);
    }

    const suffix = params.toString() ? `?${params.toString()}` : '';

    return this.http
      .get<BackendCustomerBillHistoryResponse>(
        `${API_ENDPOINTS.CUSTOMER.BILLS_HISTORY}${suffix}`,
      )
      .pipe(map((response) => (response.bills ?? []).map(mapHistoryItemToRecord)));
  }
}

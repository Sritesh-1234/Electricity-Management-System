import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { BackendCustomerBillListResponse } from '../../models/customer-api.models';
import { BillRecord } from '../../models/bill.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import { mapBillViewToRecord } from './customer-bill.mapper';

/**
 * Customer electricity billing API calls.
 */
@Injectable({
  providedIn: 'root',
})
export class ElectricityService {
  private readonly http = inject(HttpService);

  /** US003 — Full bill records for customer bills table */
  getBillRecords(): Observable<BillRecord[]> {
    return this.http
      .get<BackendCustomerBillListResponse>(API_ENDPOINTS.CUSTOMER.BILLS_VIEW_PAY)
      .pipe(map((response) => (response.bills ?? []).map(mapBillViewToRecord)));
  }
}

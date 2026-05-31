import { Injectable, inject } from '@angular/core';
import { Observable, map, of, tap } from 'rxjs';

import { BackendCustomerDashboardResponse } from '../../models/customer-api.models';
import { CustomerContextService } from '../customer-context.service';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  CustomerRegistrationContext,
  mapCustomerDashboard,
  mapRegistrationContext,
} from './customer-dashboard.mapper';

export type { CustomerRegistrationContext } from './customer-dashboard.mapper';

@Injectable({
  providedIn: 'root',
})
export class CustomerDashboardService {
  private readonly http = inject(HttpService);
  private readonly customerContext = inject(CustomerContextService);

  /** US002 — Customer home dashboard */
  getDashboard() {
    return this.http.get<BackendCustomerDashboardResponse>(API_ENDPOINTS.CUSTOMER.DASHBOARD).pipe(
      tap((response) => this.customerContext.setFromDashboardResponse(response)),
      map((response) => mapCustomerDashboard(response)),
    );
  }

  /** Consumer numbers + contact — uses cache when dashboard was already loaded */
  getRegistrationContext(): Observable<CustomerRegistrationContext> {
    const cached = this.customerContext.peekContext();
    if (cached) {
      return of(cached);
    }

    return this.http.get<BackendCustomerDashboardResponse>(API_ENDPOINTS.CUSTOMER.DASHBOARD).pipe(
      tap((response) => this.customerContext.setFromDashboardResponse(response)),
      map((response) => mapRegistrationContext(response)),
    );
  }
}

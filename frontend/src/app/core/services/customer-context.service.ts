import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, tap, throwError } from 'rxjs';

import { BackendCustomerDashboardResponse } from '../models/customer-api.models';
import { API_ENDPOINTS } from './api-endpoints';
import {
  CustomerRegistrationContext,
  mapRegistrationContext,
} from './api/customer-dashboard.mapper';
import { HttpService } from './http.service';

/**
 * Cached customer dashboard context (consumers, email, mobile).
 * Populated when dashboard loads; reused by complaint registration without refetch.
 */
@Injectable({
  providedIn: 'root',
})
export class CustomerContextService {
  private readonly http = inject(HttpService);

  private readonly registrationContext = signal<CustomerRegistrationContext | null>(null);
  private fetch$?: Observable<CustomerRegistrationContext>;

  readonly context = this.registrationContext.asReadonly();

  peekContext(): CustomerRegistrationContext | null {
    return this.registrationContext();
  }

  hasConsumers(): boolean {
    return (this.registrationContext()?.consumers.length ?? 0) > 0;
  }

  /** Store raw dashboard API response for reuse across routes. */
  setFromDashboardResponse(response: BackendCustomerDashboardResponse): void {
    this.registrationContext.set(mapRegistrationContext(response));
  }

  /**
   * Returns cached context immediately, or fetches once from dashboard API.
   */
  ensureRegistrationContext(): Observable<CustomerRegistrationContext> {
    const cached = this.registrationContext();
    if (cached) {
      return of(cached);
    }

    if (!this.fetch$) {
      this.fetch$ = this.http.get<BackendCustomerDashboardResponse>(API_ENDPOINTS.CUSTOMER.DASHBOARD).pipe(
        map((response) => mapRegistrationContext(response)),
        tap((ctx) => this.registrationContext.set(ctx)),
        catchError((error) => {
          this.fetch$ = undefined;
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }

    return this.fetch$;
  }
}

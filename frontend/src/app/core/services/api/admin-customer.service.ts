import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';

import {
  BackendAddCustomerResponse,
  BackendAdminCustomerListResponse,
} from '../../models/admin-api.models';
import { AdminCustomerRecord } from '../../models/admin-consumer.models';
import {
  AdminCreateCustomerRequest,
  AdminCreateCustomerResponse,
} from '../../models/admin-customer.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  getAdminCustomerErrorMessage,
  mapAdminCreateCustomerError,
  mapAdminCreateCustomerRequest,
  mapAdminCreateCustomerResponse,
  mapAdminCustomerListItem,
} from './admin-customer.mapper';

@Injectable({ providedIn: 'root' })
export class AdminCustomerService {
  private readonly http = inject(HttpService);

  listCustomers(): Observable<AdminCustomerRecord[]> {
    return this.http.get<BackendAdminCustomerListResponse>(API_ENDPOINTS.ADMIN.CUSTOMERS.LIST).pipe(
      map((response) => (response.customers ?? []).map(mapAdminCustomerListItem)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
      ),
    );
  }

  createCustomer(
    payload: AdminCreateCustomerRequest,
  ): Observable<AdminCreateCustomerResponse> {
    const body = mapAdminCreateCustomerRequest(payload);
    const username = body.username;

    return this.http
      .post<BackendAddCustomerResponse>(API_ENDPOINTS.ADMIN.CUSTOMERS.CREATE, body)
      .pipe(
        map((response) => mapAdminCreateCustomerResponse(response, username)),
        catchError((error: HttpErrorResponse) =>
          throwError(() => mapAdminCreateCustomerError(error)),
        ),
      );
  }
}

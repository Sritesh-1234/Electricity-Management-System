import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import {
  BackendCustomerProfileResponse,
  BackendUpdateCustomerProfileRequest,
} from '../../models/customer-api.models';
import {
  CustomerProfileView,
  UpdateCustomerProfilePayload,
} from '../../models/customer-profile.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  getProfileErrorMessage,
  mapProfileResponse,
  mapUpdateProfileRequest,
} from './customer-profile.mapper';

@Injectable({
  providedIn: 'root',
})
export class CustomerProfileService {
  private readonly http = inject(HttpService);

  getProfile(): Observable<CustomerProfileView> {
    return this.http.get<BackendCustomerProfileResponse>(API_ENDPOINTS.CUSTOMER.PROFILE).pipe(
      map((response) => mapProfileResponse(response)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getProfileErrorMessage(error) })),
      ),
    );
  }

  updateProfile(payload: UpdateCustomerProfilePayload): Observable<CustomerProfileView> {
    const body: BackendUpdateCustomerProfileRequest = mapUpdateProfileRequest(payload);

    return this.http.put<BackendCustomerProfileResponse>(API_ENDPOINTS.CUSTOMER.PROFILE, body).pipe(
      map((response) => mapProfileResponse(response)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getProfileErrorMessage(error) })),
      ),
    );
  }
}

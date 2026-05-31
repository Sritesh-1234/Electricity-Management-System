import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import {
  BackendComplaintCategoryResponse,
  BackendComplaintDetailResponse,
  BackendComplaintHistoryResponse,
  BackendComplaintRegistrationResponse,
  BackendComplaintStatusListResponse,
} from '../../models/customer-api.models';
import {
  ComplaintHistoryRecord,
  ComplaintRecord,
  ComplaintStatus,
  ComplaintTrackingDetail,
  ComplaintType,
  RegisterComplaintRequest,
  RegisterComplaintResult,
} from '../../models/complaint.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  getComplaintErrorMessage,
  mapDetailToTracking,
  mapHistoryItemToHistoryRecord,
  mapHistoryItemToRecord,
  mapRegisterRequest,
  mapRegisterResponse,
  mapStatusItemToRecord,
  toBackendStatusFilter,
} from './customer-complaint.mapper';

@Injectable({
  providedIn: 'root',
})
export class ComplaintService {
  private readonly http = inject(HttpService);

  /**
   * Complaints list for /customer/complaints and status search.
   * Backend has no separate list endpoint — GET /customer/complaints/history returns all records.
   */
  getComplaints(): Observable<ComplaintRecord[]> {
    return this.http
      .get<BackendComplaintHistoryResponse>(API_ENDPOINTS.COMPLAINTS.HISTORY)
      .pipe(
        map((response) =>
          (response.complaints ?? []).map((item) => mapHistoryItemToRecord(item)),
        ),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getComplaintErrorMessage(error) })),
        ),
      );
  }

  getComplaintHistory(): Observable<ComplaintHistoryRecord[]> {
    return this.http
      .get<BackendComplaintHistoryResponse>(API_ENDPOINTS.COMPLAINTS.HISTORY)
      .pipe(
        map((response) =>
          (response.complaints ?? []).map((item) => mapHistoryItemToHistoryRecord(item)),
        ),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getComplaintErrorMessage(error) })),
        ),
      );
  }

  getComplaintStatusList(
    complaintId?: string,
    status?: ComplaintStatus,
  ): Observable<ComplaintRecord[]> {
    const params = new URLSearchParams();
    if (complaintId?.trim()) {
      params.set('complaintId', complaintId.trim());
    }
    if (status) {
      params.set('status', toBackendStatusFilter(status));
    }
    const suffix = params.toString() ? `?${params.toString()}` : '';

    return this.http
      .get<BackendComplaintStatusListResponse>(`${API_ENDPOINTS.COMPLAINTS.STATUS}${suffix}`)
      .pipe(
        map((response) =>
          (response.complaints ?? []).map((item) => mapStatusItemToRecord(item)),
        ),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getComplaintErrorMessage(error) })),
        ),
      );
  }

  getComplaintTracking(complaintId: string): Observable<ComplaintTrackingDetail> {
    return this.http
      .get<BackendComplaintDetailResponse>(
        API_ENDPOINTS.COMPLAINTS.BY_ID(complaintId),
      )
      .pipe(
        map((response) => mapDetailToTracking(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getComplaintErrorMessage(error) })),
        ),
      );
  }

  getCategoriesByType(complaintType: ComplaintType): Observable<string[]> {
    const params = new URLSearchParams({ complaintType });
    return this.http
      .get<BackendComplaintCategoryResponse>(
        `${API_ENDPOINTS.COMPLAINTS.CATEGORIES}?${params.toString()}`,
      )
      .pipe(
        map((response) => response.categories ?? []),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getComplaintErrorMessage(error) })),
        ),
      );
  }

  registerComplaint(request: RegisterComplaintRequest): Observable<RegisterComplaintResult> {
    return this.http
      .post<BackendComplaintRegistrationResponse>(
        API_ENDPOINTS.COMPLAINTS.ROOT,
        mapRegisterRequest(request),
      )
      .pipe(
        map((response) => mapRegisterResponse(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getComplaintErrorMessage(error) })),
        ),
      );
  }
}

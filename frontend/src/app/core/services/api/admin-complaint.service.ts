import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap, throwError } from 'rxjs';

import {
  BackendAdminComplaintSearchItemResponse,
  BackendAdminComplaintSearchResponse,
  BackendUpdateComplaintStatusResponse,
} from '../../models/admin-api.models';
import {
  AdminComplaintExportRequest,
  AdminComplaintExportResponse,
  AdminComplaintFullUpdateRequest,
  AdminComplaintRecord,
  AdminComplaintSearchFilters,
  AdminComplaintSummaryStats,
  AdminComplaintUpdateRequest,
} from '../../models/admin-complaint.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  mapAdminComplaintError,
  mapAdminComplaintSearchItem,
  mapAdminComplaintSearchParams,
  mapUpdateComplaintStatusRequest,
  mapUpdateComplaintStatusResponse,
} from './admin-complaint.mapper';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';

const COMPLAINT_PAGE_SIZE = 200;

@Injectable({ providedIn: 'root' })
export class AdminComplaintService {
  private readonly http = inject(HttpService);

  getComplaints(): Observable<AdminComplaintRecord[]> {
    return this.searchComplaints({ ...DEFAULT_SEARCH_FILTERS });
  }

  searchComplaints(filters: AdminComplaintSearchFilters): Observable<AdminComplaintRecord[]> {
    const baseParams = mapAdminComplaintSearchParams(filters);

    return this.fetchAllComplaintPages(baseParams, 0, []).pipe(
      map((items) => {
        let records = items.map(mapAdminComplaintSearchItem);
        records = this.applyClientOnlyFilters(records, filters);
        return records;
      }),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
      ),
    );
  }

  getComplaintById(complaintId: string): Observable<AdminComplaintRecord | null> {
    const id = complaintId.trim();
    if (!id) {
      return of(null);
    }

    const params = new URLSearchParams({ complaintId: id, page: '0', size: '1' });

    return this.http
      .get<BackendAdminComplaintSearchResponse>(
        `${API_ENDPOINTS.ADMIN.COMPLAINTS.SEARCH}?${params.toString()}`,
      )
      .pipe(
        map((response) => {
          const item = response.complaints?.[0];
          return item ? mapAdminComplaintSearchItem(item) : null;
        }),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404) {
            return of(null);
          }
          return throwError(() => mapAdminComplaintError(error));
        }),
      );
  }

  updateComplaint(request: AdminComplaintUpdateRequest): Observable<AdminComplaintRecord> {
    return this.patchComplaintStatus(request);
  }

  updateComplaintFull(request: AdminComplaintFullUpdateRequest): Observable<AdminComplaintRecord> {
    return this.patchComplaintStatus(request);
  }

  exportComplaints(request: AdminComplaintExportRequest): Observable<AdminComplaintExportResponse> {
    const fileName =
      request.format === 'pdf'
        ? `complaints-${Date.now()}.pdf`
        : `complaints-${Date.now()}.csv`;

    return of({
      format: request.format,
      recordCount: request.complaintIds.length,
      fileName,
    });
  }

  filterComplaintsLocal(
    complaints: AdminComplaintRecord[],
    filters: AdminComplaintSearchFilters,
  ): AdminComplaintRecord[] {
    return this.applyClientOnlyFilters(complaints, filters);
  }

  getSummaryStats(complaints: AdminComplaintRecord[]): AdminComplaintSummaryStats {
    return {
      total: complaints.length,
      open: complaints.filter((c) => c.status === 'Open').length,
      inProgress: complaints.filter(
        (c) => c.status === 'In Progress' || c.status === 'Assigned to SME',
      ).length,
      resolved: complaints.filter((c) => c.status === 'Resolved').length,
      closed: 0,
    };
  }

  private patchComplaintStatus(
    request: AdminComplaintUpdateRequest | AdminComplaintFullUpdateRequest,
  ): Observable<AdminComplaintRecord> {
    const body = mapUpdateComplaintStatusRequest(request);

    return this.getComplaintById(request.complaintId).pipe(
      switchMap((existing) => {
        if (!existing) {
          return throwError(() => ({ code: 'COMPLAINT_NOT_FOUND' as const }));
        }

        return this.http
          .patch<BackendUpdateComplaintStatusResponse>(
            API_ENDPOINTS.ADMIN.COMPLAINTS.UPDATE_STATUS(request.complaintId),
            body,
          )
          .pipe(
            map((response) => {
              const updated = mapUpdateComplaintStatusResponse(response, existing);
              return {
                ...updated,
                ...('priority' in request
                  ? { priority: request.priority, assignedSME: request.assignedSME ?? null }
                  : {}),
              };
            }),
            catchError((error: HttpErrorResponse) =>
              throwError(() => mapAdminComplaintError(error)),
            ),
          );
      }),
    );
  }

  private fetchAllComplaintPages(
    baseParams: URLSearchParams,
    page: number,
    accumulated: BackendAdminComplaintSearchItemResponse[],
  ): Observable<BackendAdminComplaintSearchItemResponse[]> {
    const params = new URLSearchParams(baseParams);
    params.set('page', String(page));
    params.set('size', String(COMPLAINT_PAGE_SIZE));

    return this.http
      .get<BackendAdminComplaintSearchResponse>(
        `${API_ENDPOINTS.ADMIN.COMPLAINTS.SEARCH}?${params.toString()}`,
      )
      .pipe(
        switchMap((response) => {
          const merged = accumulated.concat(response.complaints ?? []);
          if (response.last) {
            return of(merged);
          }
          return this.fetchAllComplaintPages(baseParams, page + 1, merged);
        }),
      );
  }

  private applyClientOnlyFilters(
    complaints: AdminComplaintRecord[],
    filters: AdminComplaintSearchFilters,
  ): AdminComplaintRecord[] {
    let result = [...complaints];
    const customerQ = filters.customerQuery.trim().toLowerCase();
    const complaintQ = filters.complaintId.trim().toUpperCase();

    if (customerQ) {
      const hasServerCustomerFilter =
        /^CUS\d+$/i.test(filters.customerQuery.trim()) || /^\d{13}$/.test(filters.customerQuery.trim());

      if (!hasServerCustomerFilter) {
        result = result.filter(
          (c) =>
            c.customerId.toLowerCase().includes(customerQ) ||
            c.consumerNumber.toLowerCase().includes(customerQ) ||
            c.customerName.toLowerCase().includes(customerQ),
        );
      }
    }

    if (complaintQ && !/^CMP\d+$/i.test(filters.complaintId.trim())) {
      result = result.filter((c) => c.complaintId.toUpperCase().includes(complaintQ));
    }

    if (filters.complaintType !== 'All') {
      const apiTypeSupported =
        filters.complaintType === 'Billing Issue' ||
        filters.complaintType === 'Power Outage' ||
        filters.complaintType === 'Meter Reading Issue';

      if (!apiTypeSupported) {
        result = result.filter((c) => c.complaintType === filters.complaintType);
      }
    }

    return result;
  }
}

const DEFAULT_SEARCH_FILTERS: AdminComplaintSearchFilters = {
  customerQuery: '',
  complaintId: '',
  complaintType: 'All',
  status: 'All',
  dateFrom: null,
  dateTo: null,
};

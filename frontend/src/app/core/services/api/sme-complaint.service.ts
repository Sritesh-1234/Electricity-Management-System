import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap, throwError } from 'rxjs';

import {
  BackendSmeComplaintSearchItemResponse,
  BackendSmeComplaintSearchResponse,
  BackendSmeUpdateComplaintStatusResponse,
} from '../../models/sme-api.models';
import {
  SmeComplaintExportRequest,
  SmeComplaintExportResponse,
  SmeComplaintRecord,
  SmeComplaintSearchFilters,
  SmeComplaintSummaryStats,
  SmeComplaintUpdateRequest,
} from '../../../features/sme/complaints/models/sme-complaint.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  mapSmeComplaintError,
  mapSmeComplaintSearchItem,
  mapSmeComplaintSearchParams,
  mapSmeSummaryStatsFromResponse,
  mapSmeUpdateComplaintStatusRequest,
  mapSmeUpdateComplaintStatusResponse,
} from './sme-complaint.mapper';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';

const COMPLAINT_PAGE_SIZE = 200;

@Injectable({ providedIn: 'root' })
export class SmeComplaintService {
  private readonly http = inject(HttpService);

  getAssignedComplaints(): Observable<SmeComplaintRecord[]> {
    return this.searchComplaints({
      customerQuery: '',
      complaintId: '',
      complaintType: 'All',
      status: 'All',
      priority: 'All',
      dateFrom: null,
      dateTo: null,
    });
  }

  searchComplaints(filters: SmeComplaintSearchFilters): Observable<SmeComplaintRecord[]> {
    return this.searchComplaintsWithSummary(filters).pipe(map((result) => result.complaints));
  }

  searchComplaintsWithSummary(
    filters: SmeComplaintSearchFilters,
  ): Observable<{ complaints: SmeComplaintRecord[]; stats: SmeComplaintSummaryStats }> {
    const baseParams = mapSmeComplaintSearchParams(filters);

    return this.fetchAllComplaintPages(baseParams, 0, [], null).pipe(
      map(({ items, stats }) => {
        let records = items.map(mapSmeComplaintSearchItem);
        records = this.applyClientOnlyFilters(records, filters);
        return {
          complaints: records,
          stats: stats ?? this.getSummaryStats(records),
        };
      }),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
      ),
    );
  }

  getAssignedComplaintById(complaintId: string): Observable<SmeComplaintRecord | null> {
    const id = complaintId.trim();
    if (!id) {
      return of(null);
    }

    const params = new URLSearchParams({ complaintId: id, page: '0', size: '1' });

    return this.http
      .get<BackendSmeComplaintSearchResponse>(
        `${API_ENDPOINTS.SME.COMPLAINTS.SEARCH}?${params.toString()}`,
      )
      .pipe(
        map((response) => {
          const item = response.complaints?.[0];
          return item ? mapSmeComplaintSearchItem(item) : null;
        }),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404) {
            return of(null);
          }
          return throwError(() => mapSmeComplaintError(error));
        }),
      );
  }

  updateComplaintProgress(request: SmeComplaintUpdateRequest): Observable<SmeComplaintRecord> {
    return this.patchComplaintStatus(request);
  }

  exportComplaints(
    request: SmeComplaintExportRequest,
    filters?: SmeComplaintSearchFilters,
  ): Observable<SmeComplaintExportResponse> {
    if (request.format === 'pdf') {
      return of({
        format: 'pdf',
        recordCount: request.complaintIds.length,
        fileName: `sme-complaints-${Date.now()}.pdf`,
      });
    }

    const params = filters ? mapSmeComplaintSearchParams(filters) : new URLSearchParams();
    const url = `${API_ENDPOINTS.SME.COMPLAINTS.EXPORT_CSV}?${params.toString()}`;

    return this.http.getText(url).pipe(
      map((csv) => {
        const fileName = `sme-complaints-${Date.now()}.csv`;
        this.downloadTextFile(csv, fileName);
        return {
          format: 'csv' as const,
          recordCount: Math.max(0, csv.split('\n').length - 2),
          fileName,
        };
      }),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
      ),
    );
  }

  filterComplaintsLocal(
    complaints: SmeComplaintRecord[],
    filters: SmeComplaintSearchFilters,
  ): SmeComplaintRecord[] {
    return this.applyClientOnlyFilters(complaints, filters);
  }

  getSummaryStats(complaints: SmeComplaintRecord[]): SmeComplaintSummaryStats {
    return {
      totalAssigned: complaints.length,
      inProgress: complaints.filter((c) => c.status === 'In Progress').length,
      resolved: complaints.filter((c) => c.status === 'Resolved').length,
      pending: complaints.filter(
        (c) => c.status === 'Open' || c.status === 'Assigned to SME',
      ).length,
      highPriority: complaints.filter(
        (c) => c.priority === 'High' || c.priority === 'Critical',
      ).length,
    };
  }

  getSummaryStatsFromSearch(
    response: BackendSmeComplaintSearchResponse,
  ): SmeComplaintSummaryStats {
    return mapSmeSummaryStatsFromResponse(response);
  }

  private patchComplaintStatus(request: SmeComplaintUpdateRequest): Observable<SmeComplaintRecord> {
    const body = mapSmeUpdateComplaintStatusRequest(request);

    return this.getAssignedComplaintById(request.complaintId).pipe(
      switchMap((existing) => {
        if (!existing) {
          return throwError(() => ({ code: 'COMPLAINT_NOT_FOUND' as const }));
        }

        return this.http
          .patch<BackendSmeUpdateComplaintStatusResponse>(
            API_ENDPOINTS.SME.COMPLAINTS.UPDATE_STATUS(request.complaintId),
            body,
          )
          .pipe(
            map((response) => mapSmeUpdateComplaintStatusResponse(response, existing)),
            catchError((error: HttpErrorResponse) =>
              throwError(() => mapSmeComplaintError(error)),
            ),
          );
      }),
    );
  }

  private fetchAllComplaintPages(
    baseParams: URLSearchParams,
    page: number,
    accumulated: BackendSmeComplaintSearchItemResponse[],
    summaryStats: SmeComplaintSummaryStats | null,
  ): Observable<{
    items: BackendSmeComplaintSearchItemResponse[];
    stats: SmeComplaintSummaryStats | null;
  }> {
    const params = new URLSearchParams(baseParams);
    params.set('page', String(page));
    params.set('size', String(COMPLAINT_PAGE_SIZE));

    return this.http
      .get<BackendSmeComplaintSearchResponse>(
        `${API_ENDPOINTS.SME.COMPLAINTS.SEARCH}?${params.toString()}`,
      )
      .pipe(
        switchMap((response) => {
          const merged = accumulated.concat(response.complaints ?? []);
          const stats =
            summaryStats ??
            mapSmeSummaryStatsFromResponse({
              totalAssigned: response.totalAssigned,
              inProgress: response.inProgress,
              resolved: response.resolved,
              pending: response.pending,
              highPriority: response.highPriority,
            });

          if (response.last) {
            return of({ items: merged, stats });
          }
          return this.fetchAllComplaintPages(baseParams, page + 1, merged, stats);
        }),
      );
  }

  private applyClientOnlyFilters(
    complaints: SmeComplaintRecord[],
    filters: SmeComplaintSearchFilters,
  ): SmeComplaintRecord[] {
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

  private downloadTextFile(content: string, fileName: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}

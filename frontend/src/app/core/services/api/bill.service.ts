import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap, throwError } from 'rxjs';

import {
  BackendAddBillResponse,
  BackendBillDetailResponse,
  BackendBillHistoryItemResponse,
  BackendBillHistoryResponse,
  BackendBulkBillUploadResponse,
  BackendConsumerListItemResponse,
  BackendValidateConsumerResponse,
} from '../../models/admin-api.models';
import {
  AdminBillConsumerSummary,
  AdminBillDetail,
  AdminBillExportRequest,
  AdminBillExportResponse,
  AdminBillHistoryFilters,
  AdminBillHistoryItem,
  AdminBillSearchResult,
  AdminBulkUploadResponse,
  AdminCreateBillRequest,
  AdminCreateBillResponse,
  AdminDuplicateBillCheckResponse,
} from '../../models/admin-bill.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  mapBillDetail,
  mapBillHistoryItem,
  mapBulkUploadResponse,
  mapConsumerListItemToBillSearch,
  mapCreateBillError,
  mapCreateBillRequest,
  mapCreateBillResponse,
  mapValidateConsumerToSummary,
  parseCustomerDbId,
} from './admin-bill.mapper';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';

const BILL_HISTORY_PAGE_SIZE = 200;

function normalizeConsumerNumber(value: string): string {
  return value.trim();
}

@Injectable({ providedIn: 'root' })
export class BillService {
  private readonly http = inject(HttpService);

  validateConsumer(consumerNumber: string): Observable<AdminBillConsumerSummary | null> {
    const trimmed = normalizeConsumerNumber(consumerNumber);
    if (!trimmed) {
      return of(null);
    }

    return this.http
      .get<BackendValidateConsumerResponse>(
        `${API_ENDPOINTS.ADMIN.BILLS.VALIDATE_CONSUMER}?consumerNumber=${encodeURIComponent(trimmed)}`,
      )
      .pipe(
        map((response) => mapValidateConsumerToSummary(response)),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404 || error.status === 400) {
            return of(null);
          }
          return throwError(() => ({ message: getAdminCustomerErrorMessage(error) }));
        }),
      );
  }

  searchConsumers(query: string): Observable<AdminBillConsumerSummary[]> {
    const trimmed = query.trim();
    if (!trimmed) {
      return of([]);
    }

    return this.http
      .get<BackendConsumerListItemResponse[]>(
        `${API_ENDPOINTS.ADMIN.CONSUMERS.LIST_ALL}/search?keyword=${encodeURIComponent(trimmed)}`,
      )
      .pipe(
        map((items) =>
          items.slice(0, 8).map((item) => {
            const customerType =
              item.customerType?.toUpperCase() === 'COMMERCIAL' ? 'Commercial' : 'Residential';
            return {
              consumerNumber: item.consumerNumber?.trim() ?? '',
              customerName: item.customerName?.trim() ?? '',
              customerId: `CUS${String(item.customerId).padStart(5, '0')}`,
              customerType: customerType as 'Residential' | 'Commercial',
              address: item.address?.trim() ?? '',
            };
          }),
        ),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404) {
            return of([]);
          }
          return throwError(() => ({ message: getAdminCustomerErrorMessage(error) }));
        }),
      );
  }

  /** Kept for add-bill flow — duplicate is enforced on POST /admin/bills */
  checkDuplicateBill(
    _consumerNumber: string,
    _billingPeriod: string,
  ): Observable<AdminDuplicateBillCheckResponse> {
    return of({ isDuplicate: false });
  }

  createBill(payload: AdminCreateBillRequest): Observable<AdminCreateBillResponse> {
    const body = mapCreateBillRequest(payload);

    return this.http.post<BackendAddBillResponse>(API_ENDPOINTS.ADMIN.BILLS.CREATE, body).pipe(
      map((response) => mapCreateBillResponse(response)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => mapCreateBillError(error)),
      ),
    );
  }

  bulkUploadBills(file: File): Observable<AdminBulkUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http
      .post<BackendBulkBillUploadResponse>(API_ENDPOINTS.ADMIN.BILLS.BULK_UPLOAD, formData)
      .pipe(
        map((response) => mapBulkUploadResponse(response, file.name)),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
        ),
      );
  }

  searchCustomerBills(query: string): Observable<AdminBillSearchResult[]> {
    const trimmed = query.trim();
    if (!trimmed) {
      return of([]);
    }

    return this.http
      .get<BackendConsumerListItemResponse[]>(
        `${API_ENDPOINTS.ADMIN.CONSUMERS.LIST_ALL}/search?keyword=${encodeURIComponent(trimmed)}`,
      )
      .pipe(
        map((items) => items.map(mapConsumerListItemToBillSearch)),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404) {
            return of([]);
          }
          return throwError(() => ({ message: getAdminCustomerErrorMessage(error) }));
        }),
      );
  }

  getBillHistory(params: {
    customerId?: string;
    customerDbId?: number;
    consumerNumber?: string;
  }): Observable<AdminBillHistoryItem[]> {
    const query = new URLSearchParams();

    if (params.consumerNumber?.trim()) {
      query.set('consumerNumber', params.consumerNumber.trim());
    } else {
      const dbId =
        params.customerDbId ?? (params.customerId ? parseCustomerDbId(params.customerId) : null);
      if (dbId == null) {
        return throwError(() => ({ message: 'Invalid customer ID.' }));
      }
      query.set('customerId', String(dbId));
    }

    return this.fetchAllBillHistoryPages(query, 0, []).pipe(
      map((items) => items.map(mapBillHistoryItem)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
      ),
    );
  }

  getBillDetails(billId: string): Observable<AdminBillDetail | null> {
    const id = billId.trim();
    if (!id) {
      return of(null);
    }

    return this.http.get<BackendBillDetailResponse>(API_ENDPOINTS.ADMIN.BILLS.BY_ID(id)).pipe(
      map((response) => mapBillDetail(response)),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          return of(null);
        }
        return throwError(() => ({ message: getAdminCustomerErrorMessage(error) }));
      }),
    );
  }

  exportBillHistory(
    request: AdminBillExportRequest,
    context: {
      customerDbId?: number;
      consumerNumber?: string;
      filters: AdminBillHistoryFilters;
    },
  ): Observable<AdminBillExportResponse> {
    if (request.format === 'pdf') {
      return of({
        format: 'pdf',
        recordCount: request.billIds.length,
        fileName: `bill-history-${Date.now()}.pdf`,
      });
    }

    const query = new URLSearchParams();
    if (context.consumerNumber?.trim()) {
      query.set('consumerNumber', context.consumerNumber.trim());
    } else if (context.customerDbId != null) {
      query.set('customerId', String(context.customerDbId));
    }

    if (context.filters.paymentStatus !== 'All') {
      query.set(
        'paymentStatus',
        context.filters.paymentStatus === 'Paid' ? 'PAID' : 'UNPAID',
      );
    }

    const url = `${API_ENDPOINTS.ADMIN.BILLS.HISTORY_EXPORT_CSV}?${query.toString()}`;

    return this.http.getText(url).pipe(
      map((csv) => {
        const fileName = `bill-history-${Date.now()}.csv`;
        this.downloadTextFile(csv, fileName);
        const recordCount = Math.max(0, csv.split('\n').length - 2);
        return {
          format: 'csv' as const,
          recordCount,
          fileName,
        };
      }),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
      ),
    );
  }

  filterBillHistoryLocal(
    bills: AdminBillHistoryItem[],
    filters: AdminBillHistoryFilters,
  ): AdminBillHistoryItem[] {
    let result = [...bills];

    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1).getTime();
    const currentYear = now.getFullYear();

    if (filters.periodRange === 'last6Months') {
      result = result.filter((b) => b.billDateSort >= sixMonthsAgo);
    } else if (filters.periodRange === 'currentYear') {
      result = result.filter((b) => Math.floor(b.billingPeriodSort / 12) === currentYear);
    } else if (filters.periodRange === 'customYear') {
      result = result.filter(
        (b) => Math.floor(b.billingPeriodSort / 12) === filters.customYear,
      );
    }

    if (filters.paymentStatus !== 'All') {
      result = result.filter((b) => b.paymentStatus === filters.paymentStatus);
    }

    const sortKey = {
      billingPeriod: 'billingPeriodSort' as const,
      billDate: 'billDateSort' as const,
      dueDate: 'dueDateSort' as const,
      billAmount: 'billAmount' as const,
    }[filters.sortBy];

    result.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      return filters.sortOrder === 'asc' ? av - bv : bv - av;
    });

    return result;
  }

  private fetchAllBillHistoryPages(
    baseQuery: URLSearchParams,
    page: number,
    accumulated: BackendBillHistoryItemResponse[],
  ): Observable<BackendBillHistoryItemResponse[]> {
    const query = new URLSearchParams(baseQuery);
    query.set('page', String(page));
    query.set('size', String(BILL_HISTORY_PAGE_SIZE));

    return this.http
      .get<BackendBillHistoryResponse>(
        `${API_ENDPOINTS.ADMIN.BILLS.HISTORY}?${query.toString()}`,
      )
      .pipe(
        switchMap((response) => {
          const merged = accumulated.concat(response.bills ?? []);
          if (response.last) {
            return of(merged);
          }
          return this.fetchAllBillHistoryPages(baseQuery, page + 1, merged);
        }),
      );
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

import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap, throwError } from 'rxjs';

import {
  BackendAddConsumerResponse,
  BackendConsumerListItemResponse,
  BackendConsumerListResponse,
  BackendUpdateConnectionStatusRequest,
  BackendUpdateConnectionStatusResponse,
  BackendUpdateConsumerResponse,
} from '../../models/admin-api.models';
import {
  AdminConsumerFilterParams,
  AdminConsumerListItem,
  AdminConsumerStats,
  AdminCustomerRecord,
  AdminLinkConsumerRequest,
  AdminLinkConsumerResponse,
  AdminUpdateConsumerRequest,
  AdminUpdateConsumerResponse,
  AdminUpdateConsumerStatusResponse,
  LinkedConsumerRecord,
} from '../../models/admin-consumer.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import { AdminCustomerService } from './admin-customer.service';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';
import {
  mapLinkConsumerError,
  mapConnectionStatusApi,
  mapConnectionStatusResponse,
  mapConsumerListItem,
  mapLinkConsumerRequest,
  mapLinkConsumerResponse,
  mapUpdateConsumerRequest,
  mapUpdateConsumerResponse,
} from './admin-consumer.mapper';

const CONSUMER_PAGE_SIZE = 200;

@Injectable({ providedIn: 'root' })
export class AdminConsumerService {
  private readonly http = inject(HttpService);
  private readonly adminCustomerService = inject(AdminCustomerService);

  getConsumers(): Observable<AdminConsumerListItem[]> {
    return this.fetchAllConsumerPages(0, []).pipe(
      map((items) => items.map(mapConsumerListItem)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
      ),
    );
  }

  getConsumerById(consumerNumber: string): Observable<AdminConsumerListItem | null> {
    const trimmed = consumerNumber.trim();
    if (!trimmed) {
      return of(null);
    }

    return this.http
      .get<BackendConsumerListItemResponse>(API_ENDPOINTS.ADMIN.CONSUMERS.BY_NUMBER(trimmed))
      .pipe(
        map((item) => mapConsumerListItem(item)),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404) {
            return of(null);
          }
          return throwError(() => ({ message: getAdminCustomerErrorMessage(error) }));
        }),
      );
  }

  updateConsumer(payload: AdminUpdateConsumerRequest): Observable<AdminUpdateConsumerResponse> {
    const body = mapUpdateConsumerRequest(payload);

    return this.http
      .put<BackendUpdateConsumerResponse>(
        API_ENDPOINTS.ADMIN.CONSUMERS.UPDATE(payload.consumerNumber),
        body,
      )
      .pipe(
        map((response) => mapUpdateConsumerResponse(response)),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404) {
            return throwError(() => ({ code: 'CONSUMER_NOT_FOUND' as const }));
          }
          return throwError(() => ({ message: getAdminCustomerErrorMessage(error) }));
        }),
      );
  }

  updateConsumerStatus(
    consumerNumber: string,
    connectionStatus: 'Active' | 'Inactive',
  ): Observable<AdminUpdateConsumerStatusResponse> {
    return this.patchConnectionStatus(consumerNumber, connectionStatus);
  }

  disconnectConsumer(consumerNumber: string): Observable<AdminUpdateConsumerStatusResponse> {
    return this.patchConnectionStatus(consumerNumber, 'Inactive');
  }

  reconnectConsumer(consumerNumber: string): Observable<AdminUpdateConsumerStatusResponse> {
    return this.patchConnectionStatus(consumerNumber, 'Active');
  }

  private patchConnectionStatus(
    consumerNumber: string,
    connectionStatus: 'Active' | 'Inactive',
  ): Observable<AdminUpdateConsumerStatusResponse> {
    const body: BackendUpdateConnectionStatusRequest = {
      connectionStatus: mapConnectionStatusApi(connectionStatus),
    };

    return this.http
      .patch<BackendUpdateConnectionStatusResponse>(
        API_ENDPOINTS.ADMIN.CONSUMERS.CONNECTION_STATUS(consumerNumber),
        body,
      )
      .pipe(
        map((response) => mapConnectionStatusResponse(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() => ({ message: getAdminCustomerErrorMessage(error) })),
        ),
      );
  }

  filterConsumers(params: AdminConsumerFilterParams): Observable<AdminConsumerListItem[]> {
    return this.getConsumers().pipe(
      map((items) => this.filterConsumersLocal(items, params)),
    );
  }

  filterConsumersLocal(
    items: AdminConsumerListItem[],
    params: AdminConsumerFilterParams,
  ): AdminConsumerListItem[] {
    const search = params.search?.trim().toLowerCase() ?? '';
    const section = params.section ?? 'All';
    const customerType = params.customerType ?? 'All';

    return items.filter((item) => {
      const matchesSearch =
        !search ||
        item.consumerNumber.includes(search) ||
        item.customerName.toLowerCase().includes(search) ||
        item.customerId.toLowerCase().includes(search);

      const matchesSection = section === 'All' || item.section === section;
      const matchesType = customerType === 'All' || item.customerType === customerType;

      return matchesSearch && matchesSection && matchesType;
    });
  }

  getConsumerStats(consumers: AdminConsumerListItem[]): AdminConsumerStats {
    return {
      total: consumers.length,
      residential: consumers.filter((c) => c.customerType === 'Residential').length,
      commercial: consumers.filter((c) => c.customerType === 'Commercial').length,
      active: consumers.filter((c) => c.connectionStatus === 'Active').length,
    };
  }

  searchCustomers(query: string): Observable<AdminCustomerRecord[]> {
    const q = query.trim().toLowerCase();
    if (!q) {
      return of([]);
    }

    return this.adminCustomerService.listCustomers().pipe(
      map((customers) =>
        customers.filter(
          (c) =>
            c.customerId.toLowerCase().includes(q) ||
            c.customerName.toLowerCase().includes(q),
        ),
      ),
    );
  }

  getCustomerById(customerId: string): Observable<AdminCustomerRecord | null> {
    const id = customerId.trim();
    if (!id) {
      return of(null);
    }

    return this.adminCustomerService.listCustomers().pipe(
      map((customers) => customers.find((c) => c.customerId === id) ?? null),
    );
  }

  getLinkedConsumers(customerId: string, customerDbId: number): Observable<LinkedConsumerRecord[]> {
    const keyword = String(customerDbId);

    return this.http
      .get<BackendConsumerListItemResponse[]>(
        `${API_ENDPOINTS.ADMIN.CONSUMERS.LIST_ALL}/search?keyword=${encodeURIComponent(keyword)}`,
      )
      .pipe(
        map((items) =>
          items
            .filter((item) => item.customerId === customerDbId)
            .map((item) => mapLinkedConsumerFromListItem(item, customerId)),
        ),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 404) {
            return of([]);
          }
          return throwError(() => ({ message: getAdminCustomerErrorMessage(error) }));
        }),
      );
  }

  linkConsumer(payload: AdminLinkConsumerRequest): Observable<AdminLinkConsumerResponse> {
    const body = mapLinkConsumerRequest(payload);

    return this.http
      .post<BackendAddConsumerResponse>(API_ENDPOINTS.ADMIN.CONSUMERS.CREATE, body)
      .pipe(
        map((response) => mapLinkConsumerResponse(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(() => mapLinkConsumerError(error)),
        ),
      );
  }

  private fetchAllConsumerPages(
    page: number,
    accumulated: BackendConsumerListItemResponse[],
  ): Observable<BackendConsumerListItemResponse[]> {
    return this.http
      .get<BackendConsumerListResponse>(
        `${API_ENDPOINTS.ADMIN.CONSUMERS.LIST_ALL}?page=${page}&size=${CONSUMER_PAGE_SIZE}`,
      )
      .pipe(
        switchMap((response) => {
          const merged = accumulated.concat(response.consumers ?? []);
          if (response.last) {
            return of(merged);
          }
          return this.fetchAllConsumerPages(page + 1, merged);
        }),
      );
  }
}

function mapLinkedConsumerFromListItem(
  item: BackendConsumerListItemResponse,
  customerDisplayId: string,
): LinkedConsumerRecord {
  return {
    consumerNumber: item.consumerNumber?.trim() ?? '',
    customerId: customerDisplayId,
    address: item.address?.trim() ?? '',
    phoneNumber: item.contactMobile?.trim() ?? '',
    email: item.contactEmail?.trim() ?? '',
    customerType: item.customerType === 'COMMERCIAL' ? 'Commercial' : 'Residential',
    addedDate: '',
    status: item.connectionStatus?.toUpperCase() === 'ACTIVE' ? 'Active' : 'Inactive',
  };
}

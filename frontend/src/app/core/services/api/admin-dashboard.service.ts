import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import { BackendAdminDashboardResponse } from '../../models/admin-api.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  AdminDashboardStats,
  getAdminDashboardErrorMessage,
  mapAdminDashboardStats,
} from './admin-dashboard.mapper';

@Injectable({
  providedIn: 'root',
})
export class AdminDashboardService {
  private readonly http = inject(HttpService);

  getDashboardStats(): Observable<AdminDashboardStats> {
    return this.http.get<BackendAdminDashboardResponse>(API_ENDPOINTS.ADMIN.DASHBOARD).pipe(
      map((response) => mapAdminDashboardStats(response)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getAdminDashboardErrorMessage(error) })),
      ),
    );
  }
}

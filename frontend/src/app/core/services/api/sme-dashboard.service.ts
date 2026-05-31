import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';

import { BackendSmeDashboardResponse } from '../../models/sme-api.models';
import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';
import {
  getSmeDashboardErrorMessage,
  mapSmeDashboardResponse,
  SmeDashboardViewModel,
} from './sme-dashboard.mapper';

@Injectable({ providedIn: 'root' })
export class SmeDashboardService {
  private readonly http = inject(HttpService);

  getDashboard(): Observable<SmeDashboardViewModel> {
    return this.http.get<BackendSmeDashboardResponse>(API_ENDPOINTS.SME.DASHBOARD).pipe(
      map((response) => mapSmeDashboardResponse(response)),
      catchError((error: HttpErrorResponse) =>
        throwError(() => ({ message: getSmeDashboardErrorMessage(error) })),
      ),
    );
  }
}

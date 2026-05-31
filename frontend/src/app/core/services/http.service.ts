import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../../environments/environment';

/**
 * Single HTTP wrapper used by all feature services.
 *
 * Why this exists:
 * - Prepends apiBaseUrl automatically
 * - Team only calls get/post/put/delete — no repeated URL building
 */
@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  /** Builds full URL: baseUrl + endpoint */
  private buildUrl(endpoint: string): string {
    return `${this.baseUrl}${endpoint}`;
  }

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(this.buildUrl(endpoint));
  }

  getText(endpoint: string): Observable<string> {
    return this.http.get(this.buildUrl(endpoint), { responseType: 'text' });
  }

  post<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.buildUrl(endpoint), body);
  }

  put<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.buildUrl(endpoint), body);
  }

  patch<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.patch<T>(this.buildUrl(endpoint), body);
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(this.buildUrl(endpoint));
  }

  getBlob(endpoint: string): Observable<Blob> {
    return this.http
      .get(this.buildUrl(endpoint), { responseType: 'blob' })
      .pipe(map((body) => body as Blob));
  }
}

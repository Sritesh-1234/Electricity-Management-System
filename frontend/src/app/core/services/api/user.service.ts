import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_ENDPOINTS } from '../api-endpoints';
import { HttpService } from '../http.service';

/** User profile shape — update when backend DTO is ready */
export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

/** Fields sent when updating profile */
export interface UpdateProfileRequest {
  name?: string;
  email?: string;
  phone?: string;
}

/**
 * User profile API calls.
 */
@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpService);

  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(API_ENDPOINTS.USER.PROFILE);
  }

  updateProfile(data: UpdateProfileRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(API_ENDPOINTS.USER.UPDATE_PROFILE, data);
  }
}

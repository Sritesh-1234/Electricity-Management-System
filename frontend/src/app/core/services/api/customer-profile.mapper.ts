import { HttpErrorResponse } from '@angular/common/http';

import {
  BackendCustomerProfileResponse,
  BackendUpdateCustomerProfileRequest,
} from '../../models/customer-api.models';
import {
  CustomerProfileView,
  UpdateCustomerProfilePayload,
} from '../../models/customer-profile.models';

export function mapProfileResponse(response: BackendCustomerProfileResponse): CustomerProfileView {
  return {
    fullName: response.fullName,
    phoneNumber: normalizeMobile(response.mobileNumber),
    address: response.address,
    email: response.email,
    customerId: String(response.customerId),
    consumerNo: response.primaryConsumerNumber ?? undefined,
    consumerNumbers: response.consumerNumbers ?? [],
  };
}

export function mapUpdateProfileRequest(
  payload: UpdateCustomerProfilePayload,
): BackendUpdateCustomerProfileRequest {
  return {
    fullName: payload.fullName.trim(),
    mobileNumber: payload.phoneNumber.trim(),
    address: payload.address.trim(),
  };
}

export function getProfileErrorMessage(error: HttpErrorResponse): string {
  const body = error.error as { message?: string } | string | null;
  if (body && typeof body === 'object' && body.message) {
    return body.message;
  }
  if (typeof body === 'string' && body.trim()) {
    return body;
  }
  return error.message || 'Request failed. Please try again.';
}

function normalizeMobile(value: string): string {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

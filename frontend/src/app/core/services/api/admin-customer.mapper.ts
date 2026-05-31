import { HttpErrorResponse } from '@angular/common/http';

import {
  BackendAddCustomerRequest,
  BackendAddCustomerResponse,
  BackendAdminCustomerListItemResponse,
} from '../../models/admin-api.models';
import { AdminCustomerRecord } from '../../models/admin-consumer.models';
import {
  AdminCreateCustomerRequest,
  AdminCreateCustomerResponse,
} from '../../models/admin-customer.models';

export type AdminCreateCustomerErrorCode =
  | 'EMAIL_EXISTS'
  | 'USER_ID_EXISTS'
  | 'CONSUMER_EXISTS'
  | 'request_failed';

export function mapAdminCustomerListItem(
  item: BackendAdminCustomerListItemResponse,
): AdminCustomerRecord {
  const customerId = item.customerDisplayId || formatCustomerDisplayId(item.customerId);
  const customerName = item.customerName?.trim() ?? '';
  const customerType = formatCustomerType(item.customerType);

  return {
    customerId,
    customerDbId: item.customerId,
    customerName,
    email: item.email?.trim() ?? '',
    phone: item.phone?.trim() ?? '',
    customerType,
    electricalSection: item.electricalSection?.trim() ?? '',
    consumerNumbers: item.consumerNumbers ?? [],
    displayLabel: `${customerId} — ${customerName}`,
  };
}

export function mapAdminCreateCustomerRequest(
  payload: AdminCreateCustomerRequest,
): BackendAddCustomerRequest {
  return {
    fullName: payload.fullName.trim(),
    address: payload.address.trim(),
    consumerNumber: payload.consumerNumber.trim(),
    phone: payload.phoneNumber.trim(),
    email: payload.email.trim(),
    customerType: payload.customerType,
    electricalSection: payload.electricalSection,
    username: payload.userId.trim(),
  };
}

export function mapAdminCreateCustomerResponse(
  response: BackendAddCustomerResponse,
  username: string,
): AdminCreateCustomerResponse {
  return {
    customerId: formatCustomerDisplayId(response.customerId),
    customerName: response.customerName?.trim() ?? '',
    email: response.email?.trim() ?? '',
    userId: username,
    temporaryPassword: response.defaultPassword ?? '',
    consumerNumber: response.consumerNumber?.trim() ?? '',
    firstLogin: true,
  };
}

export function mapAdminCreateCustomerError(error: HttpErrorResponse): {
  code: AdminCreateCustomerErrorCode;
  message: string;
} {
  const message = getAdminCustomerErrorMessage(error);
  const lower = message.toLowerCase();

  if (lower.includes('email already exists')) {
    return { code: 'EMAIL_EXISTS', message };
  }
  if (lower.includes('user id already exists')) {
    return { code: 'USER_ID_EXISTS', message };
  }
  if (lower.includes('consumer number already exists')) {
    return { code: 'CONSUMER_EXISTS', message };
  }

  return { code: 'request_failed', message };
}

export function getAdminCustomerErrorMessage(error: HttpErrorResponse): string {
  const body = error.error as { message?: string } | string | null;
  if (body && typeof body === 'object' && body.message) {
    return body.message;
  }
  if (typeof body === 'string' && body.trim()) {
    return body;
  }
  return error.message || 'Unable to complete the request.';
}

function formatCustomerDisplayId(customerId: number): string {
  return `CUS${String(customerId).padStart(5, '0')}`;
}

function formatCustomerType(value: string | undefined): 'Residential' | 'Commercial' {
  const normalized = (value ?? '').trim().toUpperCase();
  if (normalized === 'COMMERCIAL') {
    return 'Commercial';
  }
  return 'Residential';
}

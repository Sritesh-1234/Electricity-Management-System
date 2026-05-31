import { HttpErrorResponse } from '@angular/common/http';

import {
  BackendAddConsumerRequest,
  BackendAddConsumerResponse,
  BackendConsumerListItemResponse,
  BackendConsumerSummaryResponse,
  BackendUpdateConnectionStatusResponse,
  BackendUpdateConsumerRequest,
  BackendUpdateConsumerResponse,
} from '../../models/admin-api.models';
import {
  AdminConsumerListItem,
  AdminLinkConsumerRequest,
  AdminLinkConsumerResponse,
  AdminUpdateConsumerRequest,
  AdminUpdateConsumerResponse,
  AdminUpdateConsumerStatusResponse,
  ElectricalSection,
  LinkedConsumerRecord,
} from '../../models/admin-consumer.models';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';

export type AdminLinkConsumerErrorCode =
  | 'CONSUMER_EXISTS'
  | 'CUSTOMER_NOT_FOUND'
  | 'request_failed';

export function mapConsumerListItem(
  item: BackendConsumerListItemResponse,
): AdminConsumerListItem {
  const connectionStatus = mapConnectionStatusUi(item.connectionStatus);
  const section = (item.electricalSection?.trim() || 'North Zone') as ElectricalSection;

  return {
    consumerNumber: item.consumerNumber?.trim() ?? '',
    customerName: item.customerName?.trim() ?? '',
    customerId: formatCustomerDisplayId(item.customerId),
    section,
    connectionType: formatConnectionTypeLabel(item.connectionType),
    customerType: formatCustomerTypeUi(item.customerType),
    phone: item.contactMobile?.trim() ?? '',
    email: item.contactEmail?.trim() ?? '',
    address: item.address?.trim() ?? '',
    connectionStatus,
    status: connectionStatus,
    linkedDate: '',
  };
}

export function mapLinkedConsumerRecord(
  summary: BackendConsumerSummaryResponse,
  customerDisplayId: string,
): LinkedConsumerRecord {
  return {
    consumerNumber: summary.consumerNumber?.trim() ?? '',
    customerId: customerDisplayId,
    address: summary.address?.trim() ?? '',
    phoneNumber: summary.contactMobile?.trim() ?? '',
    email: summary.contactEmail?.trim() ?? '',
    customerType: formatCustomerTypeUi(summary.customerType),
    addedDate: '',
    status: mapConnectionStatusUi(summary.connectionStatus),
  };
}

export function mapLinkConsumerRequest(
  payload: AdminLinkConsumerRequest,
): BackendAddConsumerRequest {
  return {
    customerId: payload.customerDbId,
    consumerNumber: payload.consumerNumber?.trim() ?? '',
    address: payload.address.trim(),
    contactEmail: payload.email.trim(),
    contactMobile: payload.phoneNumber.trim(),
    customerType: payload.customerType,
    connectionType: mapConnectionTypeApi(payload.customerType),
  };
}

export function mapLinkConsumerResponse(
  response: BackendAddConsumerResponse,
): AdminLinkConsumerResponse {
  return {
    consumerNumber: response.addedConsumerNumber?.trim() ?? '',
    customerId: formatCustomerDisplayId(response.customerId),
    customerName: response.customerName?.trim() ?? '',
  };
}

export function mapUpdateConsumerRequest(
  payload: AdminUpdateConsumerRequest,
): BackendUpdateConsumerRequest {
  return {
    fullName: payload.customerName.trim(),
    address: payload.address.trim(),
    contactEmail: payload.email.trim(),
    contactMobile: payload.phone.trim(),
    customerType: payload.customerType,
  };
}

export function mapUpdateConsumerResponse(
  response: BackendUpdateConsumerResponse,
): AdminUpdateConsumerResponse {
  return {
    consumerNumber: response.consumerNumber?.trim() ?? '',
    customerName: response.fullName?.trim() ?? '',
    updatedDate: new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  };
}

export function mapConnectionStatusResponse(
  response: BackendUpdateConnectionStatusResponse,
): AdminUpdateConsumerStatusResponse {
  return {
    consumerNumber: response.consumerNumber?.trim() ?? '',
    connectionStatus: mapConnectionStatusUi(response.connectionStatus),
  };
}

export function mapConnectionStatusApi(status: 'Active' | 'Inactive'): string {
  return status === 'Active' ? 'ACTIVE' : 'INACTIVE';
}

export function mapLinkConsumerError(error: HttpErrorResponse): {
  code: AdminLinkConsumerErrorCode;
  message: string;
} {
  const message = getAdminCustomerErrorMessage(error);
  const lower = message.toLowerCase();

  if (lower.includes('consumer') && lower.includes('exist')) {
    return { code: 'CONSUMER_EXISTS', message };
  }
  if (lower.includes('customer not found')) {
    return { code: 'CUSTOMER_NOT_FOUND', message };
  }

  return { code: 'request_failed', message };
}

export function formatCustomerDisplayId(customerId: number): string {
  return `CUS${String(customerId).padStart(5, '0')}`;
}

function formatCustomerTypeUi(value: string | undefined): 'Residential' | 'Commercial' {
  const normalized = (value ?? '').trim().toUpperCase();
  return normalized === 'COMMERCIAL' ? 'Commercial' : 'Residential';
}

function formatConnectionTypeLabel(value: string | undefined): string {
  const normalized = (value ?? '').trim().toUpperCase();
  if (normalized === 'COMMERCIAL') {
    return 'Commercial';
  }
  return 'Domestic';
}

function mapConnectionTypeApi(customerType: 'Residential' | 'Commercial'): string {
  return customerType === 'Commercial' ? 'COMMERCIAL' : 'DOMESTIC';
}

function mapConnectionStatusUi(value: string | undefined): 'Active' | 'Inactive' {
  return (value ?? '').trim().toUpperCase() === 'ACTIVE' ? 'Active' : 'Inactive';
}

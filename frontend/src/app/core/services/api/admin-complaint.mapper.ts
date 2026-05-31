import { HttpErrorResponse } from '@angular/common/http';

import {
  BackendAdminComplaintSearchItemResponse,
  BackendUpdateComplaintStatusRequest,
  BackendUpdateComplaintStatusResponse,
} from '../../models/admin-api.models';
import {
  AdminComplaintCategory,
  AdminComplaintFullUpdateRequest,
  AdminComplaintPriority,
  AdminComplaintRecord,
  AdminComplaintSearchFilters,
  AdminComplaintStatus,
  AdminComplaintType,
  AdminComplaintUpdateRequest,
} from '../../models/admin-complaint.models';
import { formatCustomerDisplayId } from './admin-consumer.mapper';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';

export type AdminComplaintErrorCode = 'COMPLAINT_NOT_FOUND' | 'request_failed';

const CATEGORY_BY_TYPE: Partial<Record<AdminComplaintType, AdminComplaintCategory>> = {
  'Billing Issue': 'Billing & Payments',
  'Power Outage': 'Technical / Infrastructure',
  'Meter Reading Issue': 'Metering',
  'Connection Issue': 'New Connection',
  'Voltage Fluctuation': 'Power Quality',
  'Service Request': 'General Service',
};

export function mapAdminComplaintSearchItem(
  item: BackendAdminComplaintSearchItemResponse,
): AdminComplaintRecord {
  const complaintType = mapComplaintType(item.complaintType);
  const submissionDate = formatDisplayDateTime(item.dateSubmitted);
  const lastUpdatedDate = formatDisplayDateTime(item.lastUpdatedDate);

  return {
    complaintId: item.complaintId?.trim() ?? '',
    customerId: formatCustomerDisplayId(item.customerId),
    consumerNumber: item.consumerNumber?.trim() ?? '',
    customerName: item.customerName?.trim() ?? '',
    complaintType,
    complaintCategory: mapComplaintCategory(item.category, complaintType),
    description: item.description?.trim() ?? '',
    submissionDate,
    submissionDateSort: dateSortKey(item.dateSubmitted),
    status: mapComplaintStatusUi(item.status),
    priority: mapComplaintPriorityUi(item.priority),
    lastUpdatedDate,
    lastUpdatedSort: dateSortKey(item.lastUpdatedDate),
    contactMethod: mapContactMethodUi(item.preferredContactMethod),
    contactInfo:
      item.preferredContactMethod?.toUpperCase() === 'PHONE'
        ? item.contactMobile?.trim() ?? ''
        : item.contactEmail?.trim() ?? '',
    estimatedResolutionTime: item.estimatedResolutionTime?.trim() || '—',
    adminNotes: item.notes?.trim() ?? '',
    assignedSME: null,
    resolutionNotes: item.notes?.trim() ?? '',
    resolutionSummary: '',
  };
}

export function mapAdminComplaintSearchParams(
  filters: AdminComplaintSearchFilters,
): URLSearchParams {
  const params = new URLSearchParams();
  const customerQ = filters.customerQuery.trim();
  const complaintQ = filters.complaintId.trim();

  if (complaintQ && /^CMP\d+$/i.test(complaintQ)) {
    params.set('complaintId', complaintQ.toUpperCase());
  }

  if (customerQ) {
    const cusMatch = /^CUS(\d+)$/i.exec(customerQ);
    if (cusMatch) {
      params.set('customerId', String(Number.parseInt(cusMatch[1], 10)));
    } else if (/^\d{13}$/.test(customerQ)) {
      params.set('consumerNumber', customerQ);
    }
  }

  if (filters.complaintType !== 'All') {
    const apiType = mapComplaintTypeToApi(filters.complaintType);
    if (apiType) {
      params.set('complaintType', apiType);
    }
  }

  if (filters.status !== 'All') {
    params.set('status', mapComplaintStatusToApi(filters.status));
  }

  if (filters.dateFrom) {
    params.set('startDate', formatLocalDate(filters.dateFrom));
  }

  if (filters.dateTo) {
    params.set('endDate', formatLocalDate(filters.dateTo));
  }

  return params;
}

export function mapUpdateComplaintStatusRequest(
  request: AdminComplaintUpdateRequest | AdminComplaintFullUpdateRequest,
): BackendUpdateComplaintStatusRequest {
  let notes = request.adminNotes?.trim() ?? '';

  if ('assignedSME' in request && request.status === 'Assigned to SME' && request.assignedSME) {
    const prefix = `Assigned SME: ${request.assignedSME}`;
    notes = notes ? `${prefix}\n${notes}` : prefix;
  }

  const body: BackendUpdateComplaintStatusRequest = {
    status: mapComplaintStatusToApi(request.status),
    notes,
  };

  if ('priority' in request) {
    body.priority = mapComplaintPriorityToApi(request.priority);
  }

  return body;
}

export function mapUpdateComplaintStatusResponse(
  response: BackendUpdateComplaintStatusResponse,
  previous: AdminComplaintRecord,
): AdminComplaintRecord {
  const lastUpdatedDate = formatDisplayDateTime(response.lastUpdatedDate);

  return {
    ...previous,
    status: mapComplaintStatusUi(response.status),
    adminNotes: response.notes?.trim() ?? '',
    resolutionNotes: response.notes?.trim() ?? '',
    lastUpdatedDate,
    lastUpdatedSort: dateSortKey(response.lastUpdatedDate),
  };
}

export function mapAdminComplaintError(error: HttpErrorResponse): {
  code: AdminComplaintErrorCode;
  message: string;
} {
  const message = getAdminCustomerErrorMessage(error);
  if (error.status === 404) {
    return { code: 'COMPLAINT_NOT_FOUND', message };
  }
  return { code: 'request_failed', message };
}

export function parseCustomerDbIdFromQuery(query: string): number | null {
  const match = /^CUS(\d+)$/i.exec(query.trim());
  return match ? Number.parseInt(match[1], 10) : null;
}

function mapComplaintType(value: string | undefined): AdminComplaintType {
  const normalized = (value ?? '').trim().toUpperCase().replace(/\s+/g, '_');
  switch (normalized) {
    case 'BILLING_ISSUE':
    case 'BILLING':
      return 'Billing Issue';
    case 'POWER_OUTAGE':
    case 'POWER':
      return 'Power Outage';
    case 'METER_READING_ISSUE':
    case 'METER_READING':
    case 'METER':
      return 'Meter Reading Issue';
    case 'CONNECTION_ISSUE':
      return 'Connection Issue';
    case 'VOLTAGE_FLUCTUATION':
      return 'Voltage Fluctuation';
    case 'SERVICE_REQUEST':
      return 'Service Request';
    default:
      return 'Service Request';
  }
}

function mapComplaintTypeToApi(type: AdminComplaintType): string | null {
  switch (type) {
    case 'Billing Issue':
      return 'BILLING_ISSUE';
    case 'Power Outage':
      return 'POWER_OUTAGE';
    case 'Meter Reading Issue':
      return 'METER_READING_ISSUE';
    default:
      return null;
  }
}

function mapComplaintCategory(
  category: string | undefined,
  complaintType: AdminComplaintType,
): AdminComplaintCategory {
  const value = category?.trim();
  if (value && isAdminComplaintCategory(value)) {
    return value;
  }
  return CATEGORY_BY_TYPE[complaintType] ?? 'General Service';
}

function isAdminComplaintCategory(value: string): value is AdminComplaintCategory {
  return (
    value === 'Billing & Payments' ||
    value === 'Technical / Infrastructure' ||
    value === 'Metering' ||
    value === 'New Connection' ||
    value === 'Power Quality' ||
    value === 'General Service'
  );
}

function mapComplaintStatusUi(value: string | undefined): AdminComplaintStatus {
  const normalized = (value ?? '').trim().toUpperCase();
  switch (normalized) {
    case 'PENDING':
      return 'Open';
    case 'IN_PROGRESS':
      return 'In Progress';
    case 'RESOLVED':
      return 'Resolved';
    case 'CLOSED':
      return 'Resolved';
    default:
      return 'Open';
  }
}

function mapComplaintStatusToApi(status: AdminComplaintStatus): string {
  switch (status) {
    case 'Open':
      return 'PENDING';
    case 'In Progress':
    case 'Assigned to SME':
      return 'IN_PROGRESS';
    case 'Resolved':
      return 'RESOLVED';
    default:
      return 'PENDING';
  }
}

function mapComplaintPriorityUi(value: string | null | undefined): AdminComplaintPriority {
  const normalized = (value ?? 'MEDIUM').trim().toUpperCase();
  switch (normalized) {
    case 'HIGH':
      return 'High';
    case 'LOW':
      return 'Low';
    case 'MEDIUM':
    default:
      return 'Medium';
  }
}

function mapComplaintPriorityToApi(priority: AdminComplaintPriority): string {
  switch (priority) {
    case 'Critical':
    case 'High':
      return 'HIGH';
    case 'Low':
      return 'LOW';
    case 'Medium':
    default:
      return 'MEDIUM';
  }
}

function mapContactMethodUi(value: string | null | undefined): 'Email' | 'Phone' {
  return (value ?? '').trim().toUpperCase() === 'PHONE' ? 'Phone' : 'Email';
}

function formatDisplayDateTime(value: string): string {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateSortKey(value: string): number {
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

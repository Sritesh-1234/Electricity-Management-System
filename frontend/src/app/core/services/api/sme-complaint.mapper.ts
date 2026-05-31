import { HttpErrorResponse } from '@angular/common/http';

import {
  BackendSmeComplaintSearchItemResponse,
  BackendSmePriorityWorkItemResponse,
  BackendSmeUpdateComplaintStatusRequest,
  BackendSmeUpdateComplaintStatusResponse,
} from '../../models/sme-api.models';
import {
  AdminComplaintCategory,
  AdminComplaintPriority,
  AdminComplaintStatus,
  AdminComplaintType,
} from '../../models/admin-complaint.models';
import {
  SmeComplaintRecord,
  SmeComplaintSearchFilters,
  SmeComplaintSummaryStats,
  SmeComplaintUpdateRequest,
} from '../../../features/sme/complaints/models/sme-complaint.models';
import { formatCustomerDisplayId } from './admin-consumer.mapper';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';

export type SmeComplaintErrorCode = 'COMPLAINT_NOT_FOUND' | 'request_failed';

const CATEGORY_BY_TYPE: Partial<Record<AdminComplaintType, AdminComplaintCategory>> = {
  'Billing Issue': 'Billing & Payments',
  'Power Outage': 'Technical / Infrastructure',
  'Meter Reading Issue': 'Metering',
  'Connection Issue': 'New Connection',
  'Voltage Fluctuation': 'Power Quality',
  'Service Request': 'General Service',
};

export function mapSmeComplaintSearchItem(
  item: BackendSmeComplaintSearchItemResponse,
): SmeComplaintRecord {
  const complaintType = mapComplaintType(item.complaintType);
  const notes = item.notes?.trim() ?? '';
  const { resolutionNotes, resolutionSummary } = splitSmeNotes(notes);

  return {
    complaintId: item.complaintId?.trim() ?? '',
    customerId: formatCustomerDisplayId(item.customerId),
    consumerNumber: item.consumerNumber?.trim() ?? '',
    customerName: item.customerName?.trim() ?? '',
    complaintType,
    complaintCategory: mapComplaintCategory(item.category, complaintType),
    description: item.description?.trim() ?? '',
    submissionDate: formatDisplayDateTime(item.dateSubmitted),
    submissionDateSort: dateSortKey(item.dateSubmitted),
    status: mapComplaintStatusUi(item.status),
    priority: mapComplaintPriorityUi(item.priority),
    lastUpdatedDate: formatDisplayDateTime(item.lastUpdatedDate),
    lastUpdatedSort: dateSortKey(item.lastUpdatedDate),
    contactMethod: 'Email',
    contactInfo: '',
    estimatedResolutionTime: '—',
    adminNotes: notes,
    assignedSME: parseAssignedSmeFromNotes(notes),
    resolutionNotes,
    resolutionSummary,
  };
}

export function mapSmePriorityWorkItem(
  item: BackendSmePriorityWorkItemResponse,
): SmeComplaintRecord {
  return {
    complaintId: item.complaintId?.trim() ?? '',
    customerId: formatCustomerDisplayId(item.customerId),
    consumerNumber: item.consumerNumber?.trim() ?? '',
    customerName: item.customerName?.trim() ?? '',
    complaintType: mapComplaintType(item.complaintType),
    complaintCategory: mapComplaintCategory(item.category, mapComplaintType(item.complaintType)),
    description: '',
    submissionDate: formatDisplayDateTime(item.submissionDate),
    submissionDateSort: dateSortKey(item.submissionDate),
    status: mapComplaintStatusUi(item.status),
    priority: mapComplaintPriorityUi(item.priority),
    lastUpdatedDate: formatDisplayDateTime(item.lastUpdatedDate),
    lastUpdatedSort: dateSortKey(item.lastUpdatedDate),
    contactMethod: 'Email',
    contactInfo: '',
    estimatedResolutionTime: '—',
    adminNotes: '',
    assignedSME: null,
    resolutionNotes: '',
    resolutionSummary: '',
  };
}

export function mapSmeComplaintSearchParams(filters: SmeComplaintSearchFilters): URLSearchParams {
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
    params.set('status', mapSmeFilterStatusToApi(filters.status));
  }

  if (filters.priority !== 'All') {
    params.set('priority', mapComplaintPriorityToApi(filters.priority));
  }

  if (filters.dateFrom) {
    params.set('startDate', formatLocalDate(filters.dateFrom));
  }

  if (filters.dateTo) {
    params.set('endDate', formatLocalDate(filters.dateTo));
  }

  return params;
}

export function mapSmeSummaryStatsFromResponse(response: {
  totalAssigned: number;
  inProgress: number;
  resolved: number;
  pending: number;
  highPriority: number;
}): SmeComplaintSummaryStats {
  return {
    totalAssigned: response.totalAssigned ?? 0,
    inProgress: response.inProgress ?? 0,
    resolved: response.resolved ?? 0,
    pending: response.pending ?? 0,
    highPriority: response.highPriority ?? 0,
  };
}

export function mapSmeUpdateComplaintStatusRequest(
  request: SmeComplaintUpdateRequest,
): BackendSmeUpdateComplaintStatusRequest {
  const parts: string[] = [];
  const summary = request.resolutionSummary?.trim();
  const notes = request.resolutionNotes?.trim();

  if (summary) {
    parts.push(`Resolution Summary: ${summary}`);
  }
  if (notes) {
    parts.push(notes);
  }

  return {
    status: mapSmeUpdatableStatusToApi(request.status),
    notes: parts.join('\n\n'),
  };
}

export function mapSmeUpdateComplaintStatusResponse(
  response: BackendSmeUpdateComplaintStatusResponse,
  previous: SmeComplaintRecord,
): SmeComplaintRecord {
  const notes = response.notes?.trim() ?? '';
  const { resolutionNotes, resolutionSummary } = splitSmeNotes(notes);

  return {
    ...previous,
    status: mapComplaintStatusUi(response.status),
    adminNotes: notes,
    resolutionNotes,
    resolutionSummary,
    lastUpdatedDate: formatDisplayDateTime(response.lastUpdatedDate),
    lastUpdatedSort: dateSortKey(response.lastUpdatedDate),
  };
}

export function mapSmeComplaintError(error: HttpErrorResponse): {
  code: SmeComplaintErrorCode;
  message: string;
} {
  const message = getAdminCustomerErrorMessage(error);
  if (error.status === 404) {
    return { code: 'COMPLAINT_NOT_FOUND', message };
  }
  return { code: 'request_failed', message };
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
  if (
    value === 'Billing & Payments' ||
    value === 'Technical / Infrastructure' ||
    value === 'Metering' ||
    value === 'New Connection' ||
    value === 'Power Quality' ||
    value === 'General Service'
  ) {
    return value;
  }
  return CATEGORY_BY_TYPE[complaintType] ?? 'General Service';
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

function mapSmeFilterStatusToApi(status: SmeComplaintSearchFilters['status']): string {
  switch (status) {
    case 'Open':
      return 'PENDING';
    case 'In Progress':
      return 'IN_PROGRESS';
    case 'Resolved':
      return 'RESOLVED';
    default:
      return status.toUpperCase().replace(/\s+/g, '_');
  }
}

function mapSmeUpdatableStatusToApi(status: SmeComplaintUpdateRequest['status']): string {
  switch (status) {
    case 'In Progress':
      return 'IN_PROGRESS';
    case 'Resolved':
      return 'RESOLVED';
    default:
      return 'IN_PROGRESS';
  }
}

function mapComplaintPriorityUi(value: string | null | undefined): AdminComplaintPriority {
  const normalized = (value ?? 'MEDIUM').trim().toUpperCase();
  switch (normalized) {
    case 'HIGH':
      return 'High';
    case 'LOW':
      return 'Low';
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
    default:
      return 'MEDIUM';
  }
}

function parseAssignedSmeFromNotes(notes: string): string | null {
  const match = /^Assigned SME:\s*(.+)$/im.exec(notes);
  return match?.[1]?.trim() ?? null;
}

function splitSmeNotes(notes: string): {
  resolutionNotes: string;
  resolutionSummary: string;
} {
  if (!notes) {
    return { resolutionNotes: '', resolutionSummary: '' };
  }

  const summaryMatch = /^Resolution Summary:\s*(.+?)(?:\n\n|$)/is.exec(notes);
  if (summaryMatch) {
    const resolutionSummary = summaryMatch[1].trim();
    const resolutionNotes = notes.slice(summaryMatch[0].length).trim();
    return { resolutionSummary, resolutionNotes };
  }

  return { resolutionNotes: notes, resolutionSummary: '' };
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

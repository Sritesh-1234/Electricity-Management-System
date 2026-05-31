import { HttpErrorResponse } from '@angular/common/http';

import {
  BackendComplaintDetailResponse,
  BackendComplaintHistoryItem,
  BackendComplaintRegistrationResponse,
  BackendComplaintStatusItem,
} from '../../models/customer-api.models';
import {
  ComplaintHistoryRecord,
  ComplaintRecord,
  ComplaintStatus,
  ComplaintTrackingDetail,
  ComplaintType,
  ContactMethod,
  RegisterComplaintRequest,
  RegisterComplaintResult,
} from '../../models/complaint.models';
import {
  buildTimelineForStatus,
} from '../../../shared/mock-data/complaint-status.mock';

const ASSIGNED_TEAM_BY_TYPE: Record<string, string> = {
  'Billing Issue': 'Billing Support Team',
  'Power Outage': 'Field Operations',
  'Meter Reading Issue': 'Meter Services Unit',
};

export function mapRegisterRequest(request: RegisterComplaintRequest) {
  return {
    consumerNumber: (request.consumerNumber ?? request.consumerNo ?? '').trim(),
    complaintType: request.complaintType,
    category: request.category,
    description: request.description.trim(),
    preferredContactMethod: toBackendContactMethod(request.contactMethod),
    contactEmail: request.contactEmail.trim(),
    contactMobile: request.contactPhone.trim(),
  };
}

export function mapRegisterResponse(
  response: BackendComplaintRegistrationResponse,
): RegisterComplaintResult {
  return {
    complaintId: response.complaintId,
    consumerNumber: response.consumerNumber,
    consumerNo: response.consumerNumber,
    complaintType: mapComplaintType(response.complaintType),
    category: response.category,
    description: response.description,
    estimatedResolution: formatEstimatedResolution(response.estimatedResolutionTime),
  };
}

export function mapStatusItemToRecord(item: BackendComplaintStatusItem): ComplaintRecord {
  return {
    complaintId: item.complaintId,
    consumerNumber: item.consumerNumber,
    complaintType: mapComplaintType(item.complaintType),
    category: item.category,
    registeredDate: formatDisplayDateTime(item.submissionDate),
    status: mapComplaintStatus(item.status),
    estimatedResolution: formatEstimatedResolution(item.estimatedResolutionTime),
    description: '',
    contactMethod: 'Email',
    contactEmail: '',
    contactPhone: '',
  };
}

export function mapHistoryItemToRecord(item: BackendComplaintHistoryItem): ComplaintRecord {
  return {
    complaintId: item.complaintId,
    consumerNumber: item.consumerNumber,
    complaintType: mapComplaintType(item.complaintType),
    category: item.category,
    registeredDate: formatDisplayDateTime(item.submissionDate),
    status: mapComplaintStatus(item.status),
    estimatedResolution: formatEstimatedResolution(item.estimatedResolutionTime),
    description: item.notes ?? '',
    contactMethod: 'Email',
    contactEmail: '',
    contactPhone: '',
  };
}

export function mapHistoryItemToHistoryRecord(
  item: BackendComplaintHistoryItem,
): ComplaintHistoryRecord {
  const status = mapComplaintStatus(item.status);
  const resolved = status === 'Resolved' || status === 'Closed';

  return {
    complaintId: item.complaintId,
    complaintType: mapComplaintType(item.complaintType),
    category: item.category,
    submissionDate: formatDisplayDateTime(item.submissionDate),
    submissionDateIso: toIsoDate(item.submissionDate),
    status,
    estimatedResolution: formatEstimatedResolution(item.estimatedResolutionTime),
    description: item.notes ?? '—',
    resolutionDate: resolved ? formatDisplayDateTime(item.lastUpdatedDate) : null,
    customerNotes: '—',
    serviceTeamNotes: item.notes ?? '—',
    resolutionDetails: resolved ? item.notes : null,
  };
}

export function mapDetailToTracking(
  detail: BackendComplaintDetailResponse,
): ComplaintTrackingDetail {
  const status = mapComplaintStatus(detail.status);
  const complaintType = mapComplaintType(detail.complaintType);
  const submissionDate = formatDisplayDateTime(detail.submissionDate);

  return {
    complaintId: detail.complaintId,
    consumerNumber: detail.consumerNumber,
    submissionDate,
    complaintType,
    category: detail.category,
    status,
    description: detail.description,
    contactMethod: mapContactMethod(detail.preferredContactMethod),
    contactEmail: detail.contactEmail,
    contactPhone: detail.contactMobile,
    assignedTeam: ASSIGNED_TEAM_BY_TYPE[complaintType] ?? 'Customer Support',
    expectedResolutionDate: detail.estimatedResolutionTime,
    timeline: buildTimelineForStatus(status, submissionDate),
  };
}

export function toBackendStatusFilter(status: ComplaintStatus): string {
  return status.toUpperCase().replace(' ', '_');
}

export function getComplaintErrorMessage(error: HttpErrorResponse): string {
  const body = error.error as { message?: string } | string | null;
  if (body && typeof body === 'object' && body.message) {
    return body.message;
  }
  if (typeof body === 'string' && body.trim()) {
    return body;
  }
  return error.message || 'Request failed. Please try again.';
}

function mapComplaintType(value: string): ComplaintType {
  const normalized = value?.trim().toUpperCase().replace(/\s+/g, '_') ?? '';
  switch (normalized) {
    case 'BILLING_ISSUE':
    case 'BILLING':
      return 'Billing Issue';
    case 'POWER_OUTAGE':
    case 'POWER':
    case 'SERVICE_INTERRUPTION':
      return 'Power Outage';
    case 'METER_READING_ISSUE':
    case 'METER_READING':
    case 'METER':
      return 'Meter Reading Issue';
    default:
      return value as ComplaintType;
  }
}

function mapComplaintStatus(value: string): ComplaintStatus {
  const normalized = value?.trim().toUpperCase().replace(/\s+/g, '_') ?? '';
  switch (normalized) {
    case 'PENDING':
      return 'Pending';
    case 'IN_PROGRESS':
      return 'In Progress';
    case 'RESOLVED':
      return 'Resolved';
    case 'CLOSED':
      return 'Closed';
    default:
      return 'Pending';
  }
}

function mapContactMethod(value: string): ContactMethod {
  return value?.toUpperCase() === 'PHONE' ? 'Phone' : 'Email';
}

function toBackendContactMethod(value: ContactMethod): string {
  return value === 'Phone' ? 'PHONE' : 'EMAIL';
}

function formatEstimatedResolution(value: string | null | undefined): string {
  const text = value?.trim();
  return text || '—';
}

function formatDisplayDateTime(value: string): string {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function toIsoDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 10);
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

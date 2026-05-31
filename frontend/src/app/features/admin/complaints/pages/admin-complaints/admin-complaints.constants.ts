import {
  AdminComplaintSearchFilters,
  AdminComplaintStatus,
  AdminComplaintType,
} from '../../../../../core/models/admin-complaint.models';

export const ADMIN_COMPLAINT_TYPE_OPTIONS: { label: string; value: AdminComplaintType | 'All' }[] = [
  { label: 'All Types', value: 'All' },
  { label: 'Billing Issue', value: 'Billing Issue' },
  { label: 'Power Outage', value: 'Power Outage' },
  { label: 'Meter Reading Issue', value: 'Meter Reading Issue' },
  { label: 'Connection Issue', value: 'Connection Issue' },
  { label: 'Voltage Fluctuation', value: 'Voltage Fluctuation' },
  { label: 'Service Request', value: 'Service Request' },
];

export const ADMIN_COMPLAINT_STATUS_OPTIONS: { label: string; value: AdminComplaintStatus | 'All' }[] = [
  { label: 'All', value: 'All' },
  { label: 'Open', value: 'Open' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Assigned to SME', value: 'Assigned to SME' },
  { label: 'Resolved', value: 'Resolved' },
];

export const ADMIN_STATUS_UPDATE_OPTIONS: { label: string; value: AdminComplaintStatus }[] = [
  { label: 'Open', value: 'Open' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Assigned to SME', value: 'Assigned to SME' },
  { label: 'Resolved', value: 'Resolved' },
];

export const COMPLAINT_STAT_CARDS = [
  { key: 'total', label: 'Total Complaints', icon: 'pi pi-inbox', theme: 'action-icon-violet' },
  { key: 'open', label: 'Open Complaints', icon: 'pi pi-exclamation-circle', theme: 'action-icon-violet' },
  { key: 'inProgress', label: 'In Progress', icon: 'pi pi-sync', theme: 'action-icon-blue' },
  { key: 'resolved', label: 'Resolved', icon: 'pi pi-check-circle', theme: 'action-icon-blue' },
] as const;

export type ComplaintStatKey = (typeof COMPLAINT_STAT_CARDS)[number]['key'];

export const DEFAULT_ADMIN_COMPLAINT_FILTERS: AdminComplaintSearchFilters = {
  customerQuery: '',
  complaintId: '',
  complaintType: 'All',
  status: 'All',
  dateFrom: null,
  dateTo: null,
};

import {
  AdminComplaintPriority,
  AdminComplaintType,
} from '../../../../../core/models/admin-complaint.models';
import {
  SmeComplaintFilterStatus,
  SmeComplaintSearchFilters,
} from '../../models/sme-complaint.models';

export const SME_COMPLAINT_TYPE_OPTIONS: { label: string; value: AdminComplaintType | 'All' }[] = [
  { label: 'All Types', value: 'All' },
  { label: 'Billing Issue', value: 'Billing Issue' },
  { label: 'Power Outage', value: 'Power Outage' },
  { label: 'Meter Reading Issue', value: 'Meter Reading Issue' },
  { label: 'Voltage Fluctuation', value: 'Voltage Fluctuation' },
  { label: 'Service Request', value: 'Service Request' },
  { label: 'Connection Issue', value: 'Connection Issue' },
];

export const SME_COMPLAINT_STATUS_OPTIONS: { label: string; value: SmeComplaintFilterStatus }[] = [
  { label: 'All', value: 'All' },
  { label: 'Open', value: 'Open' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Resolved', value: 'Resolved' },
];

export const SME_COMPLAINT_PRIORITY_OPTIONS: { label: string; value: AdminComplaintPriority | 'All' }[] = [
  { label: 'All', value: 'All' },
  { label: 'Low', value: 'Low' },
  { label: 'Medium', value: 'Medium' },
  { label: 'High', value: 'High' },
  { label: 'Critical', value: 'Critical' },
];

export const SME_STAT_CARDS = [
  { key: 'totalAssigned', label: 'Total Assigned', icon: 'pi pi-inbox', theme: 'action-icon-violet' },
  { key: 'inProgress', label: 'In Progress', icon: 'pi pi-sync', theme: 'action-icon-blue' },
  { key: 'resolved', label: 'Resolved', icon: 'pi pi-check-circle', theme: 'action-icon-blue' },
  { key: 'pending', label: 'Pending', icon: 'pi pi-clock', theme: 'action-icon-violet' },
  { key: 'highPriority', label: 'High Priority', icon: 'pi pi-exclamation-triangle', theme: 'action-icon-violet' },
] as const;

export type SmeStatKey = (typeof SME_STAT_CARDS)[number]['key'];

export const DEFAULT_SME_COMPLAINT_FILTERS: SmeComplaintSearchFilters = {
  customerQuery: '',
  complaintId: '',
  complaintType: 'All',
  status: 'All',
  priority: 'All',
  dateFrom: null,
  dateTo: null,
};

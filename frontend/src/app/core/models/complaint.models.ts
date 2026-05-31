export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved' | 'Closed';

export type ComplaintStatusFilter = 'all' | ComplaintStatus;

export type ComplaintType =
  | 'Billing Issue'
  | 'Power Outage'
  | 'Meter Reading Issue'
  | 'Voltage Fluctuation'
  | 'Service Request';

export type ContactMethod = 'Email' | 'Phone';

export interface ComplaintRecord {
  complaintId: string;
  consumerNumber?: string;
  complaintType: ComplaintType;
  category: string;
  registeredDate: string;
  status: ComplaintStatus;
  estimatedResolution: string;
  description: string;
  contactMethod: ContactMethod;
  contactEmail: string;
  contactPhone: string;
}

/** US010 — Full complaint history record */
export interface ComplaintHistoryRecord {
  complaintId: string;
  complaintType: ComplaintType;
  category: string;
  submissionDate: string;
  submissionDateIso: string;
  status: ComplaintStatus;
  estimatedResolution: string;
  description: string;
  resolutionDate: string | null;
  customerNotes: string;
  serviceTeamNotes: string;
  resolutionDetails: string | null;
}

export interface ComplaintHistorySummaryStats {
  totalComplaints: number;
  openComplaints: number;
  resolvedComplaints: number;
  closedComplaints: number;
}

export type ComplaintTypeFilter =
  | 'all'
  | 'Billing Issue'
  | 'Power Outage'
  | 'Meter Reading Issue'
  | 'Voltage Fluctuation'
  | 'Service Request';

export interface ComplaintSummaryStats {
  totalComplaints: number;
  openComplaints: number;
  resolvedComplaints: number;
  avgResolutionTime: string;
}

export interface RegisterComplaintRequest {
  consumerNo?: string;
  consumerNumber?: string;
  complaintType: ComplaintType;
  category: string;
  description: string;
  contactMethod: ContactMethod;
  contactEmail: string;
  contactPhone: string;
}

export interface RegisterComplaintResult {
  complaintId: string;
  consumerNo?: string;
  consumerNumber?: string;
  complaintType: ComplaintType;
  category: string;
  description: string;
  estimatedResolution: string;
}

/** US009 — Timeline step for complaint tracking */
export interface ComplaintTimelineStep {
  label: string;
  subtext: string;
  state: 'done' | 'active' | 'pending';
}

/** US009 — Full complaint tracking detail */
export interface ComplaintTrackingDetail {
  complaintId: string;
  consumerNumber?: string;
  submissionDate: string;
  complaintType: ComplaintType;
  category: string;
  status: ComplaintStatus;
  description: string;
  contactMethod: ContactMethod;
  contactEmail: string;
  contactPhone: string;
  assignedTeam: string;
  expectedResolutionDate: string;
  timeline: ComplaintTimelineStep[];
}

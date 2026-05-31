/** US018 / US019 — admin complaint management models */

export type AdminComplaintStatus =
  | 'Open'
  | 'In Progress'
  | 'Assigned to SME'
  | 'Resolved'
  | 'Closed';

export type AdminComplaintPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type AdminComplaintType =
  | 'Billing Issue'
  | 'Power Outage'
  | 'Meter Reading Issue'
  | 'Connection Issue'
  | 'Voltage Fluctuation'
  | 'Service Request';

export type AdminComplaintCategory =
  | 'Billing & Payments'
  | 'Technical / Infrastructure'
  | 'Metering'
  | 'New Connection'
  | 'Power Quality'
  | 'General Service';

export interface AdminComplaintRecord {
  complaintId: string;
  customerId: string;
  consumerNumber: string;
  customerName: string;
  complaintType: AdminComplaintType;
  complaintCategory: AdminComplaintCategory;
  description: string;
  submissionDate: string;
  submissionDateSort: number;
  status: AdminComplaintStatus;
  priority: AdminComplaintPriority;
  lastUpdatedDate: string;
  lastUpdatedSort: number;
  contactMethod: 'Email' | 'Phone';
  contactInfo: string;
  estimatedResolutionTime: string;
  adminNotes: string;
  assignedSME: string | null;
  resolutionNotes: string;
  resolutionSummary: string;
}

export interface AdminComplaintSearchFilters {
  customerQuery: string;
  complaintId: string;
  complaintType: AdminComplaintType | 'All';
  status: AdminComplaintStatus | 'All';
  dateFrom: Date | null;
  dateTo: Date | null;
}

/** US018 — quick update from list dialog */
export interface AdminComplaintUpdateRequest {
  complaintId: string;
  status: AdminComplaintStatus;
  adminNotes: string;
}

/** US019 — full update from dedicated page */
export interface AdminComplaintFullUpdateRequest {
  complaintId: string;
  status: AdminComplaintStatus;
  assignedSME: string | null;
  priority: AdminComplaintPriority;
  adminNotes: string;
}

export interface AdminComplaintSummaryStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
}

export interface AdminComplaintExportRequest {
  format: 'pdf' | 'csv';
  complaintIds: string[];
}

export interface AdminComplaintExportResponse {
  format: 'pdf' | 'csv';
  recordCount: number;
  fileName: string;
}

export interface AdminComplaintTimelineStep {
  label: string;
  subtext: string;
  state: 'done' | 'active' | 'pending';
}

import {
  AdminComplaintPriority,
  AdminComplaintRecord,
  AdminComplaintStatus,
  AdminComplaintTimelineStep,
  AdminComplaintType,
} from '../../../../core/models/admin-complaint.models';

/** US020 — mock logged-in SME user */
export const MOCK_LOGGED_IN_SME = 'Rahul Sharma';

export type SmeComplaintRecord = AdminComplaintRecord;

export type SmeUpdatableStatus = 'In Progress' | 'Resolved';

export type SmeComplaintFilterStatus = 'All' | 'Open' | 'In Progress' | 'Resolved';

export interface SmeComplaintSearchFilters {
  customerQuery: string;
  complaintId: string;
  complaintType: AdminComplaintType | 'All';
  status: SmeComplaintFilterStatus;
  priority: AdminComplaintPriority | 'All';
  dateFrom: Date | null;
  dateTo: Date | null;
}

export interface SmeComplaintSummaryStats {
  totalAssigned: number;
  inProgress: number;
  resolved: number;
  pending: number;
  highPriority: number;
}

export interface SmeComplaintUpdateRequest {
  complaintId: string;
  status: SmeUpdatableStatus;
  resolutionNotes: string;
  resolutionSummary: string;
}

export interface SmeComplaintExportRequest {
  format: 'pdf' | 'csv';
  complaintIds: string[];
}

export interface SmeComplaintExportResponse {
  format: 'pdf' | 'csv';
  recordCount: number;
  fileName: string;
}

export type { AdminComplaintTimelineStep };

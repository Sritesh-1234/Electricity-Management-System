/** GET /api/sme/dashboard */
export interface BackendSmeDashboardResponse {
  smeName: string;
  assignedComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  assignedAreas: number;
  priorityWorkQueue: BackendSmePriorityWorkItemResponse[];
  assignedAreaSummary: BackendSmeAssignedAreaResponse[];
  message: string;
}

export interface BackendSmePriorityWorkItemResponse {
  complaintId: string;
  customerId: number;
  customerName: string;
  consumerNumber: string;
  complaintType: string;
  category: string;
  priority: string;
  status: string;
  submissionDate: string;
  lastUpdatedDate: string;
}

export interface BackendSmeAssignedAreaResponse {
  area: string;
  complaintCount: number;
}

/** GET /api/sme/complaints */
export interface BackendSmeComplaintSearchItemResponse {
  complaintId: string;
  customerId: number;
  customerName: string;
  consumerNumber: string;
  complaintType: string;
  category: string;
  description: string;
  dateSubmitted: string;
  status: string;
  priority: string;
  lastUpdatedDate: string;
  notes: string | null;
}

export interface BackendSmeComplaintSearchResponse {
  totalAssigned: number;
  inProgress: number;
  resolved: number;
  pending: number;
  highPriority: number;
  complaints: BackendSmeComplaintSearchItemResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  message: string;
}

/** PATCH /api/sme/complaints/{complaintId}/status */
export interface BackendSmeUpdateComplaintStatusRequest {
  status: string;
  notes: string;
}

export interface BackendSmeUpdateComplaintStatusResponse {
  complaintId: string;
  customerId: number;
  consumerNumber: string;
  complaintType: string;
  category: string;
  status: string;
  notes: string | null;
  lastUpdatedDate: string;
  message: string;
}

/** GET /api/admin/dashboard */
export interface BackendAdminDashboardResponse {
  totalCustomers: number;
  totalConsumers: number;
  totalBills: number;
  openComplaints: number;
  message: string;
}

/** GET /api/admin/customers */
export interface BackendAdminCustomerListItemResponse {
  customerId: number;
  customerDisplayId: string;
  customerName: string;
  email: string;
  phone: string;
  customerType: string;
  electricalSection: string;
  consumerNumbers: string[];
}

export interface BackendAdminCustomerListResponse {
  customers: BackendAdminCustomerListItemResponse[];
  message: string;
}

/** POST /api/admin/customers */
export interface BackendAddCustomerRequest {
  fullName: string;
  address: string;
  consumerNumber: string;
  phone: string;
  email: string;
  customerType: string;
  electricalSection: string;
  username: string;
}

export interface BackendAddCustomerResponse {
  customerId: number;
  customerName: string;
  email: string;
  consumerNumber: string;
  defaultPassword: string;
  message: string;
}

/** GET /api/admin/consumers */
export interface BackendConsumerListItemResponse {
  consumerNumber: string;
  customerId: number;
  customerName: string;
  customerType: string;
  electricalSection: string;
  connectionType: string;
  connectionStatus: string;
  contactEmail: string;
  contactMobile: string;
  address: string;
}

export interface BackendConsumerListResponse {
  consumers: BackendConsumerListItemResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

/** POST /api/admin/consumers */
export interface BackendAddConsumerRequest {
  customerId: number;
  /** Omit or send empty string to auto-generate on the server */
  consumerNumber?: string | null;
  address: string;
  contactEmail: string;
  contactMobile: string;
  customerType: string;
  connectionType: string;
}

export interface BackendConsumerSummaryResponse {
  consumerNumber: string;
  address: string;
  contactEmail: string;
  contactMobile: string;
  customerType: string;
  connectionType: string;
  connectionStatus: string;
}

export interface BackendAddConsumerResponse {
  customerId: number;
  customerName: string;
  addedConsumerNumber: string;
  linkedConsumers: BackendConsumerSummaryResponse[];
  message: string;
}

/** PUT /api/admin/consumers/{consumerNumber} */
export interface BackendUpdateConsumerRequest {
  fullName: string;
  address: string;
  contactEmail: string;
  contactMobile: string;
  customerType: string;
}

export interface BackendUpdateConsumerResponse {
  customerId: number;
  consumerNumber: string;
  fullName: string;
  address: string;
  contactEmail: string;
  contactMobile: string;
  customerType: string;
  message: string;
}

/** PATCH /api/admin/consumers/{consumerNumber}/connection-status */
export interface BackendUpdateConnectionStatusRequest {
  connectionStatus: string;
}

export interface BackendUpdateConnectionStatusResponse {
  consumerNumber: string;
  customerId: number;
  customerName: string;
  connectionStatus: string;
  message: string;
}

/** GET /api/admin/consumers/validate */
export interface BackendValidateConsumerResponse {
  valid: boolean;
  consumerNumber: string;
  customerId: number;
  customerDisplayId: string;
  customerName: string;
  customerType: string;
  address: string;
  connectionStatus: string;
  message: string;
}

/** POST /api/admin/bills */
export interface BackendAddBillRequest {
  consumerNumber: string;
  billingPeriod: string;
  paymentStatus: string;
  billDate: string;
  dueDate: string;
  disconnectionDate: string;
  previousReading: number;
  currentReading: number;
  serviceCharges: number;
  fixedCharges: number;
  otherCharges: number;
  lateFee: number;
}

export interface BackendAddBillResponse {
  billId: number;
  consumerNumber: string;
  dueAmount: number;
  billingPeriod: string;
  message: string;
}

/** GET /api/admin/bills/history */
export interface BackendBillHistoryItemResponse {
  billId: number;
  consumerNumber: string;
  customerId: number;
  customerName: string;
  billingPeriod: string;
  billDate: string;
  dueDate: string;
  billAmount: number;
  lateFee: number;
  dueAmount: number;
  paymentStatus: string;
  paymentDate: string | null;
  modeOfPayment: string | null;
}

export interface BackendBillHistoryResponse {
  bills: BackendBillHistoryItemResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  message: string;
}

/** GET /api/admin/bills/{billId} */
export interface BackendBillDetailResponse {
  billId: number;
  consumerNumber: string;
  customerId: number;
  customerName: string;
  contactEmail: string;
  contactMobile: string;
  customerType: string;
  connectionType: string;
  connectionStatus: string;
  billingPeriod: string;
  billDate: string;
  dueDate: string;
  disconnectionDate: string;
  billAmount: number;
  lateFee: number;
  dueAmount: number;
  paymentStatus: string;
  paymentDate: string | null;
  modeOfPayment: string | null;
}

/** POST /api/admin/bills/bulk-upload */
export interface BackendBulkBillUploadResponse {
  totalRows: number;
  successCount: number;
  failedCount: number;
  message: string;
}

/** GET /api/admin/complaints/search */
export interface BackendAdminComplaintSearchItemResponse {
  complaintId: string;
  customerId: number;
  customerName: string;
  consumerNumber: string;
  complaintType: string;
  category: string;
  dateSubmitted: string;
  status: string;
  lastUpdatedDate: string;
  notes: string | null;
  description: string;
  priority: string | null;
  preferredContactMethod: string | null;
  contactEmail: string;
  contactMobile: string;
  estimatedResolutionTime: string | null;
}

export interface BackendAdminComplaintSearchResponse {
  complaints: BackendAdminComplaintSearchItemResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  message: string;
}

/** PATCH /api/admin/complaints/{complaintId}/status */
export interface BackendUpdateComplaintStatusRequest {
  status: string;
  notes: string;
  priority?: string;
}

export interface BackendUpdateComplaintStatusResponse {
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

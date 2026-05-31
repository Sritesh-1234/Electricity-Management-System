/** US016 — admin bill creation models */

export type AdminBillPaymentStatus = 'Unpaid' | 'Paid';

export interface AdminBillConsumerSummary {
  consumerNumber: string;
  customerName: string;
  customerId: string;
  customerType: 'Residential' | 'Commercial';
  address: string;
}

export interface AdminCreateBillRequest {
  consumerNumber: string;
  billingPeriod: string;
  billDate: Date;
  dueDate: Date;
  disconnectionDate: Date;
  previousReading: number;
  currentReading: number;
  serviceCharges: number;
  fixedCharges: number;
  otherCharges: number;
  lateFee: number;
  status: AdminBillPaymentStatus;
}

export interface AdminCreateBillResponse {
  billId: string;
  consumerNumber: string;
  billingPeriod: string;
  finalAmount: number;
}

export interface AdminDuplicateBillCheckRequest {
  consumerNumber: string;
  billingPeriod: string;
}

export interface AdminDuplicateBillCheckResponse {
  isDuplicate: boolean;
}

export interface AdminBulkUploadResponse {
  uploadedCount: number;
  fileName: string;
}

/** Internal mock registry row — TODO: replace with backend DTO */
export interface AdminBillRegistryEntry {
  billId: string;
  consumerNumber: string;
  billingPeriod: string;
  billAmount: number;
  lateFee: number;
  status: AdminBillPaymentStatus;
}

/** US017 — admin bill history list row */
export interface AdminBillHistoryItem {
  billId: string;
  customerId: string;
  customerName: string;
  consumerNumber: string;
  billingPeriod: string;
  /** Sort key — month index from epoch for period sorting */
  billingPeriodSort: number;
  billDate: string;
  billDateSort: number;
  dueDate: string;
  dueDateSort: number;
  disconnectionDate: string;
  billAmount: number;
  lateFee: number;
  paymentStatus: AdminBillPaymentStatus;
  paymentDate: string | null;
}

/** US017 — full bill detail for admin dialog */
export interface AdminBillDetail extends AdminBillHistoryItem {
  taxBreakdown: { label: string; amount: number }[];
  totalAmount: number;
}

/** US017 — customer search result for bill history lookup */
export interface AdminBillSearchResult {
  customerId: string;
  customerDbId: number;
  customerName: string;
  consumerNumber: string;
  customerType: 'Residential' | 'Commercial';
  address: string;
  displayLabel: string;
}

/** US017 — customer context after successful search */
export interface AdminBillCustomerContext extends AdminBillSearchResult {
  activeBills: number;
  totalPendingAmount: number;
}

export interface AdminBillHistoryFilters {
  periodRange: 'last6Months' | 'currentYear' | 'customYear';
  customYear: number;
  paymentStatus: 'All' | AdminBillPaymentStatus;
  sortBy: 'billingPeriod' | 'billDate' | 'dueDate' | 'billAmount';
  sortOrder: 'asc' | 'desc';
}

export interface AdminBillExportRequest {
  format: 'pdf' | 'csv';
  billIds: string[];
}

export interface AdminBillExportResponse {
  format: 'pdf' | 'csv';
  recordCount: number;
  fileName: string;
}

/** Backend GET /api/customer/dashboard */
export interface BackendDashboardConsumer {
  consumerNumber: string;
  address: string;
  customerType: string;
  connectionType: string;
  connectionStatus: string;
}

export interface BackendLatestBillSummary {
  billId: number;
  consumerNumber: string;
  billingPeriod: string;
  dueDate: string;
  amountDue: number;
  paymentStatus: string;
  payNowVisible: boolean;
}

export interface BackendCustomerDashboardResponse {
  welcomeMessage: string;
  customerId: number;
  customerName: string;
  email: string;
  mobileNumber: string;
  currentBillingAddress: string;
  consumers: BackendDashboardConsumer[];
  latestBillSummary: BackendLatestBillSummary | null;
  message: string;
}

/** Backend GET /api/customer/bills/view-pay */
export interface BackendCustomerBillView {
  billNumber: number;
  consumerNumber: string;
  paymentStatus: string;
  connectionType: string;
  connectionStatus: string;
  mobileNumber: string;
  billingPeriod: string;
  billDate: string;
  dueDate: string;
  disconnectionDate: string;
  dueAmount: number;
  payableAmount: number;
}

export interface BackendCustomerBillListResponse {
  bills: BackendCustomerBillView[];
  totalPayableAmount: number;
  message: string;
}

/** Backend GET /api/customer/bills/history */
export interface BackendCustomerBillHistoryItem {
  billId: number;
  consumerNumber: string;
  billDate: string;
  billingPeriod: string;
  dueDate: string;
  billAmount: number;
  lateFee: number;
  dueAmount: number;
  paymentStatus: string;
  paymentDate: string | null;
  modeOfPayment: string | null;
  downloadUrl: string;
  transactionId?: string | null;
}

export interface BackendCustomerBillHistoryResponse {
  bills: BackendCustomerBillHistoryItem[];
  message: string;
}

/** Backend POST /api/customer/payments/process */
export interface BackendPaymentProcessRequest {
  billIds: number[];
  paymentMethod: string;
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  cardholderName?: string;
}

export interface BackendPaymentProcessResponse {
  paymentId: number;
  transactionId: string;
  receiptNumber: string;
  transactionDate: string;
  transactionType: string;
  billNumbers: number[];
  transactionAmount: number;
  transactionStatus: string;
  paymentMethod: string;
  message: string;
}

/** Backend GET /api/customer/invoices/{transactionId} */
export interface BackendInvoiceBillItem {
  billNumber: number;
  consumerNumber: string;
  billingPeriod: string;
  billDate: string;
  dueDate: string;
  billAmount: number;
  lateFee: number;
  paidAmount: number;
}

export interface BackendInvoiceResponse {
  invoiceNumber: string;
  paymentId: number;
  transactionId: string;
  receiptNumber: string;
  customerId: number;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  billingAddress: string;
  transactionDate: string;
  transactionType: string;
  transactionAmount: number;
  transactionStatus: string;
  paymentMethod: string;
  bills: BackendInvoiceBillItem[];
}

/** GET/PUT /api/customer/profile */
export interface BackendCustomerProfileResponse {
  customerId: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  address: string;
  consumerNumbers: string[];
  primaryConsumerNumber: string | null;
  message: string;
}

export interface BackendUpdateCustomerProfileRequest {
  fullName: string;
  mobileNumber: string;
  address: string;
}

/** Customer complaints — POST/GET /api/customer/complaints */
export interface BackendComplaintRegistrationRequest {
  consumerNumber: string;
  complaintType: string;
  category: string;
  description: string;
  preferredContactMethod: string;
  contactEmail: string;
  contactMobile: string;
}

export interface BackendComplaintRegistrationResponse {
  complaintId: string;
  consumerNumber: string;
  complaintType: string;
  category: string;
  description: string;
  preferredContactMethod: string;
  contactEmail: string;
  contactMobile: string;
  status: string;
  submissionDate: string;
  estimatedResolutionTime: string;
  message: string;
}

export interface BackendComplaintCategoryResponse {
  complaintType: string;
  categories: string[];
}

export interface BackendComplaintStatusItem {
  complaintId: string;
  consumerNumber: string;
  submissionDate: string;
  complaintType: string;
  category: string;
  status: string;
  estimatedResolutionTime: string;
  message: string;
}

export interface BackendComplaintStatusListResponse {
  complaints: BackendComplaintStatusItem[];
  message: string;
}

export interface BackendComplaintHistoryItem {
  complaintId: string;
  consumerNumber: string;
  complaintType: string;
  category: string;
  submissionDate: string;
  lastUpdatedDate: string;
  status: string;
  notes: string | null;
  estimatedResolutionTime: string | null;
}

export interface BackendComplaintHistoryResponse {
  complaints: BackendComplaintHistoryItem[];
  message: string;
}

export interface BackendComplaintDetailResponse {
  complaintId: string;
  customerId: number;
  customerName: string;
  consumerNumber: string;
  complaintType: string;
  category: string;
  description: string;
  preferredContactMethod: string;
  contactEmail: string;
  contactMobile: string;
  status: string;
  submissionDate: string;
  lastUpdatedDate: string;
  notes: string | null;
  estimatedResolutionTime: string;
  message: string;
}

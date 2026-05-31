/**
 * Central place for ALL backend API paths.
 *
 * Rules:
 * - Only path strings here (no base URL — that lives in environment.ts)
 * - Group by feature (AUTH, USER, etc.)
 * - When backend adds a new route, add it here first, then use it in a service
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    CUSTOMER_REGISTER: '/auth/customer/register',
    FORGOT_PASSWORD: '/auth/forgot-password',
    VERIFY_OTP: '/auth/verify-otp',
    RESET_PASSWORD: '/auth/reset-password',
    CHANGE_PASSWORD: '/auth/change-password',
  },

  /** @deprecated Use CUSTOMER.PROFILE — kept for legacy UserService */
  USER: {
    PROFILE: '/user/profile',
    UPDATE_PROFILE: '/user/update',
  },

  CUSTOMER: {
    DASHBOARD: '/customer/dashboard',
    PROFILE: '/customer/profile',
    BILLS_VIEW_PAY: '/customer/bills/view-pay',
    BILLS_HISTORY: '/customer/bills/history',
    BILL_DOWNLOAD: (billId: number | string) => `/customer/bills/${billId}/download`,
    PAYMENTS_PROCESS: '/customer/payments/process',
    PAYMENTS_SUMMARY: '/customer/payments/summary',
    INVOICE: (transactionId: string) => `/customer/invoices/${transactionId}`,
    INVOICE_DOWNLOAD: (transactionId: string) => `/customer/invoices/${transactionId}/download`,
    RECEIPT_DOWNLOAD: (transactionId: string) => `/customer/receipts/${transactionId}/download`,
  },

  COMPLAINTS: {
    ROOT: '/customer/complaints',
    CATEGORIES: '/customer/complaints/categories',
    STATUS: '/customer/complaints/status',
    HISTORY: '/customer/complaints/history',
    BY_ID: (complaintId: string) => `/customer/complaints/${complaintId}`,
  },

  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    CUSTOMERS: {
      LIST: '/admin/customers',
      CREATE: '/admin/customers',
      SEARCH: '/admin/customers/search',
      BY_ID: (id: string) => `/admin/customers/${id}`,
    },
    CONSUMERS: {
      LIST_ALL: '/admin/consumers',
      CREATE: '/admin/consumers',
      BY_NUMBER: (consumerNumber: string) => `/admin/consumers/${consumerNumber}`,
      UPDATE: (consumerNumber: string) => `/admin/consumers/${consumerNumber}`,
      CONNECTION_STATUS: (consumerNumber: string) =>
        `/admin/consumers/${consumerNumber}/connection-status`,
      LIST: (customerId: string) => `/admin/customers/${customerId}/consumers`,
    },
    BILLS: {
      CREATE: '/admin/bills',
      BULK_UPLOAD: '/admin/bills/bulk-upload',
      HISTORY: '/admin/bills/history',
      HISTORY_EXPORT_CSV: '/admin/bills/history/export/csv',
      BY_ID: (billId: string) => `/admin/bills/${billId}`,
      VALIDATE_CONSUMER: '/admin/consumers/validate',
    },
    COMPLAINTS: {
      SEARCH: '/admin/complaints/search',
      UPDATE_STATUS: (complaintId: string) => `/admin/complaints/${complaintId}/status`,
    },
  },

  SME: {
    DASHBOARD: '/sme/dashboard',
    COMPLAINTS: {
      SEARCH: '/sme/complaints',
      LIST: '/sme/complaints',
      EXPORT_CSV: '/sme/complaints/export/csv',
      UPDATE_STATUS: (complaintId: string) => `/sme/complaints/${complaintId}/status`,
    },
  },
} as const;

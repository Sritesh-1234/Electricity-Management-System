/** US007 — Bill history record from API / mock */
export type BillHistoryPaymentStatus = 'paid' | 'unpaid';

export interface BillHistoryRecord {
  billId: number;
  billDate: string;
  /** ISO date (yyyy-MM-dd) for filtering and sorting */
  billDateIso: string;
  billingPeriod: string;
  dueDate: string;
  dueDateIso: string;
  billAmount: number;
  paymentStatus: BillHistoryPaymentStatus;
  paymentDate: string | null;
  paymentDateIso: string | null;
  modeOfPayment: string | null;
  transactionId: string | null;
}

export interface BillHistorySummaryStats {
  totalBills: number;
  paidBills: number;
  pendingBills: number;
  totalPaidAmount: number;
}

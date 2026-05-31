/** US003 — Electricity bill record (matches backend DTO shape) */
export interface BillRecord {
  id: string;
  consumerNo: string;
  billNumber: string;
  paymentStatus: 'paid' | 'unpaid';
  connectionType: 'Domestic' | 'Commercial';
  connectionStatus: 'Connected' | 'Disconnected';
  mobileNumber: string;
  billPeriod: string;
  billDate: string;
  dueDate: string;
  disconnectionDate: string;
  dueAmount: number;
  payableAmount: number;
}

export interface BillSummaryStats {
  totalBills: number;
  unpaidBills: number;
  paidBills: number;
  totalDueAmount: number;
}

export interface PaymentSummary {
  selectedCount: number;
  totalPayable: number;
  pendingBills: number;
}

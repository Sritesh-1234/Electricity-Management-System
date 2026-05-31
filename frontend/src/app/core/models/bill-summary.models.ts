import { BillRecord } from './bill.models';

/** Bill row on US004 summary page */
export interface SelectedBillItem {
  id: string;
  consumerNumber: string;
  billNumber: string;
  billDate: string;
  billingPeriod: string;
  billAmount: number;
  dueDate: string;
  selected: boolean;
}

export type PaymentMethodType = 'upi' | 'credit' | 'debit' | 'netbanking';

export interface BillSummaryStats {
  selectedBills: number;
  totalAmount: number;
  earliestDueDate: string;
  pendingPayments: number;
}

export interface CheckoutTotals {
  selectedCount: number;
  totalBillAmount: number;
  serviceCharges: number;
  finalPayable: number;
}

/** Map US003 BillRecord → US004 summary item */
export function mapBillRecordToSummaryItem(bill: BillRecord): SelectedBillItem {
  return {
    id: bill.id,
    consumerNumber: bill.consumerNo,
    billNumber: bill.billNumber,
    billDate: bill.billDate,
    billingPeriod: bill.billPeriod,
    billAmount: bill.payableAmount,
    dueDate: bill.dueDate,
    selected: true,
  };
}

export function mapSummaryItemToBillRecord(item: SelectedBillItem): BillRecord {
  return {
    id: item.id,
    consumerNo: item.consumerNumber,
    billNumber: item.billNumber,
    paymentStatus: 'unpaid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: item.billingPeriod,
    billDate: item.billDate,
    dueDate: item.dueDate,
    disconnectionDate: '—',
    dueAmount: item.billAmount,
    payableAmount: item.billAmount,
  };
}

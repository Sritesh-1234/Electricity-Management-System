import { BillRecord } from '../../core/models/bill.models';
import { AdminBillRegistryEntry } from '../../core/models/admin-bill.models';

/**
 * US016 — CN-prefixed aliases for admin bill consumer lookup.
 * Maps display numbers to internal 13-digit consumer numbers.
 * TODO: Remove when backend validates consumer numbers directly.
 */
export const MOCK_CONSUMER_NUMBER_ALIASES: Record<string, string> = {
  CN10023456789: '1234567890123',
  CN10023456790: '2345678901234',
};

/**
 * US016 mock admin bill registry — used for duplicate bill prevention.
 * TODO: Replace with BillService.checkDuplicateBill() API.
 */
export const MOCK_ADMIN_BILL_REGISTRY: AdminBillRegistryEntry[] = [
  {
    billId: 'BILL102301',
    consumerNumber: '1234567890123',
    billingPeriod: 'April 2026',
    billAmount: 2450.75,
    lateFee: 0,
    status: 'Unpaid',
  },
  {
    billId: 'BILL102302',
    consumerNumber: '2345678901234',
    billingPeriod: 'March 2026',
    billAmount: 2180.5,
    lateFee: 50,
    status: 'Paid',
  },
  {
    billId: 'BILL102303',
    consumerNumber: '3456789012345',
    billingPeriod: 'May 2026',
    billAmount: 1890,
    lateFee: 0,
    status: 'Unpaid',
  },
];

/** US016 — generate unique bill ID. TODO: replace with backend assignment */
export function generateBillId(existingIds: string[]): string {
  let billId: string;
  do {
    billId = `BILL${String(Math.floor(100000 + Math.random() * 900000))}`;
  } while (existingIds.includes(billId));
  return billId;
}

/**
 * US003 mock bills — replace with ElectricityService.getBills() API response.
 * TODO: Remove when backend is ready.
 */
export const MOCK_BILLS: BillRecord[] = [
  {
    id: '1',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2026-0412',
    paymentStatus: 'unpaid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'April 2026',
    billDate: '01 Apr 2026',
    dueDate: '15 May 2026',
    disconnectionDate: '25 May 2026',
    dueAmount: 2450.75,
    payableAmount: 2450.75,
  },
  {
    id: '2',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2026-0311',
    paymentStatus: 'paid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'March 2026',
    billDate: '01 Mar 2026',
    dueDate: '15 Apr 2026',
    disconnectionDate: '25 Apr 2026',
    dueAmount: 2180.5,
    payableAmount: 2180.5,
  },
  {
    id: '3',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2026-0210',
    paymentStatus: 'paid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'February 2026',
    billDate: '01 Feb 2026',
    dueDate: '15 Mar 2026',
    disconnectionDate: '25 Mar 2026',
    dueAmount: 1920.0,
    payableAmount: 1920.0,
  },
  {
    id: '4',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2026-0109',
    paymentStatus: 'unpaid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'January 2026',
    billDate: '01 Jan 2026',
    dueDate: '15 Feb 2026',
    disconnectionDate: '25 Feb 2026',
    dueAmount: 1755.25,
    payableAmount: 1755.25,
  },
  {
    id: '5',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2025-1208',
    paymentStatus: 'paid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'December 2025',
    billDate: '01 Dec 2025',
    dueDate: '15 Jan 2026',
    disconnectionDate: '25 Jan 2026',
    dueAmount: 2100.0,
    payableAmount: 2100.0,
  },
  {
    id: '6',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2025-1107',
    paymentStatus: 'unpaid',
    connectionType: 'Commercial',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'November 2025',
    billDate: '01 Nov 2025',
    dueDate: '15 Dec 2025',
    disconnectionDate: '25 Dec 2025',
    dueAmount: 4820.0,
    payableAmount: 4820.0,
  },
  {
    id: '7',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2025-1006',
    paymentStatus: 'paid',
    connectionType: 'Commercial',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'October 2025',
    billDate: '01 Oct 2025',
    dueDate: '15 Nov 2025',
    disconnectionDate: '25 Nov 2025',
    dueAmount: 5100.5,
    payableAmount: 5100.5,
  },
  {
    id: '8',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2025-0905',
    paymentStatus: 'unpaid',
    connectionType: 'Commercial',
    connectionStatus: 'Disconnected',
    mobileNumber: '9876543210',
    billPeriod: 'September 2025',
    billDate: '01 Sep 2025',
    dueDate: '15 Oct 2025',
    disconnectionDate: '25 Oct 2025',
    dueAmount: 3950.0,
    payableAmount: 3950.0,
  },
  {
    id: '9',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2025-0804',
    paymentStatus: 'paid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'August 2025',
    billDate: '01 Aug 2025',
    dueDate: '15 Sep 2025',
    disconnectionDate: '25 Sep 2025',
    dueAmount: 1680.75,
    payableAmount: 1680.75,
  },
  {
    id: '10',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2025-0703',
    paymentStatus: 'unpaid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'July 2025',
    billDate: '01 Jul 2025',
    dueDate: '15 Aug 2025',
    disconnectionDate: '25 Aug 2025',
    dueAmount: 1890.0,
    payableAmount: 1890.0,
  },
  {
    id: '11',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2025-0602',
    paymentStatus: 'paid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'June 2025',
    billDate: '01 Jun 2025',
    dueDate: '15 Jul 2025',
    disconnectionDate: '25 Jul 2025',
    dueAmount: 2050.25,
    payableAmount: 2050.25,
  },
  {
    id: '12',
    consumerNo: '1234567890123',
    billNumber: 'BILL-2025-0501',
    paymentStatus: 'unpaid',
    connectionType: 'Commercial',
    connectionStatus: 'Connected',
    mobileNumber: '9876543210',
    billPeriod: 'May 2025',
    billDate: '01 May 2025',
    dueDate: '15 Jun 2025',
    disconnectionDate: '25 Jun 2025',
    dueAmount: 4450.0,
    payableAmount: 4450.0,
  },
];

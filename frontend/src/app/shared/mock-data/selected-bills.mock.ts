import { SelectedBillItem } from '../../core/models/bill-summary.models';

/**
 * Mock selected bills for US004 development / fallback.
 * TODO: Replace mock data with selected bills from API/state management (BillCheckoutService).
 */
export const MOCK_SELECTED_BILLS: SelectedBillItem[] = [
  {
    id: '1',
    consumerNumber: '1234567890123',
    billNumber: 'BILL-2026-0412',
    billDate: '01 Apr 2026',
    billingPeriod: 'April 2026',
    billAmount: 2450.75,
    dueDate: '15 May 2026',
    selected: true,
  },
  {
    id: '4',
    consumerNumber: '1234567890123',
    billNumber: 'BILL-2026-0109',
    billDate: '01 Jan 2026',
    billingPeriod: 'January 2026',
    billAmount: 1755.25,
    dueDate: '15 Feb 2026',
    selected: true,
  },
  {
    id: '6',
    consumerNumber: '1234567890123',
    billNumber: 'BILL-2025-1107',
    billDate: '01 Nov 2025',
    billingPeriod: 'November 2025',
    billAmount: 4820.0,
    dueDate: '15 Dec 2025',
    selected: true,
  },
  {
    id: '8',
    consumerNumber: '1234567890123',
    billNumber: 'BILL-2025-0905',
    billDate: '01 Sep 2025',
    billingPeriod: 'September 2025',
    billAmount: 3950.0,
    dueDate: '15 Oct 2025',
    selected: true,
  },
  {
    id: '10',
    consumerNumber: '1234567890123',
    billNumber: 'BILL-2025-0703',
    billDate: '01 Jul 2025',
    billingPeriod: 'July 2025',
    billAmount: 1890.0,
    dueDate: '15 Aug 2025',
    selected: true,
  },
];

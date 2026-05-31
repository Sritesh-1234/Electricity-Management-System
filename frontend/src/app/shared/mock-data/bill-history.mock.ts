import { BillHistoryRecord } from '../../core/models/bill-history.models';

/** Default range: past 6 months from today */
export function getDefaultHistoryDateRange(): { from: Date; to: Date } {
  const to = new Date();
  const from = new Date();
  from.setMonth(from.getMonth() - 6);
  from.setHours(0, 0, 0, 0);
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

/**
 * US007 — Mock bill history (18 records, Nov 2025 – Apr 2026).
 * TODO: Replace with backend API — BillHistoryService.getBillHistory()
 */
export const MOCK_BILL_HISTORY: BillHistoryRecord[] = [
  row(1001, '2026-04-01', 'April 2026', '2026-05-15', 2450.75, 'unpaid', null, null, null),
  row(1002, '2026-03-01', 'March 2026', '2026-04-15', 2180.5, 'paid', '2026-03-28', 'Credit Card', 'TXN202603281245'),
  row(1003, '2026-02-01', 'February 2026', '2026-03-15', 1925.0, 'paid', '2026-02-20', 'UPI', 'TXN202602201892'),
  row(1004, '2026-01-01', 'January 2026', '2026-02-15', 1755.25, 'paid', '2026-01-18', 'Debit Card', 'TXN202601187734'),
  row(1005, '2025-12-01', 'December 2025', '2026-01-15', 2890.0, 'paid', '2025-12-22', 'Net Banking', 'TXN202512229901'),
  row(1006, '2025-11-01', 'November 2025', '2025-12-15', 4820.0, 'paid', '2025-11-25', 'Credit Card', 'TXN202511255612'),
  row(1007, '2025-10-01', 'October 2025', '2025-11-15', 3950.0, 'paid', '2025-10-19', 'UPI', 'TXN202510193378'),
  row(1008, '2025-09-01', 'September 2025', '2025-10-15', 3120.75, 'paid', '2025-09-24', 'Credit Card', 'TXN202509244455'),
  row(1009, '2025-08-01', 'August 2025', '2025-09-15', 2680.0, 'unpaid', null, null, null),
  row(1010, '2025-07-01', 'July 2025', '2025-08-15', 1890.0, 'paid', '2025-07-16', 'Debit Card', 'TXN202507161023'),
  row(1011, '2025-06-01', 'June 2025', '2025-07-15', 2055.5, 'paid', '2025-06-20', 'UPI', 'TXN202506208877'),
  row(1012, '2025-05-01', 'May 2025', '2025-06-15', 2340.0, 'paid', '2025-05-22', 'Credit Card', 'TXN202505226644'),
  row(1013, '2025-04-01', 'April 2025', '2025-05-15', 1980.25, 'paid', '2025-04-17', 'Net Banking', 'TXN202504173301'),
  row(1014, '2025-03-01', 'March 2025', '2025-04-15', 2210.0, 'paid', '2025-03-25', 'UPI', 'TXN202503259912'),
  row(1015, '2025-02-01', 'February 2025', '2025-03-15', 1765.75, 'paid', '2025-02-19', 'Credit Card', 'TXN202502197701'),
  row(1016, '2025-01-01', 'January 2025', '2025-02-15', 2540.0, 'paid', '2025-01-21', 'Debit Card', 'TXN202501218834'),
  row(1017, '2024-12-01', 'December 2024', '2025-01-15', 3015.5, 'paid', '2024-12-28', 'UPI', 'TXN202412287766'),
  row(1018, '2024-11-01', 'November 2024', '2024-12-15', 4120.0, 'paid', '2024-11-23', 'Credit Card', 'TXN202411235509'),
];

function row(
  billId: number,
  billDateIso: string,
  billingPeriod: string,
  dueDateIso: string,
  billAmount: number,
  paymentStatus: 'paid' | 'unpaid',
  paymentDateIso: string | null,
  modeOfPayment: string | null,
  transactionId: string | null,
): BillHistoryRecord {
  return {
    billId,
    billDate: formatDisplayDate(billDateIso),
    billDateIso,
    billingPeriod,
    dueDate: formatDisplayDate(dueDateIso),
    dueDateIso,
    billAmount,
    paymentStatus,
    paymentDate: paymentDateIso ? formatDisplayDate(paymentDateIso) : null,
    paymentDateIso,
    modeOfPayment,
    transactionId,
  };
}

function formatDisplayDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

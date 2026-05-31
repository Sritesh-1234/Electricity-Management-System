import {
  AdminBillHistoryItem,
  AdminBillPaymentStatus,
} from '../../core/models/admin-bill.models';
import { MOCK_CONSUMER_LIST } from './consumers.mock';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function formatDisplayDate(day: number, month: number, year: number): string {
  const d = new Date(year, month, day);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function dateSortKey(day: number, month: number, year: number): number {
  return new Date(year, month, day).getTime();
}

function periodSortKey(month: number, year: number): number {
  return year * 12 + month;
}

function buildBill(
  index: number,
  consumerIndex: number,
  month: number,
  year: number,
  paymentStatus: AdminBillPaymentStatus,
): AdminBillHistoryItem {
  const consumer = MOCK_CONSUMER_LIST[consumerIndex % MOCK_CONSUMER_LIST.length]!;
  const billDay = 1 + (index % 5);
  const dueDay = 15 + (index % 10);
  const disconnectDay = 25 + (index % 5);
  const billAmount = Math.round((1200 + (index * 137) % 4500 + consumerIndex * 210) * 100) / 100;
  const lateFee =
    paymentStatus === 'Unpaid' && index % 4 === 0
      ? 75
      : paymentStatus === 'Paid' && index % 7 === 0
        ? 50
        : 0;
  const billingPeriod = `${MONTHS[month]} ${year}`;

  return {
    billId: `BILL${102400 + index}`,
    customerId: consumer.customerId,
    customerName: consumer.customerName,
    consumerNumber: consumer.consumerNumber,
    billingPeriod,
    billingPeriodSort: periodSortKey(month, year),
    billDate: formatDisplayDate(billDay, month, year),
    billDateSort: dateSortKey(billDay, month, year),
    dueDate: formatDisplayDate(dueDay, month, year),
    dueDateSort: dateSortKey(dueDay, month, year),
    disconnectionDate: formatDisplayDate(disconnectDay, month, year),
    billAmount,
    lateFee,
    paymentStatus,
    paymentDate:
      paymentStatus === 'Paid'
        ? formatDisplayDate(Math.min(dueDay + 2, 28), month, year)
        : null,
  };
}

/**
 * US017 mock admin bill history — replace with BillService.getBillHistory() API.
 * TODO: Remove when backend is ready.
 */
export const MOCK_ADMIN_BILL_HISTORY: AdminBillHistoryItem[] = (() => {
  const bills: AdminBillHistoryItem[] = [];
  let i = 0;

  for (let year = 2024; year <= 2026; year++) {
    for (let month = 0; month < 12; month++) {
      if (bills.length >= 55) {
        break;
      }
      const consumerIndex = i % MOCK_CONSUMER_LIST.length;
      const status: AdminBillPaymentStatus = i % 3 === 0 ? 'Unpaid' : 'Paid';
      bills.push(buildBill(i, consumerIndex, month, year, status));
      i++;
    }
  }

  return bills.sort((a, b) => b.billDateSort - a.billDateSort);
})();

/** CN aliases for search — shared with US016 */
export const ADMIN_BILL_SEARCH_ALIASES: Record<string, string> = {
  CN10023456789: '1234567890123',
  CN10023456790: '2345678901234',
};

import { AdminBillHistoryFilters } from '../../../../../core/models/admin-bill.models';

export const PERIOD_RANGE_OPTIONS = [
  { label: 'Last 6 Months', value: 'last6Months' as const },
  { label: 'Current Year', value: 'currentYear' as const },
  { label: 'Custom Year', value: 'customYear' as const },
];

export const PAYMENT_STATUS_FILTER_OPTIONS = [
  { label: 'All', value: 'All' as const },
  { label: 'Paid', value: 'Paid' as const },
  { label: 'Unpaid', value: 'Unpaid' as const },
];

export const SORT_BY_OPTIONS = [
  { label: 'Billing Period', value: 'billingPeriod' as const },
  { label: 'Bill Date', value: 'billDate' as const },
  { label: 'Due Date', value: 'dueDate' as const },
  { label: 'Bill Amount', value: 'billAmount' as const },
];

export const CUSTOM_YEAR_OPTIONS = [2024, 2025, 2026].map((year) => ({
  label: String(year),
  value: year,
}));

export const DEFAULT_BILL_HISTORY_FILTERS: AdminBillHistoryFilters = {
  periodRange: 'last6Months',
  customYear: 2025,
  paymentStatus: 'All',
  sortBy: 'billDate',
  sortOrder: 'desc',
};

export const EXAMPLE_BILL_SEARCH = ['CUS10234', 'CN10023456789'];

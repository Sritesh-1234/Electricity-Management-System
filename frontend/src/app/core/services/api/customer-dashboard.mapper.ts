import {
  BackendCustomerDashboardResponse,
  BackendDashboardConsumer,
  BackendLatestBillSummary,
} from '../../models/customer-api.models';
import {
  CurrentBill,
  CustomerProfile,
} from '../../models/customer-dashboard.models';
import { BillRecord } from '../../models/bill.models';

export interface DashboardStatusChip {
  label: string;
  icon: string;
}

export function mapCustomerDashboard(response: BackendCustomerDashboardResponse): {
  customer: CustomerProfile;
  currentBill: CurrentBill | null;
  statusChips: DashboardStatusChip[];
  latestBillSummary: BackendLatestBillSummary | null;
} {
  const primaryConsumer = response.consumers?.[0];

  return {
    customer: {
      name: response.customerName,
      customerId: String(response.customerId),
      billingAddress: response.currentBillingAddress,
      email: response.email,
    },
    currentBill: response.latestBillSummary
      ? mapLatestBillSummary(response.latestBillSummary)
      : null,
    statusChips: buildStatusChips(primaryConsumer, response.currentBillingAddress),
    latestBillSummary: response.latestBillSummary ?? null,
  };
}

function mapLatestBillSummary(summary: BackendLatestBillSummary): CurrentBill {
  return {
    billingPeriod: summary.billingPeriod,
    dueDate: formatDisplayDate(summary.dueDate),
    amountDue: Number(summary.amountDue ?? 0),
    paymentStatus: summary.paymentStatus?.toUpperCase() === 'PAID' ? 'paid' : 'unpaid',
    payNowVisible: summary.payNowVisible !== false,
  };
}

function buildStatusChips(
  consumer: BackendDashboardConsumer | undefined,
  billingAddress: string,
): DashboardStatusChip[] {
  if (!consumer) {
    return [
      { label: 'Customer', icon: 'pi pi-user' },
      { label: billingAddress || '—', icon: 'pi pi-map-marker' },
    ];
  }

  const chips: DashboardStatusChip[] = [
    {
      label: formatCustomerType(consumer.customerType),
      icon: 'pi pi-home',
    },
    {
      label: formatConnectionStatus(consumer.connectionStatus),
      icon: 'pi pi-check-circle',
    },
  ];

  const locationLabel = extractLocationLabel(consumer.address || billingAddress);
  if (locationLabel) {
    chips.push({ label: locationLabel, icon: 'pi pi-map-marker' });
  }

  return chips;
}

function formatCustomerType(value: string): string {
  const normalized = value?.trim().toUpperCase() ?? '';
  if (normalized === 'COMMERCIAL') {
    return 'Commercial';
  }
  return 'Residential';
}

function formatConnectionStatus(value: string): string {
  return value?.toUpperCase() === 'DISCONNECTED' ? 'Disconnected' : 'Active Connection';
}

function extractLocationLabel(address: string): string {
  const trimmed = address?.trim();
  if (!trimmed) {
    return '';
  }

  const parts = trimmed.split(',').map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return parts[parts.length - 1];
  }

  return trimmed.length > 24 ? `${trimmed.slice(0, 24)}…` : trimmed;
}

export interface CustomerRegistrationContext {
  email: string;
  mobile: string;
  consumers: string[];
}

export function mapRegistrationContext(
  response: BackendCustomerDashboardResponse | null | undefined,
): CustomerRegistrationContext {
  const raw = response ?? ({} as BackendCustomerDashboardResponse);
  const consumerList = Array.isArray(raw.consumers) ? raw.consumers : [];

  const consumers = consumerList
    .map((entry) => entry?.consumerNumber?.trim() ?? '')
    .filter((number) => number.length > 0);

  return {
    email: raw.email?.trim() ?? '',
    mobile: normalizeMobile(raw.mobileNumber),
    consumers,
  };
}

function normalizeMobile(value: string | null | undefined): string {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

/** Minimal bill record for checkout when paying from dashboard "Pay Now". */
export function mapLatestBillSummaryToCheckoutRecord(
  summary: BackendLatestBillSummary,
): BillRecord {
  return {
    id: String(summary.billId),
    consumerNo: summary.consumerNumber,
    billNumber: String(summary.billId),
    paymentStatus: summary.paymentStatus?.toUpperCase() === 'PAID' ? 'paid' : 'unpaid',
    connectionType: 'Domestic',
    connectionStatus: 'Connected',
    mobileNumber: '',
    billPeriod: summary.billingPeriod,
    billDate: formatDisplayDate(summary.dueDate),
    dueDate: formatDisplayDate(summary.dueDate),
    disconnectionDate: '—',
    dueAmount: Number(summary.amountDue ?? 0),
    payableAmount: Number(summary.amountDue ?? 0),
  };
}

function formatDisplayDate(value: string): string {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

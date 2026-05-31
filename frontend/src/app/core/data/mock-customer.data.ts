import {
  CurrentBill,
  CustomerProfile,
  QuickActionItem,
} from '../models/customer-dashboard.models';

/**
 * Mock customer data for US002 — replace with API calls later.
 * TODO: Fetch from UserService / DashboardService when backend is ready.
 */
export const MOCK_CUSTOMER: CustomerProfile = {
  name: 'John Doe',
  customerId: 'CUS102345',
  billingAddress: 'Ahmedabad, Gujarat',
  email: 'john.doe@example.com',
};

export const MOCK_CURRENT_BILL: CurrentBill = {
  billingPeriod: 'April 2026',
  dueDate: '15 May 2026',
  amountDue: 2450.75,
  paymentStatus: 'unpaid',
  payNowVisible: true,
};

export const QUICK_ACTIONS: QuickActionItem[] = [
  { label: 'View Bills', icon: 'pi pi-file', route: '/customer/bills' },
  { label: 'Pay Bill', icon: 'pi pi-wallet', route: '/customer/pay-bill' },
  { label: 'Bill History', icon: 'pi pi-history', route: '/customer/bill-history' },
  { label: 'Register Complaint', icon: 'pi pi-comment', route: '/customer/complaints/new' },
  { label: 'Complaint Status', icon: 'pi pi-info-circle', route: '/customer/complaints/status' },
];

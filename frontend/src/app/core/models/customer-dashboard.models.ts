export interface CustomerProfile {
  name: string;
  customerId: string;
  billingAddress: string;
  email: string;
}

export interface CurrentBill {
  billingPeriod: string;
  dueDate: string;
  amountDue: number;
  paymentStatus: 'paid' | 'unpaid';
  payNowVisible: boolean;
}

export interface QuickActionItem {
  label: string;
  icon: string;
  route: string;
}

export interface NavLink {
  label: string;
  route: string;
  icon: string;
}

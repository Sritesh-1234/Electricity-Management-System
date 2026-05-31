export interface AdminCustomerRecord {
  customerId: string;
  /** Numeric DB id for API calls (POST /admin/consumers) */
  customerDbId: number;
  customerName: string;
  email: string;
  phone: string;
  customerType: 'Residential' | 'Commercial';
  electricalSection: string;
  consumerNumbers: string[];
  /** Display label for AutoComplete — e.g. "CUS10234 — John Doe" */
  displayLabel: string;
}

export interface LinkedConsumerRecord {
  consumerNumber: string;
  customerId: string;
  address: string;
  phoneNumber: string;
  email: string;
  customerType: 'Residential' | 'Commercial';
  addedDate: string;
  status: 'Active' | 'Inactive';
}

export interface AdminLinkConsumerRequest {
  customerDbId: number;
  customerId: string;
  consumerNumber: string;
  address: string;
  phoneNumber: string;
  email: string;
  customerType: 'Residential' | 'Commercial';
}

export interface AdminLinkConsumerResponse {
  consumerNumber: string;
  customerId: string;
  customerName: string;
}

export type ElectricalSection =
  | 'North Zone'
  | 'South Zone'
  | 'East Zone'
  | 'West Zone'
  | 'Central Zone';

/** US013 — admin consumer list row */
export interface AdminConsumerListItem {
  consumerNumber: string;
  customerName: string;
  customerId: string;
  section: ElectricalSection;
  connectionType?: string;
  customerType: 'Residential' | 'Commercial';
  phone: string;
  email: string;
  address: string;
  /** US015 — connection state (Active = Connected, Inactive = Disconnected) */
  connectionStatus: 'Active' | 'Inactive';
  /** @deprecated Alias for connectionStatus — kept for US014 compatibility */
  status: 'Active' | 'Inactive';
  linkedDate: string;
}

export interface AdminUpdateConsumerStatusResponse {
  consumerNumber: string;
  connectionStatus: 'Active' | 'Inactive';
}

export interface AdminConsumerStats {
  total: number;
  residential: number;
  commercial: number;
  active: number;
}

export interface AdminConsumerFilterParams {
  search?: string;
  section?: string;
  customerType?: string;
}

/** US014 — update consumer request (IDs are read-only, sent for API reference) */
export interface AdminUpdateConsumerRequest {
  consumerNumber: string;
  customerId: string;
  customerName: string;
  address: string;
  phone: string;
  email: string;
  customerType: 'Residential' | 'Commercial';
}

export interface AdminUpdateConsumerResponse {
  consumerNumber: string;
  customerName: string;
  updatedDate: string;
}

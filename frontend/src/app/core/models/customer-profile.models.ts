export interface CustomerProfileView {
  fullName: string;
  phoneNumber: string;
  address: string;
  email: string;
  customerId: string;
  consumerNo?: string;
  consumerNumbers: string[];
}

export interface UpdateCustomerProfilePayload {
  fullName: string;
  phoneNumber: string;
  address: string;
}

export interface AdminCreateCustomerRequest {
  fullName: string;
  address: string;
  phoneNumber: string;
  email: string;
  customerType: string;
  userId: string;
  consumerNumber: string;
  electricalSection: string;
}

export interface AdminCreateCustomerResponse {
  customerId: string;
  customerName: string;
  email: string;
  userId: string;
  temporaryPassword: string;
  consumerNumber: string;
  firstLogin: true;
}

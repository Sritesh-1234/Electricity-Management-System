/** Customer registration form payload — US001 */
export interface CustomerRegistrationRequest {
  fullName: string;
  address: string;
  email: string;
  mobileNumber: string;
  customerType: string;
  electricitySection: string;
  userId: string;
  password: string;
  confirmPassword: string;
}

/** Registration API success response */
export interface CustomerRegistrationResponse {
  customerId: string;
  customerName: string;
  email: string;
  consumerNumber?: string;
  userId?: string;
  message: string;
}

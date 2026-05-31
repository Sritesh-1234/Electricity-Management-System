import { PaymentMethodType } from './bill-summary.models';

/** Card payment form payload */
export interface PaymentCardDetails {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
}

/** Request to process payment */
export interface ProcessPaymentRequest {
  billIds: number[];
  amount: number;
  paymentMethod: PaymentMethodType;
  cardDetails?: PaymentCardDetails;
  upiId?: string;
}

/** Successful payment response */
export interface PaymentTransactionResult {
  transactionId: string;
  paymentId: string;
  receiptNumber: string;
  transactionDate: string;
  transactionType: string;
  billNumbers: string[];
  transactionAmount: number;
  transactionStatus: 'success';
  paymentMethod: PaymentMethodType;
  cardLastFour: string;
}

export interface PaymentCheckoutSummary {
  billCount: number;
  billNumbers: string[];
  totalAmount: number;
  convenienceCharges: number;
  finalPayable: number;
  paymentMethod: PaymentMethodType;
}

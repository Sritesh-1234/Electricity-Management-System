/** US006 — Invoice / payment receipt */
export interface InvoiceConsumerDetails {
  name: string;
  consumerNumber: string;
  email: string;
  mobileNumber: string;
  billingAddress: string;
}

export interface InvoiceBillLine {
  billNumber: string;
  billingPeriod: string;
  billDate: string;
  dueDate: string;
  billAmount: number;
}

export interface InvoiceDetail {
  invoiceNumber: string;
  paymentId: string;
  transactionId: string;
  receiptNumber: string;
  transactionDate: string;
  transactionType: string;
  transactionStatus: string;
  consumer: InvoiceConsumerDetails;
  bills: InvoiceBillLine[];
  totalBillAmount: number;
  serviceCharges: number;
  tax: number;
  finalPaidAmount: number;
}

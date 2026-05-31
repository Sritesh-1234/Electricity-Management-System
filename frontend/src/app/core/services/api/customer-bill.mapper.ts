import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

import {
  BackendCustomerBillHistoryItem,
  BackendCustomerBillView,
  BackendInvoiceResponse,
  BackendPaymentProcessRequest,
  BackendPaymentProcessResponse,
} from '../../models/customer-api.models';
import { BillHistoryRecord } from '../../models/bill-history.models';
import { BillRecord } from '../../models/bill.models';
import { PaymentMethodType } from '../../models/bill-summary.models';
import { InvoiceDetail } from '../../models/invoice.models';
import {
  PaymentCardDetails,
  PaymentTransactionResult,
  ProcessPaymentRequest,
} from '../../models/payment.models';

const CONVENIENCE_CHARGE = 49;

export function mapBillViewToRecord(bill: BackendCustomerBillView): BillRecord {
  const billId = String(bill.billNumber);

  return {
    id: billId,
    consumerNo: bill.consumerNumber,
    billNumber: billId,
    paymentStatus: bill.paymentStatus.toUpperCase() === 'PAID' ? 'paid' : 'unpaid',
    connectionType: mapConnectionType(bill.connectionType),
    connectionStatus: mapConnectionStatus(bill.connectionStatus),
    mobileNumber: bill.mobileNumber ?? '—',
    billPeriod: bill.billingPeriod,
    billDate: formatDisplayDate(bill.billDate),
    dueDate: formatDisplayDate(bill.dueDate),
    disconnectionDate: bill.disconnectionDate ? formatDisplayDate(bill.disconnectionDate) : '—',
    dueAmount: toNumber(bill.dueAmount),
    payableAmount: toNumber(bill.payableAmount),
  };
}

export function mapHistoryItemToRecord(
  item: BackendCustomerBillHistoryItem,
): BillHistoryRecord {
  return {
    billId: item.billId,
    billDate: formatDisplayDate(item.billDate),
    billDateIso: toIsoDate(item.billDate),
    billingPeriod: item.billingPeriod,
    dueDate: formatDisplayDate(item.dueDate),
    dueDateIso: toIsoDate(item.dueDate),
    billAmount: toNumber(item.dueAmount),
    paymentStatus: item.paymentStatus.toUpperCase() === 'PAID' ? 'paid' : 'unpaid',
    paymentDate: item.paymentDate ? formatDisplayDate(item.paymentDate) : null,
    paymentDateIso: item.paymentDate ? toIsoDate(item.paymentDate) : null,
    modeOfPayment: item.modeOfPayment ? formatPaymentMethodLabel(item.modeOfPayment) : null,
    transactionId: item.transactionId ?? null,
  };
}

export function toBackendPaymentProcessRequest(
  request: ProcessPaymentRequest,
): BackendPaymentProcessRequest {
  const payload: BackendPaymentProcessRequest = {
    billIds: request.billIds,
    paymentMethod: mapPaymentMethodToBackend(request.paymentMethod),
  };

  if (request.cardDetails) {
    payload.cardNumber = request.cardDetails.cardNumber.replace(/\s/g, '');
    payload.expiryDate = request.cardDetails.expiryDate;
    payload.cvv = request.cardDetails.cvv;
    payload.cardholderName = request.cardDetails.cardholderName.trim();
  }

  return payload;
}

export function toPaymentTransactionResult(
  response: BackendPaymentProcessResponse,
  requestedAmount: number,
  paymentMethod: PaymentMethodType,
  cardDetails?: PaymentCardDetails,
): PaymentTransactionResult {
  return {
    transactionId: response.transactionId,
    paymentId: String(response.paymentId),
    receiptNumber: response.receiptNumber,
    transactionDate: formatDateTime(response.transactionDate),
    transactionType: formatPaymentMethodLabel(response.transactionType),
    billNumbers: (response.billNumbers ?? []).map(String),
    transactionAmount: toNumber(requestedAmount || response.transactionAmount),
    transactionStatus: 'success',
    paymentMethod,
    cardLastFour: cardDetails?.cardNumber.replace(/\s/g, '').slice(-4) ?? '****',
  };
}

export function mapInvoiceToDetail(response: BackendInvoiceResponse): InvoiceDetail {
  const bills = (response.bills ?? []).map((bill) => ({
    billNumber: String(bill.billNumber),
    billingPeriod: bill.billingPeriod,
    billDate: formatDisplayDate(bill.billDate),
    dueDate: formatDisplayDate(bill.dueDate),
    billAmount: toNumber(bill.paidAmount ?? bill.billAmount),
  }));

  const totalBillAmount = bills.reduce((sum, bill) => sum + bill.billAmount, 0);
  const finalPaidAmount = toNumber(response.transactionAmount);
  const serviceCharges = Math.max(0, Math.round((finalPaidAmount - totalBillAmount) * 100) / 100);

  return {
    invoiceNumber: response.invoiceNumber,
    paymentId: String(response.paymentId),
    transactionId: response.transactionId,
    receiptNumber: response.receiptNumber,
    transactionDate: formatDateTime(response.transactionDate),
    transactionType: formatPaymentMethodLabel(response.transactionType),
    transactionStatus: response.transactionStatus?.toUpperCase() === 'SUCCESS' ? 'SUCCESS' : response.transactionStatus,
    consumer: {
      name: response.customerName,
      consumerNumber: bills[0]?.billNumber ? response.bills[0].consumerNumber : '—',
      email: response.customerEmail,
      mobileNumber: response.customerMobile,
      billingAddress: response.billingAddress,
    },
    bills,
    totalBillAmount,
    serviceCharges,
    tax: 0,
    finalPaidAmount,
  };
}

export function mapInvoiceToTransaction(
  invoice: InvoiceDetail,
  paymentMethod: PaymentMethodType = 'credit',
): PaymentTransactionResult {
  return {
    transactionId: invoice.transactionId,
    paymentId: invoice.paymentId,
    receiptNumber: invoice.receiptNumber,
    transactionDate: invoice.transactionDate,
    transactionType: invoice.transactionType,
    billNumbers: invoice.bills.map((b) => b.billNumber),
    transactionAmount: invoice.finalPaidAmount,
    transactionStatus: 'success',
    paymentMethod,
    cardLastFour: '****',
  };
}

export function mapPaymentError(error: HttpErrorResponse) {
  return throwError(() => ({
    message: (error.error?.message as string | undefined) ?? 'Payment failed. Please try again.',
  }));
}

export function getBackendErrorMessage(error: HttpErrorResponse): string {
  return (error.error?.message as string | undefined) ?? 'Something went wrong. Please try again.';
}

function mapConnectionType(value: string): BillRecord['connectionType'] {
  return value?.toUpperCase() === 'COMMERCIAL' ? 'Commercial' : 'Domestic';
}

function mapConnectionStatus(value: string): BillRecord['connectionStatus'] {
  return value?.toUpperCase() === 'DISCONNECTED' ? 'Disconnected' : 'Connected';
}

function mapPaymentMethodToBackend(method: PaymentMethodType): string {
  const map: Record<PaymentMethodType, string> = {
    credit: 'CREDIT_CARD',
    debit: 'DEBIT_CARD',
    upi: 'UPI',
    netbanking: 'NET_BANKING',
  };
  return map[method];
}

function formatPaymentMethodLabel(value: string): string {
  const normalized = value.trim().toUpperCase().replace(/\s+/g, '_');

  const labels: Record<string, string> = {
    CREDIT_CARD: 'Credit Card',
    CREDIT: 'Credit Card',
    DEBIT_CARD: 'Debit Card',
    DEBIT: 'Debit Card',
    UPI: 'UPI',
    NET_BANKING: 'Net Banking',
  };

  return labels[normalized] ?? value;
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

function formatDateTime(value: string): string {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function toIsoDate(value: string): string {
  if (!value) {
    return '';
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toNumber(value: number | string | null | undefined): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

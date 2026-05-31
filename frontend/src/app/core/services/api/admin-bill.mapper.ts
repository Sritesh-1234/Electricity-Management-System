import { HttpErrorResponse } from '@angular/common/http';

import {
  BackendAddBillRequest,
  BackendAddBillResponse,
  BackendBillDetailResponse,
  BackendBillHistoryItemResponse,
  BackendBulkBillUploadResponse,
  BackendConsumerListItemResponse,
  BackendValidateConsumerResponse,
} from '../../models/admin-api.models';
import {
  AdminBillConsumerSummary,
  AdminBillDetail,
  AdminBillHistoryItem,
  AdminBillSearchResult,
  AdminBulkUploadResponse,
  AdminCreateBillRequest,
  AdminCreateBillResponse,
} from '../../models/admin-bill.models';
import { formatCustomerDisplayId } from './admin-consumer.mapper';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';

const MONTH_INDEX: Record<string, number> = {
  JANUARY: 0,
  FEBRUARY: 1,
  MARCH: 2,
  APRIL: 3,
  MAY: 4,
  JUNE: 5,
  JULY: 6,
  AUGUST: 7,
  SEPTEMBER: 8,
  OCTOBER: 9,
  NOVEMBER: 10,
  DECEMBER: 11,
};

export type AdminBillErrorCode = 'DUPLICATE_BILL' | 'CONSUMER_NOT_FOUND' | 'request_failed';

export function mapValidateConsumerToSummary(
  response: BackendValidateConsumerResponse,
): AdminBillConsumerSummary | null {
  if (!response.valid) {
    return null;
  }

  return {
    consumerNumber: response.consumerNumber?.trim() ?? '',
    customerName: response.customerName?.trim() ?? '',
    customerId: response.customerDisplayId || formatCustomerDisplayId(response.customerId),
    customerType: formatCustomerTypeUi(response.customerType),
    address: response.address?.trim() ?? '',
  };
}

export function mapConsumerListItemToBillSearch(
  item: BackendConsumerListItemResponse,
): AdminBillSearchResult {
  const customerId = formatCustomerDisplayId(item.customerId);
  const customerName = item.customerName?.trim() ?? '';

  return {
    customerId,
    customerDbId: item.customerId,
    customerName,
    consumerNumber: item.consumerNumber?.trim() ?? '',
    customerType: formatCustomerTypeUi(item.customerType),
    address: item.address?.trim() ?? '',
    displayLabel: `${customerId} · ${item.consumerNumber} — ${customerName}`,
  };
}

export function mapCreateBillRequest(payload: AdminCreateBillRequest): BackendAddBillRequest {
  return {
    consumerNumber: payload.consumerNumber.trim(),
    billingPeriod: payload.billingPeriod.trim().toUpperCase(),
    paymentStatus: mapPaymentStatusApi(payload.status),
    billDate: formatLocalDate(payload.billDate),
    dueDate: formatLocalDate(payload.dueDate),
    disconnectionDate: formatLocalDate(payload.disconnectionDate),
    previousReading: payload.previousReading,
    currentReading: payload.currentReading,
    serviceCharges: payload.serviceCharges ?? 0,
    fixedCharges: payload.fixedCharges ?? 0,
    otherCharges: payload.otherCharges ?? 0,
    lateFee: payload.lateFee ?? 0,
  };
}

export function mapCreateBillResponse(response: BackendAddBillResponse): AdminCreateBillResponse {
  return {
    billId: String(response.billId),
    consumerNumber: response.consumerNumber?.trim() ?? '',
    billingPeriod: formatBillingPeriodDisplay(response.billingPeriod),
    finalAmount: Number(response.dueAmount ?? 0),
  };
}

export function mapBillHistoryItem(item: BackendBillHistoryItemResponse): AdminBillHistoryItem {
  const billDate = item.billDate ?? '';
  const dueDate = item.dueDate ?? '';
  const billingPeriod = formatBillingPeriodDisplay(item.billingPeriod);

  return {
    billId: String(item.billId),
    customerId: formatCustomerDisplayId(item.customerId),
    customerName: item.customerName?.trim() ?? '',
    consumerNumber: item.consumerNumber?.trim() ?? '',
    billingPeriod,
    billingPeriodSort: billingPeriodSortKey(item.billingPeriod),
    billDate: formatDisplayDate(billDate),
    billDateSort: dateSortKey(billDate),
    dueDate: formatDisplayDate(dueDate),
    dueDateSort: dateSortKey(dueDate),
    disconnectionDate: '',
    billAmount: Number(item.billAmount ?? 0),
    lateFee: Number(item.lateFee ?? 0),
    paymentStatus: mapPaymentStatusUi(item.paymentStatus),
    paymentDate: item.paymentDate ? formatDisplayDate(item.paymentDate) : null,
  };
}

export function mapBillDetail(response: BackendBillDetailResponse): AdminBillDetail {
  const history = mapBillHistoryItem({
    billId: response.billId,
    consumerNumber: response.consumerNumber,
    customerId: response.customerId,
    customerName: response.customerName,
    billingPeriod: response.billingPeriod,
    billDate: response.billDate,
    dueDate: response.dueDate,
    billAmount: response.billAmount,
    lateFee: response.lateFee,
    dueAmount: response.dueAmount,
    paymentStatus: response.paymentStatus,
    paymentDate: response.paymentDate,
    modeOfPayment: response.modeOfPayment,
  });

  const billAmount = Number(response.billAmount ?? 0);
  const lateFee = Number(response.lateFee ?? 0);
  const taxBase = billAmount * 0.18;

  return {
    ...history,
    disconnectionDate: formatDisplayDate(response.disconnectionDate ?? ''),
    taxBreakdown: [
      { label: 'Energy Charges', amount: Math.round(billAmount * 0.72 * 100) / 100 },
      { label: 'Fixed Charges', amount: Math.round(billAmount * 0.1 * 100) / 100 },
      { label: 'GST (18%)', amount: Math.round(taxBase * 100) / 100 },
    ],
    totalAmount: billAmount + lateFee,
  };
}

export function mapBulkUploadResponse(
  response: BackendBulkBillUploadResponse,
  fileName: string,
): AdminBulkUploadResponse {
  return {
    uploadedCount: response.successCount ?? 0,
    fileName,
  };
}

export function mapCreateBillError(error: HttpErrorResponse): {
  code: AdminBillErrorCode;
  message: string;
} {
  const message = getAdminCustomerErrorMessage(error);
  const lower = message.toLowerCase();

  if (lower.includes('bill already exists')) {
    return { code: 'DUPLICATE_BILL', message };
  }
  if (lower.includes('consumer') && lower.includes('not exist')) {
    return { code: 'CONSUMER_NOT_FOUND', message };
  }

  return { code: 'request_failed', message };
}

export function parseCustomerDbId(displayId: string): number | null {
  const match = /^CUS(\d+)$/i.exec(displayId.trim());
  return match ? Number.parseInt(match[1], 10) : null;
}

function mapPaymentStatusApi(status: string): string {
  return status === 'Paid' ? 'PAID' : 'UNPAID';
}

function mapPaymentStatusUi(status: string | undefined): 'Paid' | 'Unpaid' {
  return (status ?? '').trim().toUpperCase() === 'PAID' ? 'Paid' : 'Unpaid';
}

function formatCustomerTypeUi(value: string | undefined): 'Residential' | 'Commercial' {
  return (value ?? '').trim().toUpperCase() === 'COMMERCIAL' ? 'Commercial' : 'Residential';
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(isoDate: string): string {
  if (!isoDate) {
    return '';
  }
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatBillingPeriodDisplay(period: string | undefined): string {
  if (!period?.trim()) {
    return '';
  }
  const parts = period.trim().split(/\s+/);
  if (parts.length < 2) {
    return period;
  }
  const month = parts[0].charAt(0).toUpperCase() + parts[0].slice(1).toLowerCase();
  return `${month} ${parts.slice(1).join(' ')}`;
}

function billingPeriodSortKey(period: string | undefined): number {
  if (!period?.trim()) {
    return 0;
  }
  const parts = period.trim().toUpperCase().split(/\s+/);
  const month = MONTH_INDEX[parts[0]] ?? 0;
  const year = Number.parseInt(parts[parts.length - 1], 10) || 0;
  return year * 12 + month;
}

function dateSortKey(isoDate: string): number {
  const time = new Date(isoDate).getTime();
  return Number.isNaN(time) ? 0 : time;
}

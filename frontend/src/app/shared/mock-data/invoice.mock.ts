import { InvoiceDetail } from '../../core/models/invoice.models';

/**
 * Standalone mock invoice for US006 when checkout session is unavailable.
 * TODO: Replace mock invoice fetch with backend API — invoiceService.getInvoice(transactionId)
 */
export const MOCK_INVOICE_BY_TXN: Record<string, InvoiceDetail> = {
  DEMO_TXN: buildDemoInvoice('DEMO_TXN'),
};

export function getMockInvoice(transactionId: string): InvoiceDetail | null {
  if (MOCK_INVOICE_BY_TXN[transactionId]) {
    return structuredClone(MOCK_INVOICE_BY_TXN[transactionId]);
  }
  // Generate consistent mock for any unknown TXN id (dev fallback)
  if (transactionId.startsWith('TXN')) {
    return buildDemoInvoice(transactionId);
  }
  return null;
}

function buildDemoInvoice(transactionId: string): InvoiceDetail {
  const bills = [
    {
      billNumber: 'BILL-2026-0412',
      billingPeriod: 'April 2026',
      billDate: '01 Apr 2026',
      dueDate: '15 May 2026',
      billAmount: 2450.75,
    },
    {
      billNumber: 'BILL-2026-0109',
      billingPeriod: 'January 2026',
      billDate: '01 Jan 2026',
      dueDate: '15 Feb 2026',
      billAmount: 1755.25,
    },
    {
      billNumber: 'BILL-2025-1107',
      billingPeriod: 'November 2025',
      billDate: '01 Nov 2025',
      dueDate: '15 Dec 2025',
      billAmount: 4820.0,
    },
    {
      billNumber: 'BILL-2025-0905',
      billingPeriod: 'September 2025',
      billDate: '01 Sep 2025',
      dueDate: '15 Oct 2025',
      billAmount: 3950.0,
    },
    {
      billNumber: 'BILL-2025-0703',
      billingPeriod: 'July 2025',
      billDate: '01 Jul 2025',
      dueDate: '15 Aug 2025',
      billAmount: 1890.0,
    },
  ];

  const totalBillAmount = bills.reduce((s, b) => s + b.billAmount, 0);
  const serviceCharges = 49.0;
  const tax = Math.round(totalBillAmount * 0.05 * 100) / 100;

  return {
    invoiceNumber: `INV-${transactionId.replace('TXN', '')}`,
    paymentId: `PAY${Math.floor(100000 + Math.random() * 900000)}`,
    transactionId,
    receiptNumber: `RCP${Math.floor(10000000 + Math.random() * 90000000)}`,
    transactionDate: new Date().toLocaleString('en-IN'),
    transactionType: 'Credit Card',
    transactionStatus: 'SUCCESS',
    consumer: {
      name: 'John Doe',
      consumerNumber: '1234567890123',
      email: 'john.doe@example.com',
      mobileNumber: '9876543210',
      billingAddress: 'Ahmedabad, Gujarat',
    },
    bills,
    totalBillAmount,
    serviceCharges,
    tax,
    finalPaidAmount: totalBillAmount + serviceCharges + tax,
  };
}

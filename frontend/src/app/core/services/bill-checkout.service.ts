import { Injectable, signal } from '@angular/core';

import { BillRecord } from '../models/bill.models';
import { PaymentMethodType } from '../models/bill-summary.models';
import { PaymentTransactionResult } from '../models/payment.models';

const CONVENIENCE_CHARGE = 49.0;

/**
 * Passes selected bills & payment context across US003 → US004 → US005.
 * TODO: Replace with backend checkout session when available.
 */
@Injectable({
  providedIn: 'root',
})
export class BillCheckoutService {
  private readonly checkoutBills = signal<BillRecord[]>([]);
  private readonly paymentMethod = signal<PaymentMethodType>('credit');
  private readonly lastTransaction = signal<PaymentTransactionResult | null>(null);

  setCheckoutBills(bills: BillRecord[]): void {
    this.checkoutBills.set(structuredClone(bills));
  }

  getCheckoutBills(): BillRecord[] {
    return this.checkoutBills();
  }

  hasCheckoutBills(): boolean {
    return this.checkoutBills().length > 0;
  }

  setPaymentMethod(method: PaymentMethodType): void {
    this.paymentMethod.set(method);
  }

  getPaymentMethod(): PaymentMethodType {
    return this.paymentMethod();
  }

  getBillNumbers(): string[] {
    return this.checkoutBills().map((b) => b.billNumber);
  }

  getTotalBillAmount(): number {
    return this.checkoutBills().reduce((sum, b) => sum + b.payableAmount, 0);
  }

  getConvenienceCharges(): number {
    return this.checkoutBills().length > 0 ? CONVENIENCE_CHARGE : 0;
  }

  getFinalPayable(): number {
    return this.getTotalBillAmount() + this.getConvenienceCharges();
  }

  setLastTransaction(result: PaymentTransactionResult): void {
    this.lastTransaction.set(result);
  }

  getLastTransaction(): PaymentTransactionResult | null {
    return this.lastTransaction();
  }

  clearCheckout(): void {
    this.checkoutBills.set([]);
    this.lastTransaction.set(null);
  }
}

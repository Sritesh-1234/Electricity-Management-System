import { Injectable, inject, signal } from '@angular/core';

import { BillRecord } from '../../../../core/models/bill.models';
import { PaymentMethodType } from '../../../../core/models/bill-summary.models';
import { PaymentCheckoutSummary } from '../../../../core/models/payment.models';
import { BillCheckoutService } from '../../../../core/services/bill-checkout.service';

/**
 * US005 pay-bill page state — checkout summary from BillCheckoutService.
 */
@Injectable()
export class PayBillViewService {
  private readonly checkout = inject(BillCheckoutService);

  readonly paymentMethod = signal<PaymentMethodType>('credit');
  readonly showCardForm = signal(true);

  getSummary(): PaymentCheckoutSummary {
    return {
      billCount: this.checkout.getCheckoutBills().length,
      billNumbers: this.checkout.getBillNumbers(),
      totalAmount: this.checkout.getTotalBillAmount(),
      convenienceCharges: this.checkout.getConvenienceCharges(),
      finalPayable: this.checkout.getFinalPayable(),
      paymentMethod: this.paymentMethod(),
    };
  }

  hasBills(): boolean {
    return this.checkout.hasCheckoutBills();
  }

  getBills(): BillRecord[] {
    return this.checkout.getCheckoutBills();
  }

  initFromCheckout(): void {
    const method = this.checkout.getPaymentMethod();
    this.paymentMethod.set(method === 'upi' ? 'upi' : method === 'debit' ? 'debit' : 'credit');
    this.updateCardFormVisibility();
  }

  setPaymentMethod(method: PaymentMethodType): void {
    this.paymentMethod.set(method);
    this.checkout.setPaymentMethod(method);
    this.updateCardFormVisibility();
  }

  private updateCardFormVisibility(): void {
    const method = this.paymentMethod();
    this.showCardForm.set(method === 'credit' || method === 'debit');
  }
}

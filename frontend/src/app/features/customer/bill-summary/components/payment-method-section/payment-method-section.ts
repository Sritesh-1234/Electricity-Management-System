import { Component, inject } from '@angular/core';

import { PaymentMethodType } from '../../../../../core/models/bill-summary.models';
import { BillSummaryViewService } from '../../services/bill-summary-view.service';

interface PaymentOption {
  value: PaymentMethodType;
  label: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-payment-method-section',
  imports: [],
  templateUrl: './payment-method-section.html',
  styles: ``,
})
export class PaymentMethodSection {
  private readonly summaryView = inject(BillSummaryViewService);

  readonly paymentMethod = this.summaryView.paymentMethod;

  readonly methods: PaymentOption[] = [
    { value: 'debit', label: 'Debit Card', description: 'Bank debit cards', icon: 'pi pi-wallet' },
    { value: 'credit', label: 'Credit Card', description: 'Visa, Mastercard, RuPay', icon: 'pi pi-credit-card' },
    { value: 'upi', label: 'UPI', description: 'Google Pay, PhonePe, Paytm', icon: 'pi pi-mobile' },
  ];

  selectMethod(method: PaymentMethodType): void {
    this.summaryView.setPaymentMethod(method);
  }
}

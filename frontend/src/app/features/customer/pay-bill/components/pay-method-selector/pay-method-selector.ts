import { Component, inject } from '@angular/core';

import { PaymentMethodType } from '../../../../../core/models/bill-summary.models';
import { PayBillViewService } from '../../services/pay-bill-view.service';

@Component({
  selector: 'app-pay-method-selector',
  imports: [],
  templateUrl: './pay-method-selector.html',
  styles: ``,
})
export class PayMethodSelector {
  private readonly payBillView = inject(PayBillViewService);

  readonly paymentMethod = this.payBillView.paymentMethod;

  readonly methods: { value: PaymentMethodType; label: string; icon: string }[] = [
    { value: 'debit', label: 'Debit Card', icon: 'pi pi-wallet' },
    { value: 'credit', label: 'Credit Card', icon: 'pi pi-credit-card' },
    { value: 'upi', label: 'UPI', icon: 'pi pi-mobile' },
  ];

  select(method: PaymentMethodType): void {
    this.payBillView.setPaymentMethod(method);
  }
}

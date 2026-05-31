import { Component, inject } from '@angular/core';

import { InvoiceViewService } from '../../services/invoice-view.service';

@Component({
  selector: 'app-invoice-payment-card',
  imports: [],
  templateUrl: './invoice-payment-card.html',
  styles: ``,
})
export class InvoicePaymentCard {
  readonly invoice = inject(InvoiceViewService).invoice;
}

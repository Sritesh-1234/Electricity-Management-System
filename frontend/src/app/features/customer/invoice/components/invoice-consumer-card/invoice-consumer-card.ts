import { Component, inject } from '@angular/core';

import { InvoiceViewService } from '../../services/invoice-view.service';

@Component({
  selector: 'app-invoice-consumer-card',
  imports: [],
  templateUrl: './invoice-consumer-card.html',
  styles: ``,
})
export class InvoiceConsumerCard {
  readonly invoice = inject(InvoiceViewService).invoice;
}

import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';

import { InvoiceViewService } from '../../services/invoice-view.service';

@Component({
  selector: 'app-invoice-summary-card',
  imports: [DecimalPipe],
  templateUrl: './invoice-summary-card.html',
  styles: ``,
})
export class InvoiceSummaryCard {
  readonly invoice = inject(InvoiceViewService).invoice;
}

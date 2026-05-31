import { Component, inject } from '@angular/core';

import { PROJECT_NAME } from '../../../../home/data/home-dashboard.data';
import { InvoiceViewService } from '../../services/invoice-view.service';

@Component({
  selector: 'app-invoice-header',
  imports: [],
  templateUrl: './invoice-header.html',
  styles: ``,
})
export class InvoiceHeader {
  private readonly invoiceView = inject(InvoiceViewService);

  readonly projectName = PROJECT_NAME;
  readonly invoice = this.invoiceView.invoice;
}

import { Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';

import { BillsViewService } from '../../services/bills-view.service';

@Component({
  selector: 'app-bills-header',
  imports: [RouterLink, Button],
  templateUrl: './bills-header.html',
  styles: ``,
})
export class BillsHeader {
  private readonly billsView = inject(BillsViewService);

  readonly paySelected = output<void>();
  readonly paymentSummary = this.billsView.paymentSummary;

  onPaySelected(): void {
    this.paySelected.emit();
  }
}

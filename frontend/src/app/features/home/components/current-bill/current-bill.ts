import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';

import { CustomerDashboardViewService } from '../../services/customer-dashboard-view.service';

@Component({
  selector: 'app-current-bill',
  imports: [DecimalPipe, Tag, Button],
  templateUrl: './current-bill.html',
  styles: ``,
})
export class CurrentBill {
  private readonly dashboardView = inject(CustomerDashboardViewService);

  readonly bill = computed(() => this.dashboardView.currentBill());

  readonly statusSeverity = computed((): 'success' | 'warn' => {
    return this.bill()?.paymentStatus === 'paid' ? 'success' : 'warn';
  });

  readonly statusLabel = computed(() => {
    return this.bill()?.paymentStatus === 'paid' ? 'Paid' : 'Unpaid';
  });

  payNow(): void {
    this.dashboardView.payCurrentBill();
  }
}

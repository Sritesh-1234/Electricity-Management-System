import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Avatar } from 'primeng/avatar';

import { CustomerDashboardViewService } from '../../services/customer-dashboard-view.service';

@Component({
  selector: 'app-welcome-card',
  imports: [Avatar, DecimalPipe],
  templateUrl: './welcome-card.html',
  styles: ``,
})
export class WelcomeCard {
  private readonly dashboardView = inject(CustomerDashboardViewService);

  readonly customer = this.dashboardView.customer;
  readonly statusChips = this.dashboardView.statusChips;

  readonly billOverview = computed(() => {
    const bill = this.dashboardView.currentBill();
    return {
      amountDue: bill?.amountDue ?? 0,
      dueDate: bill?.dueDate ?? '—',
      paymentStatus: bill?.paymentStatus ?? 'unpaid',
    };
  });
}

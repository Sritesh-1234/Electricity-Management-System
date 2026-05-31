import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';

import {
  BillsViewService,
  ConnectionTypeFilter,
  PaymentStatusFilter,
} from '../../services/bills-view.service';

@Component({
  selector: 'app-bills-filters',
  imports: [FormsModule, IconField, InputIcon, InputText, Select],
  templateUrl: './bills-filters.html',
  styles: ``,
})
export class BillsFilters {
  private readonly billsView = inject(BillsViewService);

  readonly paymentOptions = [
    { label: 'All Status', value: 'all' as PaymentStatusFilter },
    { label: 'Paid', value: 'paid' as PaymentStatusFilter },
    { label: 'Unpaid', value: 'unpaid' as PaymentStatusFilter },
  ];

  readonly connectionOptions = [
    { label: 'All Types', value: 'all' as ConnectionTypeFilter },
    { label: 'Domestic', value: 'Domestic' as ConnectionTypeFilter },
    { label: 'Commercial', value: 'Commercial' as ConnectionTypeFilter },
  ];

  search = '';
  paymentFilter: PaymentStatusFilter = 'all';
  connectionFilter: ConnectionTypeFilter = 'all';

  onSearchChange(): void {
    this.billsView.setSearch(this.search);
  }

  onPaymentChange(): void {
    this.billsView.setPaymentFilter(this.paymentFilter);
  }

  onConnectionChange(): void {
    this.billsView.setConnectionFilter(this.connectionFilter);
  }
}

import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { Select } from 'primeng/select';

import {
  BillHistoryViewService,
  HistoryPaymentFilter,
  HistorySortBy,
  HistorySortOrder,
} from '../../services/bill-history-view.service';

@Component({
  selector: 'app-bill-history-filters',
  imports: [FormsModule, Select, DatePicker, Button],
  templateUrl: './bill-history-filters.html',
  styles: ``,
})
export class BillHistoryFilters {
  private readonly historyView = inject(BillHistoryViewService);

  readonly paymentOptions = [
    { label: 'All', value: 'all' as HistoryPaymentFilter },
    { label: 'Paid', value: 'paid' as HistoryPaymentFilter },
    { label: 'Unpaid', value: 'unpaid' as HistoryPaymentFilter },
  ];

  readonly sortByOptions = [
    { label: 'Bill Date', value: 'billDate' as HistorySortBy },
    { label: 'Due Date', value: 'dueDate' as HistorySortBy },
    { label: 'Bill Amount', value: 'billAmount' as HistorySortBy },
  ];

  readonly sortOrderOptions = [
    { label: 'Ascending', value: 'asc' as HistorySortOrder },
    { label: 'Descending', value: 'desc' as HistorySortOrder },
  ];

  paymentFilter: HistoryPaymentFilter = 'all';
  sortBy: HistorySortBy = 'billDate';
  sortOrder: HistorySortOrder = 'desc';
  fromDate: Date = this.historyView.fromDate();
  toDate: Date = this.historyView.toDate();

  onPaymentChange(): void {
    this.historyView.setPaymentFilter(this.paymentFilter);
  }

  onSortByChange(): void {
    this.historyView.setSortBy(this.sortBy);
  }

  onSortOrderChange(): void {
    this.historyView.setSortOrder(this.sortOrder);
  }

  onFromDateChange(): void {
    this.historyView.setFromDate(this.fromDate);
  }

  onToDateChange(): void {
    this.historyView.setToDate(this.toDate);
  }

  resetFilters(): void {
    this.historyView.resetFilters();
    this.syncFromService();
  }

  /** Keep dropdowns in sync after reset from empty state or page */
  syncFromService(): void {
    this.paymentFilter = this.historyView.paymentStatusFilter();
    this.sortBy = this.historyView.sortBy();
    this.sortOrder = this.historyView.sortOrder();
    this.fromDate = this.historyView.fromDate();
    this.toDate = this.historyView.toDate();
  }
}

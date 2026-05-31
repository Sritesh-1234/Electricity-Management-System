import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';

import {
  ComplaintStatusFilter,
  ComplaintTypeFilter,
} from '../../../../../core/models/complaint.models';
import { ComplaintHistoryViewService } from '../../services/complaint-history-view.service';

@Component({
  selector: 'app-complaint-history-filters',
  imports: [FormsModule, InputText, IconField, InputIcon, Select, DatePicker, Button],
  templateUrl: './complaint-history-filters.html',
  styles: ``,
})
export class ComplaintHistoryFilters {
  private readonly historyView = inject(ComplaintHistoryViewService);

  readonly typeOptions: { label: string; value: ComplaintTypeFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Billing Issue', value: 'Billing Issue' },
    { label: 'Power Outage', value: 'Power Outage' },
    { label: 'Meter Reading', value: 'Meter Reading Issue' },
  ];

  readonly statusOptions: { label: string; value: ComplaintStatusFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Resolved', value: 'Resolved' },
  ];

  searchId = '';
  typeFilter: ComplaintTypeFilter = 'all';
  statusFilter: ComplaintStatusFilter = 'all';
  fromDate: Date = this.historyView.fromDate();
  toDate: Date = this.historyView.toDate();

  onSearchChange(): void {
    this.historyView.setSearchId(this.searchId);
  }

  onTypeChange(): void {
    this.historyView.setTypeFilter(this.typeFilter);
  }

  onStatusChange(): void {
    this.historyView.setStatusFilter(this.statusFilter);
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

  syncFromService(): void {
    this.searchId = this.historyView.searchId();
    this.typeFilter = this.historyView.typeFilter();
    this.statusFilter = this.historyView.statusFilter();
    this.fromDate = this.historyView.fromDate();
    this.toDate = this.historyView.toDate();
  }
}

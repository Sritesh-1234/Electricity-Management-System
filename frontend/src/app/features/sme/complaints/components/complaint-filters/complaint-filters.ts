import { Component, input, output } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';

import {
  SME_COMPLAINT_PRIORITY_OPTIONS,
  SME_COMPLAINT_STATUS_OPTIONS,
  SME_COMPLAINT_TYPE_OPTIONS,
} from '../../pages/complaints-list/complaints-list.constants';

@Component({
  selector: 'app-sme-complaint-filters',
  imports: [ReactiveFormsModule, FormsModule, InputText, Select, DatePicker, Button],
  templateUrl: './complaint-filters.html',
  styleUrl: './complaint-filters.scss',
})
export class SmeComplaintFiltersComponent {
  readonly searchForm = input.required<FormGroup>();
  readonly dateRange = input<Date[] | null>(null);
  readonly dateRangeChange = output<Date[] | null>();
  readonly search = output<void>();
  readonly reset = output<void>();

  readonly typeOptions = SME_COMPLAINT_TYPE_OPTIONS;
  readonly statusOptions = SME_COMPLAINT_STATUS_OPTIONS;
  readonly priorityOptions = SME_COMPLAINT_PRIORITY_OPTIONS;

  onDateRangeChange(value: Date[] | null): void {
    this.dateRangeChange.emit(value);
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { Skeleton } from 'primeng/skeleton';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { SmeComplaintService } from '../../../../../core/services/api/sme-complaint.service';
import { SmeNavbar } from '../../../components/sme-navbar/sme-navbar';
import { SmeComplaintFiltersComponent } from '../../components/complaint-filters/complaint-filters';
import { SmeComplaintTableComponent } from '../../components/complaint-table/complaint-table';
import {
  SmeComplaintRecord,
  SmeComplaintSearchFilters,
  SmeComplaintSummaryStats,
} from '../../models/sme-complaint.models';
import {
  DEFAULT_SME_COMPLAINT_FILTERS,
  SME_STAT_CARDS,
  SmeStatKey,
} from './complaints-list.constants';

@Component({
  selector: 'app-sme-complaints-list',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Card,
    Button,
    Skeleton,
    Toast,
    SmeNavbar,
    SmeComplaintFiltersComponent,
    SmeComplaintTableComponent,
  ],
  templateUrl: './complaints-list.html',
  styleUrl: './complaints-list.scss',
  providers: [MessageService],
})
export class SmeComplaintsListPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly smeComplaintService = inject(SmeComplaintService);
  private readonly messageService = inject(MessageService);

  readonly statCards = SME_STAT_CARDS;

  readonly loading = signal(true);
  readonly searching = signal(false);
  readonly exporting = signal<'pdf' | 'csv' | null>(null);
  readonly assignedComplaints = signal<SmeComplaintRecord[]>([]);
  readonly summaryStats = signal<SmeComplaintSummaryStats>({
    totalAssigned: 0,
    inProgress: 0,
    resolved: 0,
    pending: 0,
    highPriority: 0,
  });
  readonly appliedFilters = signal<SmeComplaintSearchFilters>({ ...DEFAULT_SME_COMPLAINT_FILTERS });

  searchForm!: FormGroup;
  dateRange: Date[] | null = null;

  ngOnInit(): void {
    this.buildForm();
    this.fetchComplaints(this.appliedFilters(), true);
  }

  private buildForm(): void {
    this.searchForm = this.fb.group({
      customerQuery: [''],
      complaintId: [''],
      complaintType: ['All'],
      status: ['All'],
      priority: ['All'],
    });
  }

  private filtersFromForm(): SmeComplaintSearchFilters {
    const raw = this.searchForm.getRawValue();
    return {
      customerQuery: raw.customerQuery?.trim() ?? '',
      complaintId: raw.complaintId?.trim() ?? '',
      complaintType: raw.complaintType,
      status: raw.status,
      priority: raw.priority,
      dateFrom: this.dateRange?.[0] ?? null,
      dateTo: this.dateRange?.[1] ?? null,
    };
  }

  private fetchComplaints(filters: SmeComplaintSearchFilters, initial = false): void {
    if (initial) {
      this.loading.set(true);
    } else {
      this.searching.set(true);
    }

    this.smeComplaintService
      .searchComplaintsWithSummary(filters)
      .pipe(
        finalize(() => {
          this.loading.set(false);
          this.searching.set(false);
        }),
      )
      .subscribe({
        next: ({ complaints, stats }) => {
          this.assignedComplaints.set(complaints);
          this.summaryStats.set(stats);
          this.appliedFilters.set(filters);
        },
        error: (err: { message?: string }) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.message ?? 'Failed to load complaints',
            life: 4000,
          });
        },
      });
  }

  getStatValue(key: SmeStatKey): number {
    return this.summaryStats()[key];
  }

  runSearch(): void {
    this.fetchComplaints(this.filtersFromForm());
  }

  resetFilters(): void {
    this.searchForm.reset({
      customerQuery: '',
      complaintId: '',
      complaintType: 'All',
      status: 'All',
      priority: 'All',
    });
    this.dateRange = null;
    this.fetchComplaints({ ...DEFAULT_SME_COMPLAINT_FILTERS });
  }

  exportList(format: 'pdf' | 'csv'): void {
    const complaints = this.assignedComplaints();
    if (complaints.length === 0) {
      return;
    }

    this.exporting.set(format);
    this.smeComplaintService
      .exportComplaints(
        {
          format,
          complaintIds: complaints.map((c) => c.complaintId),
        },
        this.appliedFilters(),
      )
      .pipe(finalize(() => this.exporting.set(null)))
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Export Complete',
            detail: format === 'pdf' ? 'PDF exported successfully' : 'CSV exported successfully',
            life: 4000,
          });
        },
        error: (err: { message?: string }) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Export Failed',
            detail: err.message ?? 'Could not export complaints',
            life: 4000,
          });
        },
      });
  }
}

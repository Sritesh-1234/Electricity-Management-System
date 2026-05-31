import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { DatePicker } from 'primeng/datepicker';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import {
  AdminComplaintPriority,
  AdminComplaintRecord,
  AdminComplaintSearchFilters,
  AdminComplaintStatus,
} from '../../../../../core/models/admin-complaint.models';
import { AdminComplaintService } from '../../../../../core/services/api/admin-complaint.service';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import {
  ADMIN_COMPLAINT_STATUS_OPTIONS,
  ADMIN_COMPLAINT_TYPE_OPTIONS,
  COMPLAINT_STAT_CARDS,
  ComplaintStatKey,
  DEFAULT_ADMIN_COMPLAINT_FILTERS,
} from './admin-complaints.constants';

@Component({
  selector: 'app-admin-complaints',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    Card,
    Button,
    InputText,
    Select,
    DatePicker,
    TableModule,
    Tag,
    Dialog,
    Skeleton,
    Toast,
    AdminNavbar,
  ],
  templateUrl: './admin-complaints.html',
  styleUrl: './admin-complaints.scss',
  providers: [MessageService],
})
export class AdminComplaintsPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminComplaintService = inject(AdminComplaintService);
  private readonly messageService = inject(MessageService);

  readonly statCards = COMPLAINT_STAT_CARDS;
  readonly typeOptions = ADMIN_COMPLAINT_TYPE_OPTIONS;
  readonly statusOptions = ADMIN_COMPLAINT_STATUS_OPTIONS;
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly exporting = signal<'pdf' | 'csv' | null>(null);
  readonly allComplaints = signal<AdminComplaintRecord[]>([]);
  readonly appliedFilters = signal<AdminComplaintSearchFilters>({ ...DEFAULT_ADMIN_COMPLAINT_FILTERS });
  readonly detailVisible = signal(false);
  readonly selectedComplaint = signal<AdminComplaintRecord | null>(null);

  searchForm!: FormGroup;
  dateRange: Date[] | null = null;

  readonly filteredComplaints = computed(() =>
    this.adminComplaintService.filterComplaintsLocal(
      this.allComplaints(),
      this.appliedFilters(),
    ),
  );

  readonly summaryStats = computed(() =>
    this.adminComplaintService.getSummaryStats(this.filteredComplaints()),
  );

  readonly isEmpty = computed(() => !this.loading() && this.filteredComplaints().length === 0);

  ngOnInit(): void {
    this.buildForms();
    this.loadComplaints();
  }

  private buildForms(): void {
    this.searchForm = this.fb.group({
      customerQuery: [''],
      complaintId: [''],
      complaintType: ['All'],
      status: ['All'],
    });
  }

  private loadComplaints(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.adminComplaintService
      .getComplaints()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (complaints) => {
          this.allComplaints.set(complaints);
          this.appliedFilters.set({ ...DEFAULT_ADMIN_COMPLAINT_FILTERS });
        },
        error: (err: { message?: string }) => {
          this.loadError.set(err?.message ?? 'Unable to load complaints.');
          this.allComplaints.set([]);
        },
      });
  }

  getStatValue(key: ComplaintStatKey): number {
    return this.summaryStats()[key];
  }

  runSearch(): void {
    const raw = this.searchForm.getRawValue();
    const filters: AdminComplaintSearchFilters = {
      customerQuery: raw.customerQuery?.trim() ?? '',
      complaintId: raw.complaintId?.trim() ?? '',
      complaintType: raw.complaintType,
      status: raw.status,
      dateFrom: this.dateRange?.[0] ?? null,
      dateTo: this.dateRange?.[1] ?? null,
    };

    this.loading.set(true);
    this.loadError.set(null);
    this.adminComplaintService
      .searchComplaints(filters)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (complaints) => {
          this.allComplaints.set(complaints);
          this.appliedFilters.set(filters);
          if (complaints.length === 0) {
            this.messageService.add({
              severity: 'info',
              summary: 'Search',
              detail: 'No complaints found for the selected criteria.',
              life: 3500,
            });
          }
        },
        error: (err: { message?: string }) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.message ?? 'Unable to search complaints.',
            life: 4000,
          });
        },
      });
  }

  resetFilters(): void {
    this.searchForm.reset({
      customerQuery: '',
      complaintId: '',
      complaintType: 'All',
      status: 'All',
    });
    this.dateRange = null;
    this.loadComplaints();
    this.messageService.add({
      severity: 'info',
      summary: 'Filters',
      detail: 'Filters cleared',
      life: 2500,
    });
  }

  openDetails(complaint: AdminComplaintRecord): void {
    this.selectedComplaint.set(complaint);
    this.detailVisible.set(true);
  }

  exportList(format: 'pdf' | 'csv'): void {
    const complaints = this.filteredComplaints();
    if (complaints.length === 0) {
      return;
    }

    this.exporting.set(format);
    this.adminComplaintService
      .exportComplaints({
        format,
        complaintIds: complaints.map((c) => c.complaintId),
      })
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
      });
  }

  statusSeverity(status: AdminComplaintStatus): 'danger' | 'warn' | 'info' | 'success' | 'secondary' {
    switch (status) {
      case 'Open':
        return 'danger';
      case 'In Progress':
        return 'warn';
      case 'Assigned to SME':
        return 'info';
      case 'Resolved':
        return 'success';
      default:
        return 'secondary';
    }
  }

  prioritySeverity(priority: AdminComplaintPriority): 'danger' | 'warn' | 'secondary' {
    switch (priority) {
      case 'Critical':
      case 'High':
        return 'danger';
      case 'Medium':
        return 'warn';
      default:
        return 'secondary';
    }
  }
}

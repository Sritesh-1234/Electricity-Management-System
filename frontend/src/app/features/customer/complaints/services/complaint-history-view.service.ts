import { Injectable, computed, inject, signal } from '@angular/core';

import {
  ComplaintHistoryRecord,
  ComplaintHistorySummaryStats,
  ComplaintStatusFilter,
  ComplaintTypeFilter,
} from '../../../../core/models/complaint.models';
import { ComplaintService } from '../../../../core/services/api/complaint.service';
import { getDefaultComplaintHistoryDateRange } from '../../../../shared/mock-data/complaint-history.mock';

@Injectable()
export class ComplaintHistoryViewService {
  private readonly complaintService = inject(ComplaintService);

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly allRecords = signal<ComplaintHistoryRecord[]>([]);

  readonly searchId = signal('');
  readonly typeFilter = signal<ComplaintTypeFilter>('all');
  readonly statusFilter = signal<ComplaintStatusFilter>('all');

  private readonly defaultRange = getDefaultComplaintHistoryDateRange();
  readonly fromDate = signal<Date>(this.defaultRange.from);
  readonly toDate = signal<Date>(this.defaultRange.to);

  readonly selectedRecord = signal<ComplaintHistoryRecord | null>(null);
  readonly detailVisible = signal(false);

  readonly filteredRecords = computed(() => {
    let list = [...this.allRecords()];
    const idSearch = this.searchId().trim().toUpperCase();
    const type = this.typeFilter();
    const status = this.statusFilter();
    const from = this.toIsoDate(this.fromDate());
    const to = this.toIsoDate(this.toDate());

    if (idSearch) {
      list = list.filter((r) => r.complaintId.toUpperCase().includes(idSearch));
    }
    if (type !== 'all') {
      list = list.filter((r) => r.complaintType === type);
    }
    if (status !== 'all') {
      list = list.filter((r) => r.status === status);
    }
    list = list.filter((r) => r.submissionDateIso >= from && r.submissionDateIso <= to);

    return list.sort((a, b) => b.submissionDateIso.localeCompare(a.submissionDateIso));
  });

  readonly summaryStats = computed<ComplaintHistorySummaryStats>(() => {
    const records = this.filteredRecords();
    return {
      totalComplaints: records.length,
      openComplaints: records.filter(
        (r) => r.status === 'Pending' || r.status === 'In Progress',
      ).length,
      resolvedComplaints: records.filter((r) => r.status === 'Resolved').length,
      closedComplaints: records.filter((r) => r.status === 'Closed').length,
    };
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.loadError() && this.filteredRecords().length === 0,
  );

  loadHistory(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.complaintService.getComplaintHistory().subscribe({
      next: (records) => {
        this.allRecords.set(records);
        this.loading.set(false);
      },
      error: (err: { message?: string }) => {
        this.allRecords.set([]);
        this.loadError.set(err?.message ?? 'Unable to load complaint history');
        this.loading.set(false);
      },
    });
  }

  setSearchId(value: string): void {
    this.searchId.set(value);
  }

  setTypeFilter(value: ComplaintTypeFilter): void {
    this.typeFilter.set(value);
  }

  setStatusFilter(value: ComplaintStatusFilter): void {
    this.statusFilter.set(value);
  }

  setFromDate(value: Date | null): void {
    if (value) {
      this.fromDate.set(value);
    }
  }

  setToDate(value: Date | null): void {
    if (value) {
      this.toDate.set(value);
    }
  }

  resetFilters(): void {
    const range = getDefaultComplaintHistoryDateRange();
    this.searchId.set('');
    this.typeFilter.set('all');
    this.statusFilter.set('all');
    this.fromDate.set(range.from);
    this.toDate.set(range.to);
  }

  openDetail(record: ComplaintHistoryRecord): void {
    this.selectedRecord.set(record);
    this.detailVisible.set(true);
  }

  closeDetail(): void {
    this.detailVisible.set(false);
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

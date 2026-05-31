import { Injectable, computed, inject, signal } from '@angular/core';

import {
  ComplaintRecord,
  ComplaintStatusFilter,
} from '../../../../core/models/complaint.models';
import { ComplaintService } from '../../../../core/services/api/complaint.service';

@Injectable()
export class ComplaintStatusViewService {
  private readonly complaintService = inject(ComplaintService);

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly allComplaints = signal<ComplaintRecord[]>([]);

  readonly searchComplaintId = signal('');
  readonly statusFilter = signal<ComplaintStatusFilter>('all');

  readonly filteredRecent = computed(() => {
    let list = this.allComplaints();
    const filter = this.statusFilter();
    if (filter !== 'all') {
      list = list.filter((c) => c.status === filter);
    }
    return list.slice(0, 8);
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.loadError() && this.filteredRecent().length === 0,
  );

  loadComplaints(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.complaintService.getComplaints().subscribe({
      next: (records) => {
        this.allComplaints.set(records);
        this.loading.set(false);
      },
      error: (err: { message?: string }) => {
        this.allComplaints.set([]);
        this.loadError.set(err?.message ?? 'Unable to load complaints');
        this.loading.set(false);
      },
    });
  }

  setSearchId(value: string): void {
    this.searchComplaintId.set(value.trim().toUpperCase());
  }

  setStatusFilter(value: ComplaintStatusFilter): void {
    this.statusFilter.set(value);
  }

  reset(): void {
    this.searchComplaintId.set('');
    this.statusFilter.set('all');
  }
}

import { Injectable, computed, inject, signal } from '@angular/core';

import {
  ComplaintRecord,
  ComplaintSummaryStats,
} from '../../../../core/models/complaint.models';
import { ComplaintService } from '../../../../core/services/api/complaint.service';

@Injectable()
export class ComplaintsViewService {
  private readonly complaintService = inject(ComplaintService);

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly complaints = signal<ComplaintRecord[]>([]);

  readonly summaryStats = computed<ComplaintSummaryStats>(() => {
    const list = this.complaints();
    const open = list.filter((c) => c.status === 'Pending' || c.status === 'In Progress');
    const resolved = list.filter((c) => c.status === 'Resolved');
    return {
      totalComplaints: list.length,
      openComplaints: open.length,
      resolvedComplaints: resolved.length,
      avgResolutionTime: '2.5 Days',
    };
  });

  loadComplaints(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.complaintService.getComplaints().subscribe({
      next: (records) => {
        this.complaints.set(records);
        this.loading.set(false);
      },
      error: (err: { message?: string }) => {
        this.complaints.set([]);
        this.loadError.set(err?.message ?? 'Unable to load complaints');
        this.loading.set(false);
      },
    });
  }

}

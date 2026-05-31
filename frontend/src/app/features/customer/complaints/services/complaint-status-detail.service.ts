import { Injectable, inject, signal } from '@angular/core';

import { ComplaintTrackingDetail } from '../../../../core/models/complaint.models';
import { ComplaintService } from '../../../../core/services/api/complaint.service';

@Injectable()
export class ComplaintStatusDetailService {
  private readonly complaintService = inject(ComplaintService);

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly detail = signal<ComplaintTrackingDetail | null>(null);

  loadTracking(complaintId: string): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.detail.set(null);

    this.complaintService.getComplaintTracking(complaintId).subscribe({
      next: (data) => {
        this.detail.set(data);
        this.loading.set(false);
      },
      error: (err: { message?: string }) => {
        this.loadError.set(err?.message ?? 'Complaint not found');
        this.loading.set(false);
      },
    });
  }
}

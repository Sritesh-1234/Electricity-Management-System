import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { Timeline } from 'primeng/timeline';

import { ComplaintTimelineStep } from '../../../../../core/models/complaint.models';
import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { ComplaintStatusDetailService } from '../../services/complaint-status-detail.service';

/**
 * US009 — Complaint tracking detail page.
 * TODO: canActivate: [customerAuthGuard] when authentication is ready.
 */
@Component({
  selector: 'app-complaint-status-detail',
  imports: [HomeNavbar, RouterLink, Button, Tag, Timeline],
  templateUrl: './complaint-status-detail.html',
  providers: [ComplaintStatusDetailService],
  styles: `
    :host ::ng-deep .complaint-timeline .p-timeline-event-opposite {
      display: none;
    }
    :host ::ng-deep .complaint-timeline .p-timeline-event-content {
      padding-top: 0;
    }
  `,
})
export class ComplaintStatusDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly detailService = inject(ComplaintStatusDetailService);

  readonly loading = this.detailService.loading;
  readonly loadError = this.detailService.loadError;
  readonly detail = this.detailService.detail;

  complaintId = '';

  ngOnInit(): void {
    this.complaintId = this.route.snapshot.paramMap.get('complaintId') ?? '';
    if (!this.complaintId) {
      this.router.navigate(['/customer/complaints/status']);
      return;
    }
    this.detailService.loadTracking(this.complaintId);
  }

  retry(): void {
    this.detailService.loadTracking(this.complaintId);
  }

  statusSeverity(status: string): 'warn' | 'info' | 'success' | 'secondary' {
    switch (status) {
      case 'Pending':
        return 'warn';
      case 'In Progress':
        return 'info';
      case 'Resolved':
        return 'success';
      default:
        return 'secondary';
    }
  }

  timelineIcon(step: ComplaintTimelineStep): string {
    if (step.state === 'done') {
      return 'pi pi-check';
    }
    if (step.state === 'active') {
      return 'pi pi-spin pi-spinner';
    }
    return 'pi pi-circle';
  }

  timelineMarkerClass(step: ComplaintTimelineStep): string {
    if (step.state === 'done') {
      return 'bg-emerald-500 text-white';
    }
    if (step.state === 'active') {
      return 'bg-accent-gradient text-[var(--color-on-accent)]';
    }
    return 'border-2 border-theme bg-surface text-theme-muted';
  }
}

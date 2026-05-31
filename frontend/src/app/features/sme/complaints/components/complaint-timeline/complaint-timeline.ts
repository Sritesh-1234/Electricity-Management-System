import { Component, computed, input } from '@angular/core';
import { Timeline } from 'primeng/timeline';

import { AdminComplaintStatus } from '../../../../../core/models/admin-complaint.models';
import { AdminComplaintTimelineStep } from '../../models/sme-complaint.models';
import { buildSmeComplaintTimeline } from '../../pages/complaint-details/complaint-details.constants';

@Component({
  selector: 'app-sme-complaint-timeline',
  imports: [Timeline],
  templateUrl: './complaint-timeline.html',
  styleUrl: './complaint-timeline.scss',
})
export class SmeComplaintTimelineComponent {
  readonly status = input.required<AdminComplaintStatus>();

  readonly timeline = computed(() => buildSmeComplaintTimeline(this.status()));

  timelineIcon(step: AdminComplaintTimelineStep): string {
    if (step.state === 'done') {
      return 'pi pi-check';
    }
    if (step.state === 'active') {
      return 'pi pi-spin pi-spinner';
    }
    return 'pi pi-circle';
  }

  timelineMarkerClass(step: AdminComplaintTimelineStep): string {
    if (step.state === 'done') {
      return 'bg-emerald-500 text-white';
    }
    if (step.state === 'active') {
      return 'bg-accent-gradient text-[var(--color-on-accent)]';
    }
    return 'border-2 border-theme bg-surface text-theme-muted';
  }
}

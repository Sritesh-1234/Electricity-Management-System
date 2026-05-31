import { Component, input } from '@angular/core';
import { Tag } from 'primeng/tag';

import {
  AdminComplaintPriority,
  AdminComplaintStatus,
} from '../../../../../core/models/admin-complaint.models';
import { SmeComplaintRecord } from '../../models/sme-complaint.models';

@Component({
  selector: 'app-sme-complaint-summary',
  imports: [Tag],
  templateUrl: './complaint-summary.html',
  styleUrl: './complaint-summary.scss',
})
export class SmeComplaintSummaryComponent {
  readonly complaint = input.required<SmeComplaintRecord>();

  statusSeverity(status: AdminComplaintStatus): 'danger' | 'warn' | 'success' | 'secondary' {
    switch (status) {
      case 'Open':
        return 'danger';
      case 'In Progress':
      case 'Assigned to SME':
        return 'warn';
      case 'Resolved':
        return 'success';
      default:
        return 'secondary';
    }
  }

  displayStatus(status: AdminComplaintStatus): string {
    return status;
  }

  prioritySeverity(priority: AdminComplaintPriority): 'danger' | 'warn' | 'success' | 'secondary' {
    switch (priority) {
      case 'Critical':
        return 'danger';
      case 'High':
        return 'warn';
      case 'Low':
        return 'success';
      default:
        return 'secondary';
    }
  }
}

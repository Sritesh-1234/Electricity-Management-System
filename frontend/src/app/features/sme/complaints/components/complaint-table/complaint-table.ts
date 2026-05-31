import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Skeleton } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';

import {
  AdminComplaintPriority,
  AdminComplaintStatus,
} from '../../../../../core/models/admin-complaint.models';
import { SmeComplaintRecord } from '../../models/sme-complaint.models';

@Component({
  selector: 'app-sme-complaint-table',
  imports: [TableModule, Tag, Button, Skeleton, RouterLink],
  templateUrl: './complaint-table.html',
  styleUrl: './complaint-table.scss',
})
export class SmeComplaintTableComponent {
  readonly complaints = input.required<SmeComplaintRecord[]>();
  readonly loading = input(false);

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

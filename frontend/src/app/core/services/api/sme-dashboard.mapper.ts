import { HttpErrorResponse } from '@angular/common/http';

import { BackendSmeDashboardResponse } from '../../models/sme-api.models';
import { SmeComplaintRecord } from '../../../features/sme/complaints/models/sme-complaint.models';
import { mapSmePriorityWorkItem } from './sme-complaint.mapper';
import { getAdminCustomerErrorMessage } from './admin-customer.mapper';

export interface SmeDashboardViewModel {
  smeName: string;
  stats: Record<'assigned' | 'pending' | 'inProgress' | 'resolved' | 'areas', number>;
  priorityQueue: SmeComplaintRecord[];
  assignedAreas: { area: string; count: number }[];
}

export function mapSmeDashboardResponse(
  response: BackendSmeDashboardResponse,
): SmeDashboardViewModel {
  return {
    smeName: response.smeName?.trim() || 'SME User',
    stats: {
      assigned: response.assignedComplaints ?? 0,
      pending: response.pendingComplaints ?? 0,
      inProgress: response.inProgressComplaints ?? 0,
      resolved: response.resolvedComplaints ?? 0,
      areas: response.assignedAreas ?? 0,
    },
    priorityQueue: (response.priorityWorkQueue ?? []).map(mapSmePriorityWorkItem),
    assignedAreas: (response.assignedAreaSummary ?? []).map((item) => ({
      area: item.area?.trim() ?? 'Unknown',
      count: item.complaintCount ?? 0,
    })),
  };
}

export function getSmeDashboardErrorMessage(error: HttpErrorResponse): string {
  return getAdminCustomerErrorMessage(error);
}

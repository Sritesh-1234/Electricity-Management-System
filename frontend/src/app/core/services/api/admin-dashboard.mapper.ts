import { HttpErrorResponse } from '@angular/common/http';

import { BackendAdminDashboardResponse } from '../../models/admin-api.models';
import { AdminDashboardStatKey } from '../../../features/admin/dashboard/pages/admin-dashboard/admin-dashboard.constants';

export interface AdminDashboardStats {
  customers: number;
  consumers: number;
  bills: number;
  complaints: number;
}

export function mapAdminDashboardStats(
  response: BackendAdminDashboardResponse,
): Record<AdminDashboardStatKey, number> {
  return {
    customers: Number(response.totalCustomers ?? 0),
    consumers: Number(response.totalConsumers ?? 0),
    bills: Number(response.totalBills ?? 0),
    complaints: Number(response.openComplaints ?? 0),
  };
}

export function getAdminDashboardErrorMessage(error: HttpErrorResponse): string {
  const body = error.error as { message?: string } | string | null;
  if (body && typeof body === 'object' && body.message) {
    return body.message;
  }
  if (typeof body === 'string' && body.trim()) {
    return body;
  }
  return error.message || 'Unable to load dashboard statistics.';
}

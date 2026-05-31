import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Card } from 'primeng/card';
import { Skeleton } from 'primeng/skeleton';
import { finalize } from 'rxjs/operators';

import { SmeDashboardService } from '../../../../../core/services/api/sme-dashboard.service';
import { SmeDashboardViewModel } from '../../../../../core/services/api/sme-dashboard.mapper';
import { SmeNavbar } from '../../../components/sme-navbar/sme-navbar';
import { SmeComplaintRecord } from '../../../complaints/models/sme-complaint.models';

const SME_DASHBOARD_CARDS = [
  { key: 'assigned', label: 'Assigned Complaints', icon: 'pi pi-inbox', theme: 'action-icon-violet' },
  { key: 'pending', label: 'Pending Complaints', icon: 'pi pi-clock', theme: 'action-icon-blue' },
  { key: 'inProgress', label: 'In Progress', icon: 'pi pi-sync', theme: 'action-icon-violet' },
  { key: 'resolved', label: 'Resolved Complaints', icon: 'pi pi-check-circle', theme: 'action-icon-blue' },
  { key: 'areas', label: 'Assigned Areas', icon: 'pi pi-map-marker', theme: 'action-icon-violet' },
] as const;

type SmeDashboardCardKey = (typeof SME_DASHBOARD_CARDS)[number]['key'];

@Component({
  selector: 'app-sme-dashboard',
  imports: [RouterLink, Card, Skeleton, SmeNavbar],
  templateUrl: './sme-dashboard.html',
  styleUrl: './sme-dashboard.scss',
})
export class SmeDashboardPage implements OnInit {
  private readonly smeDashboardService = inject(SmeDashboardService);

  readonly statCards = SME_DASHBOARD_CARDS;
  readonly loading = signal(true);
  readonly smeName = signal('SME User');
  readonly dashboardStats = signal<Record<SmeDashboardCardKey, number>>({
    assigned: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    areas: 0,
  });
  readonly priorityQueue = signal<SmeComplaintRecord[]>([]);
  readonly assignedAreas = signal<{ area: string; count: number }[]>([]);

  ngOnInit(): void {
    this.smeDashboardService
      .getDashboard()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (dashboard) => this.applyDashboard(dashboard),
      });
  }

  getStatValue(key: SmeDashboardCardKey): number {
    return this.dashboardStats()[key];
  }

  statusClass(status: string): string {
    if (status === 'Resolved' || status === 'Closed') {
      return 'success';
    }
    if (status === 'In Progress') {
      return 'info';
    }
    return 'warn';
  }

  private applyDashboard(dashboard: SmeDashboardViewModel): void {
    this.smeName.set(dashboard.smeName);
    this.dashboardStats.set(dashboard.stats);
    this.priorityQueue.set(dashboard.priorityQueue);
    this.assignedAreas.set(dashboard.assignedAreas);
  }
}

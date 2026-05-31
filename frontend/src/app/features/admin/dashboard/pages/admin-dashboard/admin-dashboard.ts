import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { Skeleton } from 'primeng/skeleton';

import { STORAGE_KEYS } from '../../../../../core/constants/storage.constants';
import { AdminDashboardService } from '../../../../../core/services/api/admin-dashboard.service';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import {
  ADMIN_DASHBOARD_STATS,
  ADMIN_QUICK_ACTIONS,
  AdminDashboardStatKey,
} from './admin-dashboard.constants';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, Card, Skeleton, AdminNavbar, Button],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboardPage implements OnInit {
  private readonly adminDashboardService = inject(AdminDashboardService);
  private readonly destroyRef = inject(DestroyRef);

  readonly statCards = ADMIN_DASHBOARD_STATS;
  readonly quickActions = ADMIN_QUICK_ACTIONS;

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly stats = signal<Record<AdminDashboardStatKey, number>>({
    customers: 0,
    consumers: 0,
    bills: 0,
    complaints: 0,
  });

  ngOnInit(): void {
    if (!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)) {
      this.loadError.set('Please log in as admin to view the dashboard.');
      this.loading.set(false);
      return;
    }

    this.loadStats();
  }

  private loadStats(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.adminDashboardService
      .getDashboardStats()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.stats.set(data);
          this.loading.set(false);
        },
        error: (err: { message?: string }) => {
          this.loadError.set(err?.message ?? 'Unable to load dashboard statistics.');
          this.loading.set(false);
        },
      });
  }

  retryLoad(): void {
    this.loadStats();
  }

  getStatValue(key: AdminDashboardStatKey): number {
    return this.stats()[key];
  }
}

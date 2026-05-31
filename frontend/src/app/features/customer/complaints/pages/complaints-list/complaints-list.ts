import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from 'primeng/button';

import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { ComplaintsHeader } from '../../components/complaints-header/complaints-header';
import { ComplaintsQuickAction } from '../../components/complaints-quick-action/complaints-quick-action';
import { ComplaintsStats } from '../../components/complaints-stats/complaints-stats';
import { ComplaintsTable } from '../../components/complaints-table/complaints-table';
import { ComplaintsViewService } from '../../services/complaints-view.service';

/**
 * US008 — Complaints listing page.
 * TODO: canActivate: [customerAuthGuard] when authentication is ready.
 */
@Component({
  selector: 'app-complaints-list',
  imports: [
    HomeNavbar,
    ComplaintsHeader,
    ComplaintsStats,
    ComplaintsTable,
    ComplaintsQuickAction,
    Button,
  ],
  templateUrl: './complaints-list.html',
  providers: [ComplaintsViewService],
})
export class ComplaintsListPage implements OnInit {
  private readonly complaintsView = inject(ComplaintsViewService);
  private readonly router = inject(Router);

  readonly loadError = this.complaintsView.loadError;
  readonly loading = this.complaintsView.loading;

  ngOnInit(): void {
    this.complaintsView.loadComplaints();
  }

  retry(): void {
    this.complaintsView.loadComplaints();
  }

  goBack(): void {
    this.router.navigate(['/customer/dashboard']);
  }
}

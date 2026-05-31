import { Component, inject, OnInit, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Toast } from 'primeng/toast';

import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { ComplaintHistoryFilters } from '../../components/complaint-history-filters/complaint-history-filters';
import { ComplaintHistoryHeader } from '../../components/complaint-history-header/complaint-history-header';
import { ComplaintHistoryStats } from '../../components/complaint-history-stats/complaint-history-stats';
import { ComplaintHistoryTable } from '../../components/complaint-history-table/complaint-history-table';
import { ComplaintHistoryViewService } from '../../services/complaint-history-view.service';

/**
 * US010 — Complaint history page.
 * TODO: canActivate: [customerAuthGuard] when authentication is ready.
 */
@Component({
  selector: 'app-complaint-history',
  imports: [
    HomeNavbar,
    ComplaintHistoryHeader,
    ComplaintHistoryStats,
    ComplaintHistoryFilters,
    ComplaintHistoryTable,
    Button,
    Toast,
    RouterLink,
  ],
  templateUrl: './complaint-history.html',
  providers: [ComplaintHistoryViewService, MessageService],
})
export class ComplaintHistoryPage implements OnInit {
  private readonly historyView = inject(ComplaintHistoryViewService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  private readonly filtersRef = viewChild(ComplaintHistoryFilters);

  readonly loading = this.historyView.loading;
  readonly loadError = this.historyView.loadError;
  readonly isEmpty = this.historyView.isEmpty;

  ngOnInit(): void {
    this.historyView.loadHistory();
  }

  refresh(): void {
    this.historyView.loadHistory();
  }

  exportHistory(): void {
    // TODO: Export complaint history from backend API
    this.messageService.add({
      severity: 'info',
      summary: 'Export History',
      detail: 'Complaint history export will be available when backend is ready.',
      life: 4000,
    });
  }

  resetFilters(): void {
    this.historyView.resetFilters();
    this.filtersRef()?.syncFromService();
  }

  retry(): void {
    this.historyView.loadHistory();
  }

  goBack(): void {
    this.router.navigate(['/customer/complaints']);
  }
}

import { Component, inject, OnInit, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Toast } from 'primeng/toast';

import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { BillHistoryFilters } from '../../components/bill-history-filters/bill-history-filters';
import { BillHistoryHeader } from '../../components/bill-history-header/bill-history-header';
import { BillHistoryStats } from '../../components/bill-history-stats/bill-history-stats';
import { BillHistoryTable } from '../../components/bill-history-table/bill-history-table';
import { BillHistoryViewService } from '../../services/bill-history-view.service';

/**
 * US007 — Bill History page.
 * TODO: Protect with customer-auth.guard.ts when authentication is ready.
 */
@Component({
  selector: 'app-bill-history',
  imports: [
    HomeNavbar,
    BillHistoryHeader,
    BillHistoryStats,
    BillHistoryFilters,
    BillHistoryTable,
    Button,
    Toast,
  ],
  templateUrl: './bill-history.html',
  providers: [BillHistoryViewService, MessageService],
})
export class BillHistoryPage implements OnInit {
  readonly historyView = inject(BillHistoryViewService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  private readonly filtersRef = viewChild(BillHistoryFilters);

  readonly loading = this.historyView.loading;
  readonly loadError = this.historyView.loadError;
  readonly isEmpty = this.historyView.isEmpty;

  ngOnInit(): void {
    this.historyView.loadHistory();
  }

  refresh(): void {
    this.historyView.loadHistory();
  }

  downloadHistory(): void {
    const records = this.historyView.filteredRecords();
    if (!records.length) {
      this.messageService.add({
        severity: 'warn',
        summary: 'No Records',
        detail: 'There is no bill history to export for the current filters.',
        life: 4000,
      });
      return;
    }

    this.historyView.exportHistoryCsv(records);
    this.messageService.add({
      severity: 'success',
      summary: 'Export Complete',
      detail: `Exported ${records.length} record(s) to CSV.`,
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
    this.router.navigate(['/customer/dashboard']);
  }
}

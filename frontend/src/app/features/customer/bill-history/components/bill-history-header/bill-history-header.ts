import { Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';

import { BillHistoryViewService } from '../../services/bill-history-view.service';

@Component({
  selector: 'app-bill-history-header',
  imports: [RouterLink, Button],
  templateUrl: './bill-history-header.html',
  styles: ``,
})
export class BillHistoryHeader {
  private readonly historyView = inject(BillHistoryViewService);

  readonly refresh = output<void>();
  readonly downloadHistory = output<void>();
  readonly loading = this.historyView.loading;

  onRefresh(): void {
    this.refresh.emit();
  }

  onDownloadHistory(): void {
    this.downloadHistory.emit();
  }
}

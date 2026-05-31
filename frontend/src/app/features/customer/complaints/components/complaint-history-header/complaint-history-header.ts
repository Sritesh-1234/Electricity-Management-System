import { Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';

import { ComplaintHistoryViewService } from '../../services/complaint-history-view.service';

@Component({
  selector: 'app-complaint-history-header',
  imports: [RouterLink, Button],
  templateUrl: './complaint-history-header.html',
  styles: ``,
})
export class ComplaintHistoryHeader {
  private readonly historyView = inject(ComplaintHistoryViewService);

  readonly refresh = output<void>();
  readonly exportHistory = output<void>();
  readonly loading = this.historyView.loading;

  onRefresh(): void {
    this.refresh.emit();
  }

  onExport(): void {
    this.exportHistory.emit();
  }
}

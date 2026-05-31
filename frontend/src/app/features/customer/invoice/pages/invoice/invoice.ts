import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Button } from 'primeng/button';

import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { InvoiceActions } from '../../components/invoice-actions/invoice-actions';
import { InvoiceBillsTable } from '../../components/invoice-bills-table/invoice-bills-table';
import { InvoiceConsumerCard } from '../../components/invoice-consumer-card/invoice-consumer-card';
import { InvoiceHeader } from '../../components/invoice-header/invoice-header';
import { InvoicePaymentCard } from '../../components/invoice-payment-card/invoice-payment-card';
import { InvoiceStatusBanner } from '../../components/invoice-status-banner/invoice-status-banner';
import { InvoiceSummaryCard } from '../../components/invoice-summary-card/invoice-summary-card';
import { InvoiceViewService } from '../../services/invoice-view.service';

@Component({
  selector: 'app-invoice',
  imports: [
    HomeNavbar,
    InvoiceHeader,
    InvoiceStatusBanner,
    InvoiceConsumerCard,
    InvoicePaymentCard,
    InvoiceBillsTable,
    InvoiceSummaryCard,
    InvoiceActions,
    Button,
  ],
  templateUrl: './invoice.html',
  providers: [InvoiceViewService],
})
export class InvoicePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly invoiceView = inject(InvoiceViewService);

  readonly loading = this.invoiceView.loading;
  readonly loadError = this.invoiceView.loadError;
  readonly invoice = this.invoiceView.invoice;

  transactionId = '';

  ngOnInit(): void {
    this.transactionId = this.route.snapshot.paramMap.get('transactionId') ?? '';
    if (!this.transactionId) {
      this.router.navigate(['/customer/dashboard']);
      return;
    }
    this.invoiceView.loadInvoice(this.transactionId);
  }

  retry(): void {
    this.invoiceView.loadInvoice(this.transactionId);
  }

  goBack(): void {
    this.router.navigate(['/customer/dashboard']);
  }
}

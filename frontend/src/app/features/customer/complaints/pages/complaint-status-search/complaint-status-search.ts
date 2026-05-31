import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';

import { ComplaintRecord, ComplaintStatusFilter } from '../../../../../core/models/complaint.models';
import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { ComplaintStatusViewService } from '../../services/complaint-status-view.service';

/**
 * US009 — Complaint status search page.
 * TODO: canActivate: [customerAuthGuard] when authentication is ready.
 */
@Component({
  selector: 'app-complaint-status-search',
  imports: [
    HomeNavbar,
    RouterLink,
    FormsModule,
    InputText,
    IconField,
    InputIcon,
    Select,
    Button,
    TableModule,
    Tag,
  ],
  templateUrl: './complaint-status-search.html',
  providers: [ComplaintStatusViewService],
  styles: `
    :host ::ng-deep .status-table .p-datatable-thead > tr > th {
      background: var(--color-surface-elevated);
      font-family: var(--font-heading);
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-muted);
      border-color: var(--color-border);
      padding: 0.85rem 0.75rem;
    }
    :host ::ng-deep .status-table .p-datatable-tbody > tr > td {
      border-color: var(--color-border);
      padding: 0.75rem;
      font-size: 0.8125rem;
    }
    :host ::ng-deep .status-table .p-datatable-tbody > tr:nth-child(even) {
      background: color-mix(in srgb, var(--purple-50) 50%, transparent);
    }
    :host ::ng-deep .status-table .p-datatable-tbody > tr:hover {
      background: var(--color-surface-elevated) !important;
    }
  `,
})
export class ComplaintStatusSearchPage implements OnInit {
  private readonly statusView = inject(ComplaintStatusViewService);
  private readonly router = inject(Router);

  readonly loading = this.statusView.loading;
  readonly loadError = this.statusView.loadError;
  readonly recentComplaints = this.statusView.filteredRecent;
  readonly isEmpty = this.statusView.isEmpty;

  searchId = '';
  statusFilter: ComplaintStatusFilter = 'all';

  readonly statusOptions: { label: string; value: ComplaintStatusFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Resolved', value: 'Resolved' },
  ];

  ngOnInit(): void {
    this.statusView.loadComplaints();
  }

  onStatusFilterChange(): void {
    this.statusView.setStatusFilter(this.statusFilter);
  }

  searchComplaint(): void {
    const id = this.searchId.trim().toUpperCase();
    if (!id) {
      return;
    }
    this.statusView.setSearchId(id);
    this.router.navigate(['/customer/complaints/status', id]);
  }

  resetSearch(): void {
    this.searchId = '';
    this.statusFilter = 'all';
    this.statusView.reset();
  }

  trackComplaint(complaint: ComplaintRecord): void {
    this.router.navigate(['/customer/complaints/status', complaint.complaintId]);
  }

  statusSeverity(status: string): 'warn' | 'info' | 'success' | 'secondary' {
    switch (status) {
      case 'Pending':
        return 'warn';
      case 'In Progress':
        return 'info';
      case 'Resolved':
        return 'success';
      default:
        return 'secondary';
    }
  }
}

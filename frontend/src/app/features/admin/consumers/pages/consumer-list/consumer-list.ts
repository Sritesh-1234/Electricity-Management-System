import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AutoCompleteCompleteEvent, AutoCompleteSelectEvent } from 'primeng/autocomplete';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AutoComplete } from 'primeng/autocomplete';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Dialog } from 'primeng/dialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { SelectButton } from 'primeng/selectbutton';
import { Skeleton } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import {
  AdminConsumerListItem,
  AdminConsumerStats,
  AdminCustomerRecord,
} from '../../../../../core/models/admin-consumer.models';
import { AdminConsumerService } from '../../../../../core/services/api/admin-consumer.service';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import {
  CONNECTION_CONTROL_OPTIONS,
  CONSUMER_STAT_CARDS,
  ConsumerStatKey,
  CUSTOMER_TYPE_FILTER_OPTIONS,
  ELECTRICAL_SECTION_OPTIONS,
} from './consumer-list.constants';

type ConnectionStatus = AdminConsumerListItem['connectionStatus'];

@Component({
  selector: 'app-consumer-list',
  imports: [
    FormsModule,
    RouterLink,
    Card,
    Button,
    InputText,
    IconField,
    InputIcon,
    Select,
    SelectButton,
    TableModule,
    Tag,
    Dialog,
    AutoComplete,
    ConfirmDialog,
    Skeleton,
    Toast,
    AdminNavbar,
  ],
  templateUrl: './consumer-list.html',
  styleUrl: './consumer-list.scss',
  providers: [MessageService, ConfirmationService],
})
export class ConsumerListPage implements OnInit {
  private readonly adminConsumerService = inject(AdminConsumerService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly router = inject(Router);

  readonly statCards = CONSUMER_STAT_CARDS;
  readonly sectionOptions = ELECTRICAL_SECTION_OPTIONS;
  readonly typeOptions = CUSTOMER_TYPE_FILTER_OPTIONS;
  readonly connectionOptions = CONNECTION_CONTROL_OPTIONS;

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly allConsumers = signal<AdminConsumerListItem[]>([]);
  readonly detailVisible = signal(false);
  readonly selectedConsumer = signal<AdminConsumerListItem | null>(null);
  readonly updatingConsumerNumber = signal<string | null>(null);
  readonly addConsumerVisible = signal(false);
  readonly addConsumerSuggestions = signal<AdminCustomerRecord[]>([]);
  readonly addConsumerSelectedCustomer = signal<AdminCustomerRecord | null>(null);

  addConsumerCustomerModel: AdminCustomerRecord | null = null;

  readonly searchQuery = signal('');
  readonly sectionFilter = signal('All');
  readonly typeFilter = signal('All');

  readonly filteredConsumers = computed(() =>
    this.adminConsumerService.filterConsumersLocal(this.allConsumers(), {
      search: this.searchQuery(),
      section: this.sectionFilter(),
      customerType: this.typeFilter(),
    }),
  );

  readonly stats = computed((): AdminConsumerStats =>
    this.adminConsumerService.getConsumerStats(this.allConsumers()),
  );

  readonly isEmpty = computed(
    () => !this.loading() && this.filteredConsumers().length === 0,
  );

  ngOnInit(): void {
    this.loadConsumers();
  }

  private loadConsumers(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.adminConsumerService
      .getConsumers()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (consumers) => this.allConsumers.set(consumers),
        error: (err: { message?: string }) => {
          this.loadError.set(err?.message ?? 'Unable to load consumers.');
          this.allConsumers.set([]);
        },
      });
  }

  getStatValue(key: ConsumerStatKey): number {
    return this.stats()[key];
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.sectionFilter.set('All');
    this.typeFilter.set('All');
    this.messageService.add({
      severity: 'info',
      summary: 'Filters',
      detail: 'Filters cleared',
      life: 3000,
    });
  }

  openDetails(consumer: AdminConsumerListItem): void {
    this.selectedConsumer.set(consumer);
    this.detailVisible.set(true);
  }

  viewConsumer(consumer: AdminConsumerListItem): void {
    // TODO: GET /admin/consumers/:id when backend is ready
    this.adminConsumerService.getConsumerById(consumer.consumerNumber).subscribe({
      next: (item) => {
        if (item) {
          this.openDetails(item);
        }
      },
    });
  }

  editConsumer(consumer: AdminConsumerListItem): void {
    void this.router.navigate(['/admin/consumers', consumer.consumerNumber, 'edit']);
  }

  /** US015 — intercept SelectButton change and show confirmation before updating */
  onConnectionControlChange(consumer: AdminConsumerListItem, requestedStatus: ConnectionStatus): void {
    const current = consumer.connectionStatus;
    if (requestedStatus === current) {
      return;
    }

    // Revert immediate SelectButton visual change until admin confirms
    this.patchConsumerStatus(consumer.consumerNumber, current);
    this.requestConnectionChange(consumer, requestedStatus);
  }

  requestConnectionChange(consumer: AdminConsumerListItem, targetStatus: ConnectionStatus): void {
    if (targetStatus === consumer.connectionStatus || this.updatingConsumerNumber()) {
      return;
    }

    const disconnecting = targetStatus === 'Inactive';
    const message = disconnecting
      ? 'Are you sure you want to disconnect this consumer?'
      : 'Are you sure you want to reconnect this consumer?';

    this.confirmationService.confirm({
      message,
      header: disconnecting ? 'Disconnect Consumer' : 'Reconnect Consumer',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Confirm',
      rejectLabel: 'Cancel',
      rejectButtonStyleClass: 'p-button-secondary p-button-outlined',
      acceptButtonStyleClass: disconnecting ? 'p-button-danger' : 'p-button-primary',
      accept: () => this.applyConnectionChange(consumer.consumerNumber, targetStatus),
    });
  }

  private applyConnectionChange(consumerNumber: string, targetStatus: ConnectionStatus): void {
    this.updatingConsumerNumber.set(consumerNumber);

    const request$ =
      targetStatus === 'Inactive'
        ? this.adminConsumerService.disconnectConsumer(consumerNumber)
        : this.adminConsumerService.reconnectConsumer(consumerNumber);

    // TODO: swap to updateConsumerStatus() when unified backend endpoint is ready
    request$
      .pipe(finalize(() => this.updatingConsumerNumber.set(null)))
      .subscribe({
        next: ({ connectionStatus }) => {
          this.patchConsumerStatus(consumerNumber, connectionStatus);
          const disconnected = connectionStatus === 'Inactive';
          this.messageService.add({
            severity: 'success',
            summary: 'Status updated',
            detail: disconnected
              ? 'Consumer disconnected successfully'
              : 'Consumer reconnected successfully',
            life: 3500,
          });
        },
        error: (err: { message?: string }) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Update failed',
            detail: err?.message ?? 'Unable to update consumer status',
            life: 4000,
          });
        },
      });
  }

  private patchConsumerStatus(consumerNumber: string, connectionStatus: ConnectionStatus): void {
    this.allConsumers.update((list) =>
      list.map((item) =>
        item.consumerNumber === consumerNumber
          ? { ...item, connectionStatus, status: connectionStatus }
          : item,
      ),
    );

    const selected = this.selectedConsumer();
    if (selected?.consumerNumber === consumerNumber) {
      this.selectedConsumer.set({ ...selected, connectionStatus, status: connectionStatus });
    }
  }

  isUpdating(consumerNumber: string): boolean {
    return this.updatingConsumerNumber() === consumerNumber;
  }

  connectionLabel(status: ConnectionStatus): string {
    return status === 'Active' ? 'Connected' : 'Disconnected';
  }

  statusSeverity(status: ConnectionStatus): 'success' | 'danger' {
    return status === 'Active' ? 'success' : 'danger';
  }

  openAddConsumerDialog(): void {
    this.addConsumerCustomerModel = null;
    this.addConsumerSelectedCustomer.set(null);
    this.addConsumerSuggestions.set([]);
    this.addConsumerVisible.set(true);
  }

  closeAddConsumerDialog(): void {
    this.addConsumerVisible.set(false);
  }

  searchCustomersForAdd(event: AutoCompleteCompleteEvent): void {
    const query = event.query?.trim() ?? '';
    if (!query) {
      this.addConsumerSuggestions.set([]);
      return;
    }

    this.adminConsumerService.searchCustomers(query).subscribe({
      next: (customers) => this.addConsumerSuggestions.set(customers),
      error: () => this.addConsumerSuggestions.set([]),
    });
  }

  onAddConsumerCustomerSelect(event: AutoCompleteSelectEvent): void {
    const customer = event.value as AdminCustomerRecord | null;
    this.addConsumerSelectedCustomer.set(customer);
    this.addConsumerCustomerModel = customer;
  }

  onAddConsumerCustomerClear(): void {
    this.addConsumerSelectedCustomer.set(null);
    this.addConsumerCustomerModel = null;
  }

  continueToNewConsumer(): void {
    const customer = this.addConsumerSelectedCustomer();
    if (!customer) {
      return;
    }

    this.addConsumerVisible.set(false);
    void this.router.navigate(['/admin/consumers/new'], {
      queryParams: { customerId: customer.customerId },
    });
  }
}

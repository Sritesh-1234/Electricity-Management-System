import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';

import {
  BillHistoryRecord,
  BillHistorySummaryStats,
} from '../../../../core/models/bill-history.models';
import { BillRecord } from '../../../../core/models/bill.models';
import { BillHistoryService } from '../../../../core/services/api/bill-history.service';
import { CustomerDocumentService } from '../../../../core/services/api/customer-document.service';
import { ElectricityService } from '../../../../core/services/api/electricity.service';
import { getDefaultHistoryDateRange } from '../../../../shared/mock-data/bill-history.mock';

export type HistoryPaymentFilter = 'all' | 'paid' | 'unpaid';
export type HistorySortBy = 'billDate' | 'dueDate' | 'billAmount';
export type HistorySortOrder = 'asc' | 'desc';

/**
 * US007 — Bill history page state (filters, sort, date range).
 */
@Injectable()
export class BillHistoryViewService {
  private readonly electricityService = inject(ElectricityService);
  private readonly billHistoryService = inject(BillHistoryService);
  private readonly documents = inject(CustomerDocumentService);

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly allRecords = signal<BillHistoryRecord[]>([]);

  readonly paymentStatusFilter = signal<HistoryPaymentFilter>('all');
  readonly sortBy = signal<HistorySortBy>('billDate');
  readonly sortOrder = signal<HistorySortOrder>('desc');

  private readonly defaultRange = getDefaultHistoryDateRange();
  readonly fromDate = signal<Date>(this.defaultRange.from);
  readonly toDate = signal<Date>(this.defaultRange.to);

  readonly filteredRecords = computed(() => {
    let list = [...this.allRecords()];
    const payment = this.paymentStatusFilter();
    const from = this.toIsoDate(this.fromDate());
    const to = this.toIsoDate(this.toDate());

    list = list.filter((r) => r.billDateIso >= from && r.billDateIso <= to);

    if (payment !== 'all') {
      list = list.filter((r) => r.paymentStatus === payment);
    }

    const sortBy = this.sortBy();
    const order = this.sortOrder();
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'billDate':
          cmp = a.billDateIso.localeCompare(b.billDateIso);
          break;
        case 'dueDate':
          cmp = a.dueDateIso.localeCompare(b.dueDateIso);
          break;
        case 'billAmount':
          cmp = a.billAmount - b.billAmount;
          break;
      }
      return order === 'asc' ? cmp : -cmp;
    });

    return list;
  });

  readonly summaryStats = computed<BillHistorySummaryStats>(() => {
    const records = this.filteredRecords();
    const paid = records.filter((r) => r.paymentStatus === 'paid');
    return {
      totalBills: records.length,
      paidBills: paid.length,
      pendingBills: records.filter((r) => r.paymentStatus === 'unpaid').length,
      totalPaidAmount: paid.reduce((sum, r) => sum + r.billAmount, 0),
    };
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.loadError() && this.filteredRecords().length === 0,
  );

  loadHistory(): void {
    this.loading.set(true);
    this.loadError.set(null);

    forkJoin({
      bills: this.electricityService.getBillRecords(),
      history: this.billHistoryService.getBillHistory().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ bills, history }) => {
        const records = this.enrichWithPaymentDetails(
          bills.map((bill) => this.toHistoryRecord(bill)),
          history,
        );
        this.allRecords.set(records);
        this.applyDefaultDateRangeForRecords(records);
        this.loading.set(false);
      },
      error: (err: { message?: string }) => {
        this.allRecords.set([]);
        this.loadError.set(err?.message ?? 'Unable to load billing history');
        this.loading.set(false);
      },
    });
  }

  setPaymentFilter(value: HistoryPaymentFilter): void {
    this.paymentStatusFilter.set(value);
  }

  setSortBy(value: HistorySortBy): void {
    this.sortBy.set(value);
  }

  setSortOrder(value: HistorySortOrder): void {
    this.sortOrder.set(value);
  }

  setFromDate(value: Date | null): void {
    if (value) {
      this.fromDate.set(value);
    }
  }

  setToDate(value: Date | null): void {
    if (value) {
      this.toDate.set(value);
    }
  }

  exportHistoryCsv(records: BillHistoryRecord[]): void {
    const from = this.toIsoDate(this.fromDate());
    const to = this.toIsoDate(this.toDate());
    this.documents.exportBillHistoryCsv(records, `bill-history-${from}-to-${to}.csv`);
  }

  resetFilters(): void {
    const range = this.resolveResetDateRange();
    this.paymentStatusFilter.set('all');
    this.sortBy.set('billDate');
    this.sortOrder.set('desc');
    this.fromDate.set(range.from);
    this.toDate.set(range.to);
  }

  private toHistoryRecord(bill: BillRecord): BillHistoryRecord {
    const billDateIso = this.parseDateToIso(bill.billDate);
    const dueDateIso = this.parseDateToIso(bill.dueDate);
    const billAmount = Number.isFinite(bill.dueAmount) ? bill.dueAmount : 0;

    return {
      billId: Number(bill.billNumber) || 0,
      billDate: bill.billDate || '—',
      billDateIso,
      billingPeriod: bill.billPeriod || '—',
      dueDate: bill.dueDate || '—',
      dueDateIso,
      billAmount,
      paymentStatus: bill.paymentStatus,
      paymentDate: null,
      paymentDateIso: null,
      modeOfPayment: null,
      transactionId: null,
    };
  }

  private enrichWithPaymentDetails(
    baseRecords: BillHistoryRecord[],
    historyRecords: BillHistoryRecord[],
  ): BillHistoryRecord[] {
    if (!historyRecords.length) {
      return baseRecords;
    }

    const historyByBillId = new Map<number, BillHistoryRecord>();
    for (const record of historyRecords) {
      historyByBillId.set(record.billId, record);
    }

    return baseRecords.map((record) => {
      const history = historyByBillId.get(record.billId);
      if (!history) {
        return record;
      }
      return {
        ...record,
        paymentDate: history.paymentDate,
        paymentDateIso: history.paymentDateIso,
        modeOfPayment: history.modeOfPayment,
        transactionId: history.transactionId,
      };
    });
  }

  private parseDateToIso(value: string): string {
    if (!value) {
      return '';
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return value;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return this.toIsoDate(date);
  }

  private applyDefaultDateRangeForRecords(records: BillHistoryRecord[]): void {
    if (!records.length) {
      this.resetFilters();
      return;
    }

    const validDates = records
      .map((r) => r.billDateIso)
      .filter((iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso))
      .sort();
    if (!validDates.length) {
      return;
    }

    const min = this.isoToDate(validDates[0]);
    const max = this.isoToDate(validDates[validDates.length - 1]);
    if (!min || !max) {
      return;
    }

    const to = new Date(Math.max(startOfDayTime(max), startOfDayTime(new Date())));
    to.setHours(23, 59, 59, 999);
    this.fromDate.set(min);
    this.toDate.set(to);
  }

  private resolveResetDateRange(): { from: Date; to: Date } {
    const records = this.allRecords();
    if (!records.length) {
      return getDefaultHistoryDateRange();
    }

    const validDates = records
      .map((r) => r.billDateIso)
      .filter((iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso))
      .sort();
    if (!validDates.length) {
      return getDefaultHistoryDateRange();
    }

    const from = this.isoToDate(validDates[0]);
    const max = this.isoToDate(validDates[validDates.length - 1]);
    if (!from || !max) {
      return getDefaultHistoryDateRange();
    }

    const to = new Date(Math.max(startOfDayTime(max), startOfDayTime(new Date())));
    to.setHours(23, 59, 59, 999);
    return { from, to };
  }

  private isoToDate(iso: string): Date | null {
    const date = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    return date;
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

function startOfDayTime(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

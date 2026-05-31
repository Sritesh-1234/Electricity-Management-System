import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { Tag } from 'primeng/tag';
import { Textarea } from 'primeng/textarea';
import { Timeline } from 'primeng/timeline';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import {
  AdminComplaintPriority,
  AdminComplaintRecord,
  AdminComplaintStatus,
  AdminComplaintTimelineStep,
} from '../../../../../core/models/admin-complaint.models';
import { AdminComplaintService } from '../../../../../core/services/api/admin-complaint.service';
import { AdminNavbar } from '../../../components/admin-navbar/admin-navbar';
import {
  ADMIN_COMPLAINT_PRIORITY_OPTIONS,
  ADMIN_COMPLAINT_STATUS_UPDATE_OPTIONS,
  ADMIN_NOTES_MAX_LENGTH,
  buildComplaintTimeline,
} from './update-complaint.constants';
import { updateComplaintFieldValidators } from './update-complaint.validators';

@Component({
  selector: 'app-update-complaint',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Button,
    Select,
    Textarea,
    Tag,
    Timeline,
    Skeleton,
    Toast,
    ConfirmDialog,
    AdminNavbar,
  ],
  templateUrl: './update-complaint.html',
  styleUrl: './update-complaint.scss',
  providers: [MessageService, ConfirmationService],
})
export class UpdateComplaintPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminComplaintService = inject(AdminComplaintService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly statusOptions = ADMIN_COMPLAINT_STATUS_UPDATE_OPTIONS;
  readonly priorityOptions = ADMIN_COMPLAINT_PRIORITY_OPTIONS;
  readonly notesMaxLength = ADMIN_NOTES_MAX_LENGTH;

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly notFound = signal(false);
  readonly complaint = signal<AdminComplaintRecord | null>(null);

  actionForm!: FormGroup;
  private complaintId = '';

  readonly timeline = computed<AdminComplaintTimelineStep[]>(() => {
    const c = this.complaint();
    return c ? buildComplaintTimeline(c.status) : [];
  });

  readonly notesCharCount = signal(0);

  ngOnInit(): void {
    this.buildForm();
    this.complaintId = this.route.snapshot.paramMap.get('complaintId') ?? '';
    this.loadComplaint();
  }

  private buildForm(): void {
    this.actionForm = this.fb.group({
      status: ['Open' as AdminComplaintStatus, updateComplaintFieldValidators.status],
      priority: ['Medium' as AdminComplaintPriority, updateComplaintFieldValidators.priority],
      adminNotes: ['', updateComplaintFieldValidators.adminNotes],
    });

    this.actionForm.get('status')?.valueChanges.subscribe(() => {
      this.actionForm.updateValueAndValidity({ emitEvent: false });
    });

    this.actionForm.get('adminNotes')?.valueChanges.subscribe((value) => {
      this.notesCharCount.set(value?.length ?? 0);
    });
  }

  private loadComplaint(): void {
    if (!this.complaintId) {
      this.handleNotFound();
      return;
    }

    this.loading.set(true);
    this.adminComplaintService
      .getComplaintById(this.complaintId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (item) => {
          if (!item) {
            this.handleNotFound();
            return;
          }
          this.complaint.set(item);
          this.actionForm.patchValue({
            status: item.status,
            priority: item.priority,
            adminNotes: item.adminNotes,
          });
          this.notesCharCount.set(item.adminNotes?.length ?? 0);
        },
        error: () => {
          this.handleNotFound();
        },
      });
  }

  private handleNotFound(): void {
    this.notFound.set(true);
    this.messageService.add({
      severity: 'error',
      summary: 'Not Found',
      detail: 'Complaint not found',
      life: 4000,
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.actionForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  submitSave(): void {
    this.actionForm.markAllAsTouched();
    this.actionForm.updateValueAndValidity();

    if (this.actionForm.invalid || !this.complaint()) {
      return;
    }

    this.confirmationService.confirm({
      header: 'Confirm Update',
      message: 'Are you sure you want to update this complaint?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Confirm',
      rejectLabel: 'Cancel',
      accept: () => this.persistChanges(),
    });
  }

  private persistChanges(): void {
    const complaint = this.complaint();
    if (!complaint) {
      return;
    }

    const { status, priority, adminNotes } = this.actionForm.getRawValue();
    this.saving.set(true);

    this.adminComplaintService
      .updateComplaintFull({
        complaintId: complaint.complaintId,
        status,
        assignedSME: complaint.assignedSME ?? null,
        priority,
        adminNotes: adminNotes ?? '',
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          this.complaint.set(updated);
          this.messageService.add({
            severity: 'success',
            summary: 'Updated',
            detail: 'Complaint updated successfully',
            life: 3500,
          });
        },
        error: (err: { code?: string; message?: string }) => {
          if (err?.code === 'COMPLAINT_NOT_FOUND') {
            this.handleNotFound();
            return;
          }
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err?.message ?? 'Unable to update complaint.',
            life: 4000,
          });
        },
      });
  }

  cancel(): void {
    void this.router.navigate(['/admin/complaints']);
  }

  statusSeverity(status: AdminComplaintStatus): 'danger' | 'warn' | 'info' | 'success' | 'secondary' {
    switch (status) {
      case 'Open':
        return 'danger';
      case 'In Progress':
        return 'warn';
      case 'Assigned to SME':
        return 'info';
      case 'Resolved':
        return 'success';
      default:
        return 'secondary';
    }
  }

  displayStatus(status: AdminComplaintStatus): string {
    return status;
  }

  prioritySeverity(priority: AdminComplaintPriority): 'danger' | 'warn' | 'secondary' {
    switch (priority) {
      case 'Critical':
      case 'High':
        return 'danger';
      case 'Medium':
        return 'warn';
      default:
        return 'secondary';
    }
  }

  timelineIcon(step: AdminComplaintTimelineStep): string {
    if (step.state === 'done') {
      return 'pi pi-check';
    }
    if (step.state === 'active') {
      return 'pi pi-spin pi-spinner';
    }
    return 'pi pi-circle';
  }

  timelineMarkerClass(step: AdminComplaintTimelineStep): string {
    if (step.state === 'done') {
      return 'bg-emerald-500 text-white';
    }
    if (step.state === 'active') {
      return 'bg-accent-gradient text-[var(--color-on-accent)]';
    }
    return 'border-2 border-theme bg-surface text-theme-muted';
  }
}

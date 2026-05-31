import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { Textarea } from 'primeng/textarea';
import { Toast } from 'primeng/toast';
import { finalize } from 'rxjs/operators';

import { SmeComplaintService } from '../../../../../core/services/api/sme-complaint.service';
import { SmeNavbar } from '../../../components/sme-navbar/sme-navbar';
import { SmeComplaintSummaryComponent } from '../../components/complaint-summary/complaint-summary';
import { SmeComplaintTimelineComponent } from '../../components/complaint-timeline/complaint-timeline';
import { SmeComplaintRecord, SmeUpdatableStatus } from '../../models/sme-complaint.models';
import {
  RESOLUTION_NOTES_MAX_LENGTH,
  SME_STATUS_UPDATE_OPTIONS,
} from './complaint-details.constants';
import { smeComplaintActionValidators } from './complaint-details.validators';

@Component({
  selector: 'app-sme-complaint-details',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Button,
    Select,
    Textarea,
    Skeleton,
    Toast,
    ConfirmDialog,
    SmeNavbar,
    SmeComplaintSummaryComponent,
    SmeComplaintTimelineComponent,
  ],
  templateUrl: './complaint-details.html',
  styleUrl: './complaint-details.scss',
  providers: [MessageService, ConfirmationService],
})
export class SmeComplaintDetailsPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly smeComplaintService = inject(SmeComplaintService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly statusOptions = SME_STATUS_UPDATE_OPTIONS;
  readonly notesMaxLength = RESOLUTION_NOTES_MAX_LENGTH;

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly notFound = signal(false);
  readonly complaint = signal<SmeComplaintRecord | null>(null);
  readonly notesCharCount = signal(0);

  actionForm!: FormGroup;
  private complaintId = '';

  ngOnInit(): void {
    this.buildForm();
    this.complaintId = this.route.snapshot.paramMap.get('complaintId') ?? '';
    this.loadComplaint();
  }

  private buildForm(): void {
    this.actionForm = this.fb.group({
      status: ['In Progress' as SmeUpdatableStatus, smeComplaintActionValidators.status],
      resolutionNotes: ['', smeComplaintActionValidators.resolutionNotes],
      resolutionSummary: ['', smeComplaintActionValidators.resolutionSummary],
    });

    this.actionForm.get('resolutionNotes')?.valueChanges.subscribe((value) => {
      this.notesCharCount.set(value?.length ?? 0);
    });
  }

  private loadComplaint(): void {
    if (!this.complaintId) {
      this.handleNotFound();
      return;
    }

    this.loading.set(true);
    this.smeComplaintService
      .getAssignedComplaintById(this.complaintId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (item) => {
          if (!item) {
            this.handleNotFound();
            return;
          }
          this.complaint.set(item);
          const status = this.mapToUpdatableStatus(item.status);
          this.actionForm.patchValue({
            status,
            resolutionNotes: item.resolutionNotes,
            resolutionSummary: item.resolutionSummary,
          });
          this.notesCharCount.set(item.resolutionNotes?.length ?? 0);
        },
        error: (err: { message?: string; code?: string }) => {
          if (err.code === 'COMPLAINT_NOT_FOUND') {
            this.handleNotFound();
            return;
          }
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.message ?? 'Failed to load complaint',
            life: 4000,
          });
        },
      });
  }

  private mapToUpdatableStatus(status: SmeComplaintRecord['status']): SmeUpdatableStatus {
    const allowed: SmeUpdatableStatus[] = ['In Progress', 'Resolved'];
    return allowed.includes(status as SmeUpdatableStatus)
      ? (status as SmeUpdatableStatus)
      : 'Resolved';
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
    if (this.actionForm.invalid || !this.complaint()) {
      return;
    }

    this.confirmationService.confirm({
      header: 'Confirm Update',
      message: 'Are you sure you want to update complaint progress?',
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

    const { status, resolutionNotes, resolutionSummary } = this.actionForm.getRawValue();
    this.saving.set(true);

    this.smeComplaintService
      .updateComplaintProgress({
        complaintId: complaint.complaintId,
        status,
        resolutionNotes: resolutionNotes ?? '',
        resolutionSummary: resolutionSummary ?? '',
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          this.complaint.set(updated);
          const resolved = updated.status === 'Resolved';
          this.messageService.add({
            severity: 'success',
            summary: resolved ? 'Resolved' : 'Updated',
            detail: resolved
              ? 'Complaint resolved successfully'
              : 'Complaint updated successfully',
            life: 3500,
          });
        },
        error: (err: { message?: string; code?: string }) => {
          if (err.code === 'COMPLAINT_NOT_FOUND') {
            this.handleNotFound();
            return;
          }
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.message ?? 'Something went wrong',
            life: 4000,
          });
        },
      });
  }

  cancel(): void {
    void this.router.navigate(['/sme/complaints']);
  }
}

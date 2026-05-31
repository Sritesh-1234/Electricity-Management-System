import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Avatar } from 'primeng/avatar';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { Toast } from 'primeng/toast';

import { CustomerProfileView } from '../../../../../core/models/customer-profile.models';
import { STORAGE_KEYS } from '../../../../../core/constants/storage.constants';
import { CustomerProfileService } from '../../../../../core/services/api/customer-profile.service';
import { AuthSessionService } from '../../../../../core/services/auth-session.service';
import {
  addressValidator,
  fullNameValidator,
  normalizeWhitespace,
  trimText,
  VOLTIX_MOBILE_VALIDATORS,
} from '../../../../../shared/validators/voltix-form.validators';
import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { PROJECT_NAME } from '../../../../home/data/home-dashboard.data';

@Component({
  selector: 'app-customer-profile',
  imports: [HomeNavbar, RouterLink, Avatar, Button, InputText, Textarea, Toast, ReactiveFormsModule],
  templateUrl: './profile.html',
  providers: [MessageService],
})
export class CustomerProfilePage implements OnInit {
  private readonly profileService = inject(CustomerProfileService);
  private readonly authSession = inject(AuthSessionService);
  private readonly fb = inject(FormBuilder);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly projectName = PROJECT_NAME;

  readonly profileData = signal<CustomerProfileView>({
    fullName: '—',
    phoneNumber: '—',
    address: '—',
    email: '—',
    customerId: '—',
    consumerNumbers: [],
  });

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);

  readonly profileForm: FormGroup = this.fb.group({
    fullName: ['', fullNameValidator()],
    phoneNumber: ['', VOLTIX_MOBILE_VALIDATORS],
    address: ['', addressValidator(10)],
  });

  isEditing = false;
  isSubmitting = false;

  constructor() {
    this.profileForm.disable();
  }

  ngOnInit(): void {
    if (!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)) {
      this.loadError.set('Please log in to view your profile.');
      this.loading.set(false);
      return;
    }

    this.loadProfile();
  }

  private loadProfile(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.profileService
      .getProfile()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profile) => {
          this.applyProfile(profile);
          this.loading.set(false);
        },
        error: (err: { message?: string }) => {
          this.loadError.set(err?.message ?? 'Unable to load profile.');
          this.loading.set(false);
        },
      });
  }

  private applyProfile(profile: CustomerProfileView): void {
    this.profileData.set(profile);
    this.authSession.setDisplayName(profile.fullName);
    this.profileForm.reset({
      fullName: profile.fullName,
      phoneNumber: profile.phoneNumber,
      address: profile.address,
    });
    if (!this.isEditing) {
      this.profileForm.disable();
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.profileForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getErrorMessage(controlName: string): string {
    const control = this.profileForm.get(controlName);
    if (!control?.errors) {
      return '';
    }
    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (controlName === 'fullName' && control.errors['pattern']) {
      return 'Full name can contain only alphabetic characters and valid spaces.';
    }
    if (controlName === 'phoneNumber' && control.errors['pattern']) {
      return 'Phone number must be 10 digits and start with 6, 7, 8, or 9.';
    }
    if (controlName === 'address' && control.errors['minlength']) {
      return 'Address must be at least 10 characters.';
    }
    return 'Invalid value.';
  }

  startEdit(): void {
    this.isEditing = true;
    this.profileForm.enable();
  }

  cancelEdit(): void {
    const profile = this.profileData();
    this.profileForm.reset({
      fullName: profile.fullName,
      phoneNumber: profile.phoneNumber,
      address: profile.address,
    });
    this.profileForm.disable();
    this.isEditing = false;
  }

  updateProfile(): void {
    this.profileForm.patchValue({
      fullName: normalizeWhitespace(this.profileForm.get('fullName')?.value),
      phoneNumber: trimText(this.profileForm.get('phoneNumber')?.value),
      address: normalizeWhitespace(this.profileForm.get('address')?.value),
    });

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation',
        detail: 'Please fix the highlighted profile fields.',
        life: 4000,
      });
      return;
    }

    this.isSubmitting = true;
    const value = this.profileForm.getRawValue();

    this.profileService
      .updateProfile({
        fullName: value.fullName,
        phoneNumber: value.phoneNumber,
        address: value.address,
      })
      .subscribe({
        next: (profile) => {
          this.applyProfile(profile);
          this.profileForm.disable();
          this.isEditing = false;
          this.isSubmitting = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Profile Updated',
            detail: 'Your profile has been saved successfully.',
            life: 4000,
          });
        },
        error: (err: { message?: string }) => {
          this.isSubmitting = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Update Failed',
            detail: err?.message ?? 'Unable to update profile. Please try again.',
            life: 5000,
          });
        },
      });
  }

  retryLoad(): void {
    this.loadProfile();
  }
}

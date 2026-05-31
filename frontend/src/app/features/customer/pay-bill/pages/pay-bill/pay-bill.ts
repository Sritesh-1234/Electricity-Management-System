import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { FloatLabel } from 'primeng/floatlabel';
import { InputText } from 'primeng/inputtext';
import { Toast } from 'primeng/toast';

import { PaymentCardDetails } from '../../../../../core/models/payment.models';
import { BillCheckoutService } from '../../../../../core/services/bill-checkout.service';
import { PaymentService } from '../../../../../core/services/api/payment.service';
import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';
import { CardPaymentForm } from '../../components/card-payment-form/card-payment-form';
import { PayMethodSelector } from '../../components/pay-method-selector/pay-method-selector';
import { PaymentHeader } from '../../components/payment-header/payment-header';
import { PaymentSummarySidebar } from '../../components/payment-summary-sidebar/payment-summary-sidebar';
import { PayBillViewService } from '../../services/pay-bill-view.service';
import { digitsOnly } from '../../validators/card.validators';

@Component({
  selector: 'app-pay-bill',
  imports: [
    HomeNavbar,
    PaymentHeader,
    PayMethodSelector,
    CardPaymentForm,
    PaymentSummarySidebar,
    Dialog,
    Button,
    Toast,
    ReactiveFormsModule,
    FloatLabel,
    InputText,
  ],
  templateUrl: './pay-bill.html',
  providers: [PayBillViewService, MessageService],
})
export class PayBillPage implements OnInit {
  readonly payBillView = inject(PayBillViewService);
  private readonly fb = inject(FormBuilder);
  private readonly checkout = inject(BillCheckoutService);
  private readonly paymentService = inject(PaymentService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  readonly confirmVisible = signal(false);
  readonly isProcessing = signal(false);
  readonly paymentError = signal<string | null>(null);
  readonly pendingCard = signal<PaymentCardDetails | null>(null);
  readonly pendingUpiId = signal<string | null>(null);
  upiForm!: FormGroup;

  ngOnInit(): void {
    this.upiForm = this.fb.group({
      upiId: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9._-]{2,256}@[A-Za-z]{2,64}$/)]],
    });

    if (!this.checkout.hasCheckoutBills()) {
      void this.router.navigate(['/customer/dashboard'], { replaceUrl: true });
      return;
    }
    this.payBillView.initFromCheckout();
  }

  get summary() {
    return this.payBillView.getSummary();
  }

  get selectedBills() {
    return this.payBillView.getBills();
  }

  get selectedBillTotal(): number {
    return this.selectedBills.reduce((total, bill) => total + Number(bill.payableAmount || 0), 0);
  }

  get amountPayable(): number {
    return this.selectedBillTotal + this.summary.convenienceCharges;
  }

  formatInr(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      currencyDisplay: 'symbol',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  }

  get paymentMethodLabel(): string {
    const labels: Record<string, string> = {
      credit: 'Credit Card',
      debit: 'Debit Card',
      upi: 'UPI',
      netbanking: 'Net Banking',
    };
    return labels[this.payBillView.paymentMethod()] ?? 'Card';
  }

  get cardLastFour(): string {
    const card = this.pendingCard();
    if (!card) {
      return '****';
    }
    return digitsOnly(card.cardNumber).slice(-4);
  }

  onCardSubmit(card: PaymentCardDetails): void {
    this.pendingCard.set(card);
    this.pendingUpiId.set(null);
    this.confirmVisible.set(true);
  }

  onNonCardSubmit(): void {
    this.pendingCard.set(null);
    this.pendingUpiId.set(null);
    this.confirmVisible.set(true);
  }

  isUpiInvalid(): boolean {
    const control = this.upiForm.get('upiId');
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getUpiError(): string {
    const control = this.upiForm.get('upiId');
    if (!control?.errors) {
      return '';
    }
    if (control.errors['required']) {
      return 'UPI ID is required.';
    }
    if (control.errors['pattern']) {
      return 'Enter a valid UPI ID, for example name@bank.';
    }
    return 'Invalid UPI ID.';
  }

  onUpiSubmit(): void {
    this.upiForm.patchValue({
      upiId: String(this.upiForm.get('upiId')?.value ?? '').trim(),
    });

    if (this.upiForm.invalid) {
      this.upiForm.markAllAsTouched();
      return;
    }

    this.pendingCard.set(null);
    this.pendingUpiId.set(this.upiForm.getRawValue().upiId);
    this.confirmVisible.set(true);
  }

  cancelConfirm(): void {
    this.confirmVisible.set(false);
  }

  confirmPayment(): void {
    const card = this.pendingCard();
    const summary = this.summary;

    this.isProcessing.set(true);
    this.paymentError.set(null);
    this.confirmVisible.set(false);

    const billIds = this.selectedBills
      .map((bill) => Number(bill.id))
      .filter((id) => Number.isFinite(id));

    this.paymentService
      .processPayment({
        billIds,
        amount: summary.finalPayable,
        paymentMethod: this.payBillView.paymentMethod(),
        cardDetails: card ?? undefined,
        upiId: this.pendingUpiId() ?? undefined,
      })
      .subscribe({
        next: (result) => {
          this.isProcessing.set(false);
          this.checkout.setLastTransaction(result);
          this.messageService.add({
            severity: 'success',
            summary: 'Payment Successful',
            detail: `Transaction ${result.transactionId} completed.`,
            life: 4000,
          });
          this.router.navigate(['/customer/payment-success', result.transactionId], {
            replaceUrl: true,
          });
        },
        error: (err: { message?: string }) => {
          this.isProcessing.set(false);
          const msg = err?.message ?? 'Payment failed. Please try again.';
          this.paymentError.set(msg);
          this.messageService.add({
            severity: 'error',
            summary: 'Payment Failed',
            detail: msg,
            life: 6000,
          });
        },
      });
  }

  retryPayment(): void {
    this.paymentError.set(null);
  }

  goToSummary(): void {
    this.router.navigate(['/customer/bill-summary']);
  }
}

import { Component, inject, OnInit, output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Button } from 'primeng/button';
import { FloatLabel } from 'primeng/floatlabel';
import { InputMask } from 'primeng/inputmask';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';

import { PaymentCardDetails } from '../../../../../core/models/payment.models';
import { normalizeWhitespace } from '../../../../../shared/validators/voltix-form.validators';
import {
  cardholderNameValidator,
  cardNumberValidator,
  cvvValidator,
  expiryDateValidator,
} from '../../validators/card.validators';
import { PayBillViewService } from '../../services/pay-bill-view.service';

@Component({
  selector: 'app-card-payment-form',
  imports: [
    ReactiveFormsModule,
    InputText,
    InputMask,
    Password,
    FloatLabel,
    Button,
  ],
  templateUrl: './card-payment-form.html',
  styles: ``,
})
export class CardPaymentForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly payBillView = inject(PayBillViewService);

  readonly submitPayment = output<PaymentCardDetails>();
  readonly showCardForm = this.payBillView.showCardForm;

  paymentForm!: FormGroup;

  ngOnInit(): void {
    this.paymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, cardNumberValidator()]],
      expiryDate: ['', [Validators.required, expiryDateValidator()]],
      cvv: ['', [Validators.required, cvvValidator()]],
      cardholderName: ['', [Validators.required, cardholderNameValidator()]],
    });
  }

  isInvalid(field: string): boolean {
    const control = this.paymentForm.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getError(field: string): string {
    const control = this.paymentForm.get(field);
    if (!control?.errors) {
      return '';
    }
    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (control.errors['invalidCardNumber']) {
      return 'Invalid card number. Enter 16 digits.';
    }
    if (control.errors['invalidExpiry']) {
      return 'Enter expiry as MM/YY.';
    }
    if (control.errors['cardExpired']) {
      return 'Card has expired.';
    }
    if (control.errors['invalidCvv']) {
      return 'CVV must be 3 or 4 digits.';
    }
    if (field === 'cardholderName' && control.errors['pattern']) {
      return 'Cardholder name can contain letters and spaces only.';
    }
    if (field === 'cardholderName' && control.errors['minlength']) {
      return 'Cardholder name must be at least 2 characters.';
    }
    return 'Invalid value.';
  }

  onSubmit(): void {
    this.paymentForm.patchValue({
      cardholderName: normalizeWhitespace(this.paymentForm.get('cardholderName')?.value),
    });

    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched();
      return;
    }

    const value = this.paymentForm.getRawValue();
    this.submitPayment.emit({
      cardNumber: value.cardNumber,
      expiryDate: value.expiryDate,
      cvv: value.cvv,
      cardholderName: normalizeWhitespace(value.cardholderName),
    });
  }
}

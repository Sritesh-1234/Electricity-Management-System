import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';

@Component({
  selector: 'app-payment-header',
  imports: [RouterLink, Button],
  templateUrl: './payment-header.html',
  styles: ``,
})
export class PaymentHeader {}

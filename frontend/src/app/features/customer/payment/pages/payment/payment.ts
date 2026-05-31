import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';

import { HomeNavbar } from '../../../../home/components/home-navbar/home-navbar';

/** US003 payment placeholder — next user story */
@Component({
  selector: 'app-payment',
  imports: [HomeNavbar, Card, Button, RouterLink],
  templateUrl: './payment.html',
  styles: ``,
})
export class PaymentPage {}

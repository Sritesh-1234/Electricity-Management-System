import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';

@Component({
  selector: 'app-summary-header',
  imports: [RouterLink, Button],
  templateUrl: './summary-header.html',
  styles: ``,
})
export class SummaryHeader {}

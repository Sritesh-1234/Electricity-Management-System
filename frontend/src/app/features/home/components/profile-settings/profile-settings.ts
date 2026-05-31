import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Avatar } from 'primeng/avatar';
import { Button } from 'primeng/button';

import { CustomerDashboardViewService } from '../../services/customer-dashboard-view.service';

@Component({
  selector: 'app-profile-settings',
  imports: [Avatar, Button, RouterLink],
  templateUrl: './profile-settings.html',
  styles: ``,
})
export class ProfileSettings {
  private readonly dashboardView = inject(CustomerDashboardViewService);

  readonly customer = this.dashboardView.customer;
}

import { Component, inject, OnInit } from '@angular/core';
import { Button } from 'primeng/button';

import { CurrentBill } from '../components/current-bill/current-bill';
import { HomeNavbar } from '../components/home-navbar/home-navbar';
import { ProfileSettings } from '../components/profile-settings/profile-settings';
import { QuickActions } from '../components/quick-actions/quick-actions';
import { WelcomeCard } from '../components/welcome-card/welcome-card';
import { CustomerDashboardViewService } from '../services/customer-dashboard-view.service';

/**
 * US002 — Customer home dashboard (logged-in view).
 */
@Component({
  selector: 'app-home',
  imports: [
    HomeNavbar,
    WelcomeCard,
    QuickActions,
    CurrentBill,
    ProfileSettings,
    Button,
  ],
  templateUrl: './home.html',
  providers: [CustomerDashboardViewService],
})
export class HomePage implements OnInit {
  readonly dashboardView = inject(CustomerDashboardViewService);

  ngOnInit(): void {
    this.dashboardView.loadDashboard();
  }

  retryLoad(): void {
    this.dashboardView.loadDashboard();
  }
}

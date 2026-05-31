import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Avatar } from 'primeng/avatar';
import { Button } from 'primeng/button';

import { AuthSessionService } from '../../../../core/services/auth-session.service';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../../home/data/home-dashboard.data';
import { ADMIN_NAV_LINKS } from '../../data/admin-nav.data';

@Component({
  selector: 'app-admin-navbar',
  imports: [Button, Avatar, RouterLink, RouterLinkActive, ThemeToggleComponent],
  templateUrl: './admin-navbar.html',
})
export class AdminNavbar {
  private readonly session = inject(AuthSessionService);

  readonly projectName = PROJECT_NAME;
  readonly navLinks = ADMIN_NAV_LINKS;

  logout(): void {
    this.session.logout();
  }
}

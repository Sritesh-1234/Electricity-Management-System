import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Avatar } from 'primeng/avatar';
import { Button } from 'primeng/button';

import { AuthSessionService } from '../../../../core/services/auth-session.service';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../../home/data/home-dashboard.data';
import { MOCK_LOGGED_IN_SME } from '../../complaints/models/sme-complaint.models';
import { SME_NAV_LINKS } from '../../data/sme-nav.data';

@Component({
  selector: 'app-sme-navbar',
  imports: [Button, Avatar, RouterLink, RouterLinkActive, ThemeToggleComponent],
  templateUrl: './sme-navbar.html',
})
export class SmeNavbar {
  private readonly session = inject(AuthSessionService);

  readonly projectName = PROJECT_NAME;
  readonly navLinks = SME_NAV_LINKS;
  readonly smeName = MOCK_LOGGED_IN_SME;

  get avatarLabel(): string {
    return this.smeName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  logout(): void {
    this.session.logout();
  }
}

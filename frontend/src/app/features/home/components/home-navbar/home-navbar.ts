import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Avatar } from 'primeng/avatar';
import { Button } from 'primeng/button';

import { AuthSessionService } from '../../../../core/services/auth-session.service';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle';
import { NAV_LINKS, PROJECT_NAME } from '../../data/home-dashboard.data';

@Component({
  selector: 'app-home-navbar',
  imports: [Button, Avatar, RouterLink, RouterLinkActive, ThemeToggleComponent],
  templateUrl: './home-navbar.html',
  styles: ``,
})
export class HomeNavbar implements OnInit {
  private readonly authSession = inject(AuthSessionService);

  readonly projectName = PROJECT_NAME;
  readonly navLinks = NAV_LINKS;
  readonly customerName = this.authSession.displayName;
  readonly avatarLabel = () => this.authSession.getAvatarLabel();

  ngOnInit(): void {
    this.authSession.refreshCustomerDisplayName();
  }

  logout(): void {
    this.authSession.logout();
  }
}

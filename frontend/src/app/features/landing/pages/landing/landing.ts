import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';

import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle';
import { PROJECT_NAME } from '../../../home/data/home-dashboard.data';
import {
  LANDING_BENEFITS,
  LANDING_FEATURES,
  LANDING_FOOTER_LINKS,
  LANDING_HERO_HIGHLIGHTS,
  LANDING_NAV_LINKS,
  LANDING_ROLES,
  LANDING_SOCIAL,
  LANDING_STATS,
} from '../../data/landing.data';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, Button, ThemeToggleComponent],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingPage {
  readonly projectName = PROJECT_NAME;
  readonly navLinks = LANDING_NAV_LINKS;
  readonly heroHighlights = LANDING_HERO_HIGHLIGHTS;
  readonly features = LANDING_FEATURES;
  readonly benefits = LANDING_BENEFITS;
  readonly roles = LANDING_ROLES;
  readonly stats = LANDING_STATS;
  readonly footerLinks = LANDING_FOOTER_LINKS;
  readonly socialLinks = LANDING_SOCIAL;
  readonly currentYear = new Date().getFullYear();

  scrollTo(fragment: string): void {
    const id = fragment === 'top' ? 'landing-top' : fragment;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

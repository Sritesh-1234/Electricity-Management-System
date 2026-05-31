import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { QUICK_ACTIONS } from '../../data/home-dashboard.data';

@Component({
  selector: 'app-quick-actions',
  imports: [RouterLink],
  templateUrl: './quick-actions.html',
  styles: ``,
})
export class QuickActions {
  readonly actions = QUICK_ACTIONS;

  /** Icon container color themes — visual only */
  readonly iconThemes = [
    'action-icon-violet',
    'action-icon-blue',
    'action-icon-emerald',
    'action-icon-amber',
    'action-icon-rose',
  ];
}

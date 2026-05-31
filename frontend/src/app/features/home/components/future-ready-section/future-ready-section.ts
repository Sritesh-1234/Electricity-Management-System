import { Component } from '@angular/core';
import { Tag } from 'primeng/tag';

import { HOME_FUTURE_STORIES } from '../../data/home.data';

@Component({
  selector: 'app-future-ready-section',
  imports: [Tag],
  templateUrl: './future-ready-section.html',
  styles: ``,
})
export class FutureReadySection {
  readonly stories = HOME_FUTURE_STORIES;

  getSeverity(status: string): 'info' | 'warn' {
    return status === 'coming-soon' ? 'warn' : 'info';
  }

  getLabel(status: string): string {
    return status === 'coming-soon' ? 'Coming Soon' : 'Planned';
  }
}

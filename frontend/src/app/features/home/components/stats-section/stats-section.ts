import { Component } from '@angular/core';
import { Card } from 'primeng/card';

import { HOME_STATS } from '../../data/home.data';

@Component({
  selector: 'app-stats-section',
  imports: [Card],
  templateUrl: './stats-section.html',
  styles: ``,
})
export class StatsSection {
  readonly stats = HOME_STATS;
}

import { Component } from '@angular/core';
import { Card } from 'primeng/card';

import { HOME_FEATURES } from '../../data/home.data';

@Component({
  selector: 'app-features-section',
  imports: [Card],
  templateUrl: './features-section.html',
  styles: ``,
})
export class FeaturesSection {
  readonly features = HOME_FEATURES;
}

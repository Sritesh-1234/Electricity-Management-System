import { Component } from '@angular/core';

import { HOME_WHY_CHOOSE } from '../../data/home.data';

@Component({
  selector: 'app-why-choose-section',
  imports: [],
  templateUrl: './why-choose-section.html',
  styles: ``,
})
export class WhyChooseSection {
  readonly reasons = HOME_WHY_CHOOSE;
}

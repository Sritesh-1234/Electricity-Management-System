import { Component } from '@angular/core';

import { HOME_FOOTER } from '../../data/home.data';

@Component({
  selector: 'app-home-footer',
  imports: [],
  templateUrl: './home-footer.html',
  styles: ``,
})
export class HomeFooter {
  readonly footer = HOME_FOOTER;
}

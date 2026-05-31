import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';

import { HOME_HERO } from '../../data/home.data';

@Component({
  selector: 'app-hero-section',
  imports: [Button, RouterLink],
  templateUrl: './hero-section.html',
  styles: ``,
})
export class HeroSection {
  readonly hero = HOME_HERO;
}

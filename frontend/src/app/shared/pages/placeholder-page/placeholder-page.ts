import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { ThemeToggleComponent } from '../../components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-placeholder-page',
  imports: [Card, Button, RouterLink, ThemeToggleComponent],
  templateUrl: './placeholder-page.html',
  styles: ``,
})
export class PlaceholderPage {
  private readonly route = inject(ActivatedRoute);

  readonly title = this.route.snapshot.data['title'] ?? 'Page';
  readonly showChangePassword = !!this.route.snapshot.data['showChangePassword'];
  readonly description =
    this.route.snapshot.data['description'] ??
    'This section will be implemented in a future user story.';
}

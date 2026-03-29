import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from '@shared/components/navbar.component';
import { LoaderComponent } from '@shared/components/loader.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, LoaderComponent],
  template: `
    <app-navbar *ngIf="showNavbar"></app-navbar>
    <main class="app-shell-page" [class.auth-shell-mode]="!showNavbar">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }

    .app-shell-page {
      min-height: 100vh;
    }

    .app-shell-page.auth-shell-mode {
      min-height: 100vh;
    }
  `]
})
export class AppComponent {
  title = 'Loan Management System';

  showNavbar = true;

  constructor(private router: Router) {
    this.updateNavbarVisibility(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.updateNavbarVisibility(event.urlAfterRedirects));
  }

  private updateNavbarVisibility(url: string): void {
    this.showNavbar = !url.startsWith('/auth');
  }
}

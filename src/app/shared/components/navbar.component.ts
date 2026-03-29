import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { User } from '@shared/models/auth.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatDividerModule, RouterModule],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <div class="brand-block" routerLink="/dashboard">
        <img class="brand-logo brand-logo-full" src="assets/brand/primeloan-hub-logo-dark.svg" alt="PrimeLoan Hub logo">
        <img class="brand-logo brand-logo-icon" src="assets/brand/primeloan-hub-icon-dark.svg" alt="PrimeLoan Hub icon">
      </div>

      <span class="spacer"></span>

      <div class="nav-links">
      <button mat-button routerLink="/dashboard" routerLinkActive="active-link" [routerLinkActiveOptions]="{ exact: true }" class="nav-link">
        <mat-icon>dashboard</mat-icon>
        Dashboard
      </button>

      <button mat-button routerLink="/loans" routerLinkActive="active-link" class="nav-link">
        <mat-icon>description</mat-icon>
        Loans
      </button>
      <button mat-button routerLink="/user/profile" routerLinkActive="active-link" class="nav-link">
        <mat-icon>person</mat-icon>
        Profile
      </button>
      </div>

      <button mat-icon-button class="mobile-nav-trigger" [matMenuTriggerFor]="mobileMenu" aria-label="Open navigation menu">
        <mat-icon>menu</mat-icon>
      </button>

      <button mat-icon-button class="profile-trigger" [matMenuTriggerFor]="menu" *ngIf="currentUser$ | async as user">
        <span class="profile-initial">{{ user.name.charAt(0) || 'U' }}</span>
      </button>

      <mat-menu #mobileMenu="matMenu" class="mobile-menu-panel">
        <button mat-menu-item routerLink="/dashboard">
          <mat-icon>dashboard</mat-icon>
          <span>Dashboard</span>
        </button>
        <button mat-menu-item routerLink="/loans">
          <mat-icon>description</mat-icon>
          <span>Loans</span>
        </button>
        <button mat-menu-item routerLink="/user/profile">
          <mat-icon>person</mat-icon>
          <span>Profile</span>
        </button>
      </mat-menu>
      
      <mat-menu #menu="matMenu">
        <button mat-menu-item routerLink="/user/profile">
          <mat-icon>person</mat-icon>
          <span>Profile</span>
        </button>
        <button mat-menu-item *ngIf="(currentUser$ | async)?.role === 'ADMIN'" routerLink="/admin">
          <mat-icon>admin_panel_settings</mat-icon>
          <span>Admin Panel</span>
        </button>
        <mat-divider></mat-divider>
        <button mat-menu-item (click)="logout()">
          <mat-icon>logout</mat-icon>
          <span>Logout</span>
        </button>
      </mat-menu>
    </mat-toolbar>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      gap: 20px;
      min-height: 76px;
      padding: 0 24px;
      background: linear-gradient(135deg, #2447d5 0%, #3556dd 45%, #1733a6 100%);
      box-shadow: 0 10px 30px rgba(23, 51, 166, 0.28);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .brand-block {
      display: flex;
      align-items: center;
      cursor: pointer;
      min-width: 0;
    }
    .brand-logo {
      display: block;
      user-select: none;
      -webkit-user-drag: none;
    }
    .brand-logo-full {
      height: 42px;
      width: auto;
      max-width: min(320px, 38vw);
    }
    .brand-logo-icon {
      display: none;
      width: 42px;
      height: 42px;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .mobile-nav-trigger {
      display: none;
      color: #ffffff;
      background: rgba(255,255,255,0.12);
    }
    .nav-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 42px;
      padding: 0 14px;
      border-radius: 12px;
      color: rgba(255,255,255,0.92);
      font-weight: 500;
      transition: background-color 0.18s ease, transform 0.18s ease;
    }
    .nav-link:hover {
      background: rgba(255,255,255,0.12);
    }
    .active-link {
      background: rgba(255,255,255,0.18);
      color: #ffffff;
    }
    .profile-trigger {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: rgba(255,255,255,0.14);
      color: #ffffff;
      border: 1px solid rgba(255,255,255,0.14);
    }
    .profile-initial {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      font-size: 0.92rem;
      font-weight: 700;
      text-transform: uppercase;
    }
    .spacer {
      flex: 1 1 auto;
    }
    @media (max-width: 780px) {
      .navbar {
        min-height: 68px;
        padding: 0 16px;
        gap: 12px;
      }
      .brand-logo-full {
        display: none;
      }
      .brand-logo-icon {
        display: block;
        width: 38px;
        height: 38px;
      }
      .nav-links {
        display: none;
      }
      .mobile-nav-trigger {
        display: inline-flex;
      }
    }
  `]
})
export class NavbarComponent implements OnInit {
  currentUser$ = this.authService.currentUser$;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}

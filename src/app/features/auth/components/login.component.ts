import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { NotificationService } from '@shared/services/notification.service';
import { LoginRequest } from '@shared/models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    RouterModule
  ],
  template: `
    <div class="pl-auth-shell login-shell">
      <div class="pl-auth-grid">
        <section class="pl-auth-hero hero-panel">
          <img src="assets/brand/primeloan-hub-logo-dark.svg" alt="PrimeLoan Hub" class="hero-logo">
          <div class="hero-content">
            <span class="hero-kicker">Trusted fintech lending</span>
            <h1>Sign in to manage approvals, applications, and customer growth.</h1>
            <p>
              A clean, secure workspace for borrowers and loan teams to track every request from intake to disbursement.
            </p>
          </div>

          <div class="hero-metrics">
            <div class="metric-card">
              <strong>Fast review</strong>
              <span>Real-time status visibility across pending and approved loans.</span>
            </div>
            <div class="metric-card">
              <strong>Secure access</strong>
              <span>OTP-ready and password-protected authentication for customer trust.</span>
            </div>
          </div>
        </section>

        <mat-card class="pl-auth-card login-card">
          <mat-card-content>
            <div class="card-inner">
              <div class="card-header">
                <span class="eyebrow">Welcome back</span>
                <h2>Login to PrimeLoan Hub</h2>
                <p>Use your registered mobile number and password to continue.</p>
              </div>

              <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Mobile Number</mat-label>
                  <mat-icon matPrefix>phone_iphone</mat-icon>
                  <input matInput formControlName="mobileNumber" placeholder="05XXXXXXXX" type="tel" />
                  <mat-error *ngIf="mobileNumber?.hasError('required')">Mobile number is required</mat-error>
                  <mat-error *ngIf="mobileNumber?.hasError('pattern')">Enter a valid registered mobile number</mat-error>
                  <mat-hint>Use the same number used during registration</mat-hint>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width password-field">
                  <mat-label>Password</mat-label>
                  <mat-icon matPrefix>lock</mat-icon>
                  <input matInput formControlName="password" placeholder="Enter your password" [type]="hidePassword ? 'password' : 'text'" />
                  <button mat-icon-button matSuffix (click)="togglePasswordVisibility()" type="button">
                    <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error *ngIf="password?.hasError('required')">Password is required</mat-error>
                  <mat-error *ngIf="password?.hasError('minlength')">Password must be at least 8 characters</mat-error>
                </mat-form-field>

                <button mat-raised-button color="primary" class="submit-button" [disabled]="!loginForm.valid || isLoading">
                  <mat-spinner *ngIf="isLoading" diameter="20"></mat-spinner>
                  <mat-icon *ngIf="!isLoading">login</mat-icon>
                  {{ isLoading ? 'Signing in...' : 'Sign In' }}
                </button>
              </form>

              <p class="switch-link">
                Don’t have an account?
                <a routerLink="/auth/register">Create one</a>
              </p>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .login-shell {
      position: relative;
    }

    .hero-panel {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 620px;
    }

    .hero-logo {
      width: min(320px, 100%);
      height: auto;
    }

    .hero-content {
      position: relative;
      z-index: 1;
      max-width: 540px;
    }

    .hero-kicker {
      display: inline-flex;
      padding: 7px 12px;
      border-radius: 999px;
      background: rgba(255,255,255,0.12);
      font-size: 0.78rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      font-weight: 700;
      margin-bottom: 18px;
    }

    .hero-content h1 {
      font-size: clamp(2.2rem, 3vw, 3.6rem);
      line-height: 1.02;
      margin-bottom: 14px;
      max-width: 12ch;
    }

    .hero-content p {
      color: rgba(255,255,255,0.82);
      font-size: 1rem;
      max-width: 56ch;
    }

    .hero-metrics {
      display: grid;
      gap: 14px;
      margin-top: 28px;
    }

    .metric-card {
      padding: 18px 20px;
      border-radius: 18px;
      background: rgba(255,255,255,0.12);
      border: 1px solid rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
    }

    .metric-card strong {
      display: block;
      margin-bottom: 4px;
      font-size: 1rem;
    }

    .metric-card span {
      color: rgba(255,255,255,0.8);
      font-size: 0.92rem;
    }

    .login-card {
      padding: 32px;
      display: flex;
      align-items: center;
    }

    .card-inner {
      width: 100%;
    }

    .card-header {
      margin-bottom: 24px;
    }

    .card-header h2 {
      margin: 14px 0 8px;
      font-size: 2rem;
      color: var(--pl-text);
    }

    .card-header p {
      color: var(--pl-text-soft);
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      padding: 6px 10px;
      border-radius: 999px;
      background: rgba(30, 58, 138, 0.08);
      color: var(--pl-primary);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .full-width {
      width: 100%;
      margin-bottom: 14px;
    }

    .password-field button[mat-icon-button] {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .submit-button {
      width: 100%;
      min-height: 52px;
      margin-top: 8px;
      border-radius: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: var(--pl-gradient-main);
    }

    .switch-link {
      margin-top: 22px;
      text-align: center;
      color: var(--pl-text-soft);
    }

    .switch-link a {
      color: var(--pl-primary);
      font-weight: 700;
      text-decoration: none;
    }

    @media (max-width: 960px) {
      .hero-panel {
        min-height: auto;
      }

      .login-card {
        padding: 24px;
      }
    }
  `]
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  isLoading = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notification: NotificationService
  ) {
    this.loginForm = this.fb.group({
      mobileNumber: ['', [Validators.required, Validators.pattern(/^\d{10,15}$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngOnInit(): void {}

  get mobileNumber() {
    return this.loginForm.get('mobileNumber');
  }

  get password() {
    return this.loginForm.get('password');
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  onLogin(): void {
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    const request: LoginRequest = this.loginForm.value;

    this.authService.login(request).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.notification.success('Login successful!');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading = false;
        const backendMessage =
          error?.error?.message ||
          (typeof error?.error === 'string' ? error.error : null) ||
          error?.message;
        this.notification.error(backendMessage || 'Login failed');
      }
    });
  }
}

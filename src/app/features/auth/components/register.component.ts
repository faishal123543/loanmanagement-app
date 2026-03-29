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
import { RegisterRequest } from '@shared/models/auth.model';

@Component({
  selector: 'app-register',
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
    <div class="pl-auth-shell register-shell">
      <div class="pl-auth-grid">
        <section class="pl-auth-hero hero-panel">
          <img src="assets/brand/primeloan-hub-logo-dark.svg" alt="PrimeLoan Hub" class="hero-logo">
          <div class="hero-content">
            <span class="hero-kicker">Open your lending profile</span>
            <h1>Create your borrower account in a few guided steps.</h1>
            <p>
              Register once to access secure loan applications, track approvals, and manage your financial profile from one place.
            </p>
          </div>

          <div class="benefit-list">
            <div class="benefit-item"><mat-icon>verified_user</mat-icon><span>Secure onboarding with verification-ready authentication</span></div>
            <div class="benefit-item"><mat-icon>bolt</mat-icon><span>Fast application flow built for modern lending journeys</span></div>
            <div class="benefit-item"><mat-icon>insights</mat-icon><span>Real-time dashboard once your account is active</span></div>
          </div>
        </section>

        <mat-card class="pl-auth-card register-card">
          <mat-card-content>
            <div class="card-inner">
              <div class="card-header">
                <span class="eyebrow">Create account</span>
                <h2>Start with PrimeLoan Hub</h2>
                <p>Set up your secure account to apply, track, and manage your loans.</p>
              </div>

              <form [formGroup]="registerForm" (ngSubmit)="onRegister()">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Full Name</mat-label>
                  <mat-icon matPrefix>person</mat-icon>
                  <input matInput formControlName="name" placeholder="Enter your full name" type="text" />
                  <mat-error *ngIf="name?.hasError('required')">Name is required</mat-error>
                  <mat-error *ngIf="name?.hasError('minlength')">Name must be at least 2 characters</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Mobile Number</mat-label>
                  <mat-icon matPrefix>phone_iphone</mat-icon>
                  <input matInput formControlName="mobileNumber" placeholder="05XXXXXXXX" type="tel" />
                  <mat-error *ngIf="mobileNumber?.hasError('required')">Mobile number is required</mat-error>
                  <mat-error *ngIf="mobileNumber?.hasError('pattern')">Enter a valid mobile number</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>National ID</mat-label>
                  <mat-icon matPrefix>badge</mat-icon>
                  <input matInput formControlName="nationalId" placeholder="Enter your national ID" type="text" />
                  <mat-error *ngIf="nationalId?.hasError('required')">National ID is required</mat-error>
                  <mat-error *ngIf="nationalId?.hasError('minlength')">National ID must be at least 8 characters</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width password-field">
                  <mat-label>Password</mat-label>
                  <mat-icon matPrefix>lock</mat-icon>
                  <input matInput formControlName="password" placeholder="Create a strong password" [type]="hidePassword ? 'password' : 'text'" />
                  <button mat-icon-button matSuffix (click)="togglePasswordVisibility()" type="button">
                    <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error *ngIf="password?.hasError('required')">Password is required</mat-error>
                  <mat-error *ngIf="password?.hasError('minlength')">Password must be at least 8 characters</mat-error>
                </mat-form-field>

                <button mat-raised-button color="primary" class="submit-button" [disabled]="!registerForm.valid || isLoading">
                  <mat-spinner *ngIf="isLoading" diameter="20"></mat-spinner>
                  <mat-icon *ngIf="!isLoading">person_add</mat-icon>
                  {{ isLoading ? 'Creating account...' : 'Create Account' }}
                </button>
              </form>

              <p class="switch-link">
                Already registered?
                <a routerLink="/auth/login">Sign in</a>
              </p>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .hero-panel {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 640px;
    }

    .hero-logo {
      width: min(320px, 100%);
      height: auto;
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
      font-size: clamp(2.2rem, 3vw, 3.4rem);
      line-height: 1.02;
      margin-bottom: 14px;
      max-width: 12ch;
    }

    .hero-content p {
      color: rgba(255,255,255,0.82);
      max-width: 56ch;
    }

    .benefit-list {
      display: grid;
      gap: 14px;
      margin-top: 28px;
    }

    .benefit-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 16px 18px;
      border-radius: 18px;
      background: rgba(255,255,255,0.12);
      border: 1px solid rgba(255,255,255,0.1);
    }

    .benefit-item mat-icon {
      color: #bfdbfe;
    }

    .register-card {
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

      .register-card {
        padding: 24px;
      }
    }
  `]
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  isLoading = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notification: NotificationService
  ) {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      mobileNumber: ['', [Validators.required, Validators.pattern(/^\d{10,15}$/)]],
      nationalId: ['', [Validators.required, Validators.minLength(8)]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngOnInit(): void {}

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  get name() {
    return this.registerForm.get('name');
  }

  get mobileNumber() {
    return this.registerForm.get('mobileNumber');
  }

  get nationalId() {
    return this.registerForm.get('nationalId');
  }

  get password() {
    return this.registerForm.get('password');
  }

  onRegister(): void {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    const request: RegisterRequest = this.registerForm.value;

    this.authService.register(request).subscribe({
      next: () => {
        this.authService.sendOtp({ mobileNumber: request.mobileNumber }).subscribe({
          next: () => {
            this.isLoading = false;
            this.notification.success('OTP sent. Please verify your account.');
            this.router.navigate(['/auth/verify-otp'], {
              queryParams: { mobileNumber: request.mobileNumber }
            });
          },
          error: () => {
            this.isLoading = false;
            this.notification.error('Registered, but OTP send failed. Please request resend.');
            this.router.navigate(['/auth/verify-otp'], {
              queryParams: { mobileNumber: request.mobileNumber }
            });
          }
        });
      },
      error: (error) => {
        this.isLoading = false;
        const backendMessage =
          error?.error?.message ||
          (typeof error?.error === 'string' ? error.error : null) ||
          error?.message;
        this.notification.error(backendMessage || 'Registration failed');
      }
    });
  }
}

import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '@core/services/auth.service';
import { NotificationService } from '@shared/services/notification.service';

@Component({
  selector: 'app-otp-verification',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="otp-container">
      <mat-card class="otp-card">
        <mat-card-header>
          <mat-card-title>Verify OTP</mat-card-title>
          <mat-card-subtitle>Enter the 6-digit code sent to your registered contact</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <p class="contact" *ngIf="mobileNumber">Mobile: {{ mobileNumber }}</p>

          <form [formGroup]="otpForm" (ngSubmit)="onVerify()">
            <mat-form-field appearance="fill" class="full-width">
              <mat-label>OTP Code</mat-label>
              <input
                matInput
                formControlName="otp"
                placeholder="Enter 6-digit OTP"
                maxlength="6"
                inputmode="numeric"
              />
              <mat-error *ngIf="otp?.hasError('required')">OTP is required</mat-error>
              <mat-error *ngIf="otp?.hasError('pattern')">OTP must be 6 digits</mat-error>
            </mat-form-field>

            <button mat-raised-button color="primary" class="full-width" [disabled]="otpForm.invalid || isVerifying">
              <mat-spinner *ngIf="isVerifying" diameter="20"></mat-spinner>
              {{ isVerifying ? 'Verifying...' : 'Verify OTP' }}
            </button>
          </form>

          <div class="actions">
            <button mat-button type="button" (click)="onResend()" [disabled]="isResending || !mobileNumber || resendCooldown > 0">
              {{ isResending ? 'Resending...' : resendCooldown > 0 ? 'Resend in ' + resendCooldown + 's' : 'Resend OTP' }}
            </button>
            <a routerLink="/auth/login">Back to login</a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .otp-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 16px;
    }
    .otp-card {
      width: 100%;
      max-width: 420px;
      padding: 24px;
    }
    .contact {
      margin-bottom: 12px;
      color: #444;
      font-size: 14px;
    }
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    .actions {
      margin-top: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  `]
})
export class OtpVerificationComponent implements OnInit, OnDestroy {
  otpForm: FormGroup;
  mobileNumber = '';
  isVerifying = false;
  isResending = false;
  resendCooldown = 0;
  private cooldownTimer: any;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private notification: NotificationService
  ) {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  ngOnInit(): void {
    this.mobileNumber = this.route.snapshot.queryParamMap.get('mobileNumber') || '';
  }

  get otp() {
    return this.otpForm.get('otp');
  }

  onVerify(): void {
    if (this.otpForm.invalid || !this.mobileNumber) {
      if (!this.mobileNumber) {
        this.notification.error('Missing mobile number. Please register again.');
      }
      return;
    }

    this.isVerifying = true;
    this.authService
      .verifyOtp({
        mobileNumber: this.mobileNumber,
        otp: this.otpForm.value.otp
      })
      .subscribe({
        next: () => {
          this.isVerifying = false;
          this.notification.success('Account verified successfully. Please log in.');
          this.router.navigate(['/auth/login']);
        },
        error: (error) => {
          this.isVerifying = false;
          const backendMessage =
            error?.error?.message ||
            (typeof error?.error === 'string' ? error.error : null) ||
            error?.message;
          this.notification.error(backendMessage || 'OTP verification failed');
        }
      });
  }

  onResend(): void {
    if (!this.mobileNumber) {
      this.notification.error('Missing mobile number. Please register again.');
      return;
    }

    this.isResending = true;
    this.authService.resendOtp({ mobileNumber: this.mobileNumber }).subscribe({
      next: (response) => {
        this.isResending = false;
        this.notification.success(response.message || 'OTP resent successfully');
        this.startCooldown(60);
      },
      error: (error) => {
        this.isResending = false;
        const backendMessage =
          error?.error?.message ||
          (typeof error?.error === 'string' ? error.error : null) ||
          error?.message;
        this.notification.error(backendMessage || 'Failed to resend OTP');
      }
    });
  }

  private startCooldown(seconds: number): void {
    this.resendCooldown = seconds;
    clearInterval(this.cooldownTimer);
    this.cooldownTimer = setInterval(() => {
      this.resendCooldown--;
      if (this.resendCooldown <= 0) {
        clearInterval(this.cooldownTimer);
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.cooldownTimer);
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { LoanService } from '@features/loan/services/loan.service';
import { NotificationService } from '@shared/services/notification.service';
import { LoanApplication } from '@shared/models/auth.model';

@Component({
  selector: 'app-loan-application',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="application-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Apply for Loan</mat-card-title>
          <mat-card-subtitle>Fill in your details to apply for a loan</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="loanForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Loan Amount (₹)</mat-label>
              <input
                matInput
                formControlName="amount"
                type="number"
                placeholder="Enter loan amount"
              />
              <mat-error *ngIf="amount?.hasError('required')">
                Loan amount is required
              </mat-error>
              <mat-error *ngIf="amount?.hasError('min')">
                Minimum amount is ₹10,000
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Tenure (Months)</mat-label>
              <input
                matInput
                formControlName="tenure"
                type="number"
                placeholder="Enter tenure in months"
              />
              <mat-error *ngIf="tenure?.hasError('required')">
                Tenure is required
              </mat-error>
              <mat-error *ngIf="tenure?.hasError('min')">
                Minimum tenure is 6 months
              </mat-error>
              <mat-error *ngIf="tenure?.hasError('max')">
                Maximum tenure is 60 months
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Annual Income (₹)</mat-label>
              <input
                matInput
                formControlName="income"
                type="number"
                placeholder="Enter your annual income"
              />
              <mat-error *ngIf="income?.hasError('required')">
                Annual income is required
              </mat-error>
              <mat-error *ngIf="income?.hasError('min')">
                Minimum income is ₹100,000
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Employment Type</mat-label>
              <mat-select formControlName="employmentType">
                <mat-option value="SALARIED">Salaried</mat-option>
                <mat-option value="SELF_EMPLOYED">Self Employed</mat-option>
                <mat-option value="BUSINESS">Business</mat-option>
                <mat-option value="RETIRED">Retired</mat-option>
              </mat-select>
              <mat-error *ngIf="employmentType?.hasError('required')">
                Employment type is required
              </mat-error>
            </mat-form-field>

            <div class="button-group">
              <button
                mat-raised-button
                color="primary"
                [disabled]="!loanForm.valid || isLoading"
              >
                <mat-spinner *ngIf="isLoading" diameter="20"></mat-spinner>
                {{ isLoading ? 'Applying...' : 'Apply for Loan' }}
              </button>
              <button
                mat-stroked-button
                type="button"
                (click)="loanForm.reset()"
              >
                Reset
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .application-container {
      padding: 24px;
      max-width: 600px;
      margin: 0 auto;
    }
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    .button-group {
      display: flex;
      gap: 12px;
      margin-top: 24px;
    }
    .button-group button {
      flex: 1;
    }
  `]
})
export class LoanApplicationComponent implements OnInit {
  loanForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private loanService: LoanService,
    private router: Router,
    private notification: NotificationService
  ) {
    this.loanForm = this.fb.group({
      amount: ['', [Validators.required, Validators.min(10000)]],
      tenure: ['', [Validators.required, Validators.min(6), Validators.max(60)]],
      income: ['', [Validators.required, Validators.min(100000)]],
      employmentType: ['', Validators.required]
    });
  }

  ngOnInit(): void {}

  get amount() {
    return this.loanForm.get('amount');
  }

  get tenure() {
    return this.loanForm.get('tenure');
  }

  get income() {
    return this.loanForm.get('income');
  }

  get employmentType() {
    return this.loanForm.get('employmentType');
  }

  onSubmit(): void {
    if (this.loanForm.invalid) return;

    this.isLoading = true;
    const application: LoanApplication = this.loanForm.value;

    this.loanService.applyLoan(application).subscribe({
      next: (loan) => {
        this.notification.success('Loan application submitted successfully!');
        this.router.navigate(['/loans', loan.id]);
      },
      error: (error) => {
        this.isLoading = false;
        this.notification.error(error.error?.message || 'Failed to apply for loan');
      }
    });
  }
}

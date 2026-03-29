import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoanService, LoanRequest, Loan } from '@core/services/loan.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-apply-loan',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './apply-loan.component.html',
  styleUrls: ['./apply-loan.component.css']
})
export class ApplyLoanComponent implements OnInit, OnDestroy {
  
  loanForm!: FormGroup;
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
  
  // Form options
  loanTypes = [
    { value: 'PERSONAL', label: 'Personal Loan', description: 'For personal expenses, education, travel, etc.' },
    { value: 'CAR', label: 'Car Loan', description: 'For purchasing a vehicle' },
    { value: 'HOME', label: 'Home Loan', description: 'For purchasing or renovating a home' }
  ];
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private loanService: LoanService,
    private router: Router
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    // Form is initialized in constructor
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Initialize the form with validation rules
   */
  initializeForm(): void {
    this.loanForm = this.fb.group({
      loanType: ['', [Validators.required]],
      amount: ['', [
        Validators.required,
        Validators.min(1000),
        Validators.pattern(/^\d+(\.\d+)?$/)
      ]],
      durationMonths: ['', [
        Validators.required,
        Validators.min(1),
        Validators.max(360)
      ]],
      monthlyIncome: ['', [
        Validators.required,
        Validators.min(1),
        Validators.pattern(/^\d+(\.\d+)?$/)
      ]],
      employerName: ['', [Validators.required, Validators.minLength(2)]],
      hasExistingLoans: [false, [Validators.required]],
      creditScore: ['', [
        Validators.required,
        Validators.min(300),
        Validators.max(850)
      ]],
      purposeOfLoan: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  /**
   * Get form controls for template
   */
  get f() {
    return this.loanForm.controls;
  }

  /**
   * Check if a field has an error
   */
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.loanForm.get(fieldName);
    return !!(field && field.hasError(errorType) && (field.dirty || field.touched));
  }

  /**
   * Get error message for a field
   */
  getErrorMessage(fieldName: string): string {
    const field = this.loanForm.get(fieldName);
    if (!field) return '';

    if (field.hasError('required')) return `${this.getFieldLabel(fieldName)} is required`;
    if (field.hasError('min')) return `${this.getFieldLabel(fieldName)} is too low`;
    if (field.hasError('max')) return `${this.getFieldLabel(fieldName)} is too high`;
    if (field.hasError('minlength')) return `${this.getFieldLabel(fieldName)} must be longer`;
    if (field.hasError('pattern')) return `${this.getFieldLabel(fieldName)} format is invalid`;
    
    return 'Invalid input';
  }

  /**
   * Get field label for display
   */
  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      loanType: 'Loan Type',
      amount: 'Loan Amount',
      durationMonths: 'Duration',
      monthlyIncome: 'Monthly Income',
      employerName: 'Employer Name',
      creditScore: 'Credit Score',
      purposeOfLoan: 'Purpose of Loan'
    };
    return labels[fieldName] || fieldName;
  }

  /**
   * Submit the loan application
   */
  submitApplication(): void {
    this.errorMessage = '';
    this.successMessage = '';

    // Mark all fields as touched to show validation errors
    if (this.loanForm.invalid) {
      Object.keys(this.loanForm.controls).forEach(key => {
        this.loanForm.get(key)?.markAsTouched();
      });
      this.errorMessage = 'Please fix all validation errors before submitting';
      return;
    }

    this.isSubmitting = true;

    const loanRequest: LoanRequest = {
      loanType: this.loanForm.get('loanType')?.value,
      amount: parseFloat(this.loanForm.get('amount')?.value),
      durationMonths: parseInt(this.loanForm.get('durationMonths')?.value),
      monthlyIncome: parseFloat(this.loanForm.get('monthlyIncome')?.value),
      employerName: this.loanForm.get('employerName')?.value,
      hasExistingLoans: this.loanForm.get('hasExistingLoans')?.value,
      creditScore: parseInt(this.loanForm.get('creditScore')?.value),
      purposeOfLoan: this.loanForm.get('purposeOfLoan')?.value
    };

    this.loanService.applyLoan(loanRequest)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: Loan) => {
          this.isSubmitting = false;
          this.successMessage = `Loan application submitted successfully! Your application ID: ${response.id}`;
          this.loanForm.reset();
          
          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 2000);
        },
        error: (error) => {
          this.isSubmitting = false;
          if (error.status === 400) {
            this.errorMessage = error.error?.message || 'Invalid input. Please check all fields.';
          } else if (error.status === 401) {
            this.errorMessage = 'Your session has expired. Please log in again.';
            setTimeout(() => this.router.navigate(['/auth/login']), 1500);
          } else {
            this.errorMessage = error.error?.message || 'Failed to submit loan application. Please try again.';
          }
          console.error('Loan application error:', error);
        }
      });
  }

  /**
   * Reset the form
   */
  resetForm(): void {
    this.loanForm.reset();
    Object.keys(this.loanForm.controls).forEach(key => {
      this.loanForm.get(key)?.markAsUntouched();
      this.loanForm.get(key)?.markAsPristine();
    });
    this.errorMessage = '';
    this.successMessage = '';
  }

  /**
   * Calculate EMI (simple calculation)
   */
  calculateEMI(): void {
    const amount = this.loanForm.get('amount')?.value;
    const duration = this.loanForm.get('durationMonths')?.value;
    
    if (amount && duration) {
      // Simple calculation: EMI = Amount / Duration (without interest)
      const emi = (parseFloat(amount) / parseInt(duration)).toFixed(2);
      console.log(`Estimated Monthly EMI: SAR ${emi}`);
    }
  }

  /**
   * Go back to dashboard
   */
  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}

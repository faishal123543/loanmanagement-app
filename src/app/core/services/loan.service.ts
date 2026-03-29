import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface LoanRequest {
  loanType: string;
  amount: number;
  durationMonths: number;
  monthlyIncome: number;
  employerName: string;
  hasExistingLoans: boolean;
  creditScore: number;
  purposeOfLoan: string;
}

export interface Loan {
  id: number;
  loanType: string;
  amount: number;
  status: string;
  durationMonths: number;
  monthlyIncome: number;
  employerName: string;
  hasExistingLoans: boolean;
  creditScore: number;
  purposeOfLoan: string;
  createdAt: string;
  updatedAt: string;
  rejectionReason?: string;
}

export interface DashboardSummary {
  totalLoansApplied: number;
  approvedLoansCount: number;
  rejectedLoansCount: number;
  pendingLoansCount: number;
  totalLoanAmountRequested: number;
  totalApprovedAmount: number;
  remainingBalance: number;
  userName: string;
  mobileNumber: string;
  nationalId: string;
  accountStatus: string;
}

@Injectable({
  providedIn: 'root'
})
export class LoanService {
  private apiUrl = '/api/v1/loans';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Apply for a new loan
   */
  applyLoan(loanRequest: LoanRequest): Observable<Loan> {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) {
      throw new Error('User ID not found. Please log in again.');
    }

    const params = new HttpParams().set('userId', userId.toString());
    return this.http.post<Loan>(this.apiUrl, loanRequest, { params });
  }

  /**
   * Get all loans for the current user
   */
  getUserLoans(): Observable<Loan[]> {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) {
      throw new Error('User ID not found. Please log in again.');
    }

    const params = new HttpParams().set('userId', userId.toString());
    return this.http.get<Loan[]>(this.apiUrl, { params });
  }

  /**
   * Get dashboard summary for the current user
   */
  getDashboardSummary(): Observable<DashboardSummary> {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) {
      throw new Error('User ID not found. Please log in again.');
    }

    const params = new HttpParams().set('userId', userId.toString());
    return this.http.get<DashboardSummary>(`${this.apiUrl}/dashboard`, { params });
  }

  /**
   * Get a specific loan by ID
   */
  getLoan(loanId: number): Observable<Loan> {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) {
      throw new Error('User ID not found. Please log in again.');
    }

    const params = new HttpParams().set('userId', userId.toString());
    return this.http.get<Loan>(`${this.apiUrl}/${loanId}`, { params });
  }

  /**
   * Update loan status (admin only)
   */
  updateLoanStatus(
    loanId: number,
    status: string,
    rejectionReason?: string
  ): Observable<Loan> {
    let params = new HttpParams().set('status', status);
    if (rejectionReason) {
      params = params.set('rejectionReason', rejectionReason);
    }
    return this.http.put<Loan>(`${this.apiUrl}/${loanId}/status`, {}, { params });
  }

  /**
   * Check loan service health
   */
  healthCheck(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`);
  }
}

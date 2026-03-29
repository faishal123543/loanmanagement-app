import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@core/services/auth.service';
import { LoanService, Loan, DashboardSummary } from '@core/services/loan.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  
  // Summary stats
  dashboardSummary: DashboardSummary | null = null;
  
  // Recent loans
  recentLoans: Loan[] = [];
  allLoans: Loan[] = [];
  
  // Loading states
  isLoading = true;
  isLoadingLoans = false;
  
  // Error states
  errorMessage = '';
  loanError = '';
  
  // Current user
  currentUser: any;

  trendData: Array<{ label: string; count: number; amount: number }> = [];
  
  // Cleanup
  private destroy$ = new Subject<void>();

  constructor(
    private loanService: LoanService,
    private authService: AuthService,
    private router: Router
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    if (!this.currentUser?.id) {
      this.errorMessage = 'User not authenticated. Please log in again.';
      setTimeout(() => this.router.navigate(['/auth/login']), 2000);
      return;
    }

    this.loadDashboardData();
    this.loadRecentLoans();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load dashboard summary
   */
  loadDashboardData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.loanService.getDashboardSummary()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (summary) => {
          this.dashboardSummary = summary;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading dashboard:', error);
          this.errorMessage = error.error?.message || 'Failed to load dashboard data';
          this.isLoading = false;
        }
      });
  }

  /**
   * Load recent loans
   */
  loadRecentLoans(): void {
    this.isLoadingLoans = true;
    this.loanError = '';

    this.loanService.getUserLoans()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (loans) => {
          this.allLoans = loans;
          this.recentLoans = loans.slice(0, 5);
          this.trendData = this.buildMonthlyTrendData(loans);
          this.isLoadingLoans = false;
        },
        error: (error) => {
          console.error('Error loading loans:', error);
          this.loanError = error.error?.message || 'Failed to load loans';
          this.recentLoans = [];
          this.isLoadingLoans = false;
        }
      });
  }

  /**
   * Navigate to apply loan form
   */
  applyNewLoan(): void {
    this.router.navigate(['/dashboard/apply-loan']);
  }

  /**
   * View loan details
   */
  viewLoanDetails(loanId: number): void {
    this.router.navigate(['/dashboard/loan', loanId]);
  }

  /**
   * Refresh dashboard
   */
  refreshDashboard(): void {
    this.loadDashboardData();
    this.loadRecentLoans();
  }

  /**
   * Get status badge color
   */
  getStatusBadgeClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        return 'badge-success';
      case 'REJECTED':
        return 'badge-danger';
      case 'PENDING':
        return 'badge-warning';
      default:
        return 'badge-secondary';
    }
  }

  /**
   * Format currency
   */
  formatCurrency(amount: number | undefined): string {
    if (!amount) return 'SAR 0';
    return 'SAR ' + amount.toLocaleString('en-SA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  /**
   * Format date
   */
  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-SA');
  }

  /**
   * Logout user
   */
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  get pieChartStyle(): string {
    if (!this.dashboardSummary) {
      return 'conic-gradient(#e2e8f0 0deg 360deg)';
    }

    const total = Math.max(this.dashboardSummary.totalLoansApplied, 1);
    const approved = (this.dashboardSummary.approvedLoansCount / total) * 360;
    const pending = (this.dashboardSummary.pendingLoansCount / total) * 360;
    const rejected = 360 - approved - pending;

    return `conic-gradient(
      #14b8a6 0deg ${approved}deg,
      #f59e0b ${approved}deg ${approved + pending}deg,
      #ef4444 ${approved + pending}deg ${approved + pending + rejected}deg
    )`;
  }

  get maxTrendCount(): number {
    return Math.max(...this.trendData.map(item => item.count), 1);
  }

  get approvalRate(): number {
    if (!this.dashboardSummary?.totalLoansApplied) {
      return 0;
    }
    return Math.round((this.dashboardSummary.approvedLoansCount / this.dashboardSummary.totalLoansApplied) * 100);
  }

  trackBarHeight(count: number): number {
    return Math.max(18, Math.round((count / this.maxTrendCount) * 100));
  }

  private buildMonthlyTrendData(loans: Loan[]): Array<{ label: string; count: number; amount: number }> {
    const now = new Date();
    const result: Array<{ label: string; count: number; amount: number }> = [];

    for (let index = 5; index >= 0; index--) {
      const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
      const label = date.toLocaleString('en-US', { month: 'short' });
      const month = date.getMonth();
      const year = date.getFullYear();

      const items = loans.filter(loan => {
        const loanDate = new Date(loan.createdAt);
        return loanDate.getMonth() === month && loanDate.getFullYear() === year;
      });

      result.push({
        label,
        count: items.length,
        amount: items.reduce((sum, loan) => sum + (loan.amount || 0), 0)
      });
    }

    return result;
  }
}


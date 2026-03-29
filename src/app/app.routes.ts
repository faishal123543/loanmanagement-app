import { Routes } from '@angular/router';
import { AuthGuard } from '@core/guards/auth.guard';
import { AdminGuard } from '@core/guards/admin.guard';

// Auth Components
import { LoginComponent } from '@features/auth/components/login.component';
import { RegisterComponent } from '@features/auth/components/register.component';
import { OtpVerificationComponent } from '@features/auth/components/otp-verification.component';

// Dashboard
import { DashboardComponent } from '@features/dashboard/components/dashboard.component';
import { ApplyLoanComponent } from '@features/dashboard/components/apply-loan/apply-loan.component';

// Loan Components
import { LoanApplicationComponent } from '@features/loan/components/loan-application.component';
import { LoanStatusComponent } from '@features/loan/components/loan-status.component';
import { LoansListComponent } from '@features/loan/components/loans-list.component';

// User Components
import { UserProfileComponent } from '@features/user/components/user-profile.component';

// Admin Components
import { AdminLoansComponent } from '@features/admin/components/admin-loans.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        component: LoginComponent
      },
      {
        path: 'register',
        component: RegisterComponent
      },
      {
        path: 'verify-otp',
        component: OtpVerificationComponent
      }
    ]
  },
  {
    path: 'dashboard',
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        component: DashboardComponent
      },
      {
        path: 'apply-loan',
        component: ApplyLoanComponent
      }
    ]
  },
  {
    path: 'loans',
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        component: LoansListComponent
      },
      {
        path: 'apply',
        component: LoanApplicationComponent
      },
      {
        path: ':id',
        component: LoanStatusComponent
      }
    ]
  },
  {
    path: 'user',
    canActivate: [AuthGuard],
    children: [
      {
        path: 'profile',
        component: UserProfileComponent
      }
    ]
  },
  {
    path: 'admin',
    canActivate: [AuthGuard, AdminGuard],
    children: [
      {
        path: '',
        component: AdminLoansComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];

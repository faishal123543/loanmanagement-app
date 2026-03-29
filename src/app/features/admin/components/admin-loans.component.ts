import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule } from '@angular/material/paginator';
import { FormsModule } from '@angular/forms';
import { LoanService } from '@features/loan/services/loan.service';
import { Loan } from '@shared/models/auth.model';
import { NotificationService } from '@shared/services/notification.service';

@Component({
  selector: 'app-admin-loans',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatPaginatorModule,
    FormsModule
  ],
  template: `
    <div class="admin-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Loan Applications Management</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <!-- Search Bar -->
          <mat-form-field appearance="fill" class="search-field">
            <mat-label>Search by User ID or Amount</mat-label>
            <input
              matInput
              [(ngModel)]="searchQuery"
              (keyup.enter)="onSearch()"
              placeholder="Enter search query"
            />
            <button mat-icon-button matSuffix (click)="onSearch()">
              <mat-icon>search</mat-icon>
            </button>
          </mat-form-field>

          <!-- Loans Table -->
          <table mat-table [dataSource]="loans" *ngIf="loans.length > 0; else noLoans" class="loans-table">
            <!-- User ID Column -->
            <ng-container matColumnDef="userId">
              <th mat-header-cell *matHeaderCellDef>User ID</th>
              <td mat-cell *matCellDef="let element">{{ element.userId | slice:0:8 }}...</td>
            </ng-container>

            <!-- Amount Column -->
            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef>Amount</th>
              <td mat-cell *matCellDef="let element">₹{{ element.amount | number }}</td>
            </ng-container>

            <!-- Tenure Column -->
            <ng-container matColumnDef="tenure">
              <th mat-header-cell *matHeaderCellDef>Tenure (Months)</th>
              <td mat-cell *matCellDef="let element">{{ element.tenure }}</td>
            </ng-container>

            <!-- Income Column -->
            <ng-container matColumnDef="income">
              <th mat-header-cell *matHeaderCellDef>Income</th>
              <td mat-cell *matCellDef="let element">₹{{ element.income | number }}</td>
            </ng-container>

            <!-- Status Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let element">
                <span class="status-badge" [ngClass]="'status-' + element.status.toLowerCase()">
                  {{ element.status }}
                </span>
              </td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let element">
                <button
                  mat-icon-button
                  (click)="onApprove(element)"
                  [disabled]="element.status !== 'PENDING'"
                  class="approve-btn"
                  matTooltip="Approve"
                >
                  <mat-icon>check_circle</mat-icon>
                </button>
                <button
                  mat-icon-button
                  (click)="onReject(element)"
                  [disabled]="element.status !== 'PENDING'"
                  class="reject-btn"
                  matTooltip="Reject"
                >
                  <mat-icon>cancel</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <ng-template #noLoans>
            <p class="no-data">No loan applications found.</p>
          </ng-template>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .admin-container {
      padding: 24px;
    }
    .search-field {
      width: 100%;
      margin-bottom: 24px;
    }
    .loans-table {
      width: 100%;
      margin-top: 16px;
    }
    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }
    .status-pending {
      background: rgba(255, 152, 0, 0.2);
      color: #ff9800;
    }
    .status-approved {
      background: rgba(76, 175, 80, 0.2);
      color: #4caf50;
    }
    .status-rejected {
      background: rgba(244, 67, 54, 0.2);
      color: #f44336;
    }
    .approve-btn {
      color: #4caf50;
    }
    .reject-btn {
      color: #f44336;
    }
    .no-data {
      text-align: center;
      padding: 24px;
      color: #999;
    }
  `]
})
export class AdminLoansComponent implements OnInit {
  loans: Loan[] = [];
  searchQuery = '';
  displayedColumns: string[] = ['userId', 'amount', 'tenure', 'income', 'status', 'actions'];
  isLoading = false;

  constructor(
    private loanService: LoanService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadAllLoans();
  }

  private loadAllLoans(): void {
    this.isLoading = true;
    this.loanService.getAllLoans().subscribe({
      next: (loans) => {
        this.loans = loans;
        this.isLoading = false;
      },
      error: (error) => {
        this.notification.error('Failed to load loans');
        this.isLoading = false;
      }
    });
  }

  onSearch(): void {
    if (!this.searchQuery.trim()) {
      this.loadAllLoans();
      return;
    }

    this.isLoading = true;
    this.loanService.searchLoans(this.searchQuery).subscribe({
      next: (loans) => {
        this.loans = loans;
        this.isLoading = false;
      },
      error: (error) => {
        this.notification.error('Search failed');
        this.isLoading = false;
      }
    });
  }

  onApprove(loan: Loan): void {
    this.loanService.approveLoan(loan.id).subscribe({
      next: () => {
        this.notification.success('Loan approved successfully');
        this.loadAllLoans();
      },
      error: (error) => {
        this.notification.error('Failed to approve loan');
      }
    });
  }

  onReject(loan: Loan): void {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    this.loanService.rejectLoan(loan.id, reason).subscribe({
      next: () => {
        this.notification.success('Loan rejected successfully');
        this.loadAllLoans();
      },
      error: (error) => {
        this.notification.error('Failed to reject loan');
      }
    });
  }
}

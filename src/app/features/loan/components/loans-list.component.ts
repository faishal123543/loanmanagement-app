import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { RouterModule } from '@angular/router';
import { LoanService } from '@features/loan/services/loan.service';
import { Loan } from '@shared/models/auth.model';
import { NotificationService } from '@shared/services/notification.service';

@Component({
  selector: 'app-loans-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCardModule,
    RouterModule
  ],
  template: `
    <div class="loans-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>My Loans</mat-card-title>
          <button mat-raised-button color="primary" routerLink="/loans/apply">
            <mat-icon>add</mat-icon>
            Apply for New Loan
          </button>
        </mat-card-header>

        <mat-card-content>
          <table mat-table [dataSource]="loans" *ngIf="loans.length > 0; else noLoans">
            <!-- Loan ID Column -->
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef>Loan ID</th>
              <td mat-cell *matCellDef="let element">{{ element.id | slice:0:8 }}...</td>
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

            <!-- Status Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let element">
                <span class="status-badge" [ngClass]="'status-' + element.status.toLowerCase()">
                  {{ element.status }}
                </span>
              </td>
            </ng-container>

            <!-- Applied At Column -->
            <ng-container matColumnDef="appliedAt">
              <th mat-header-cell *matHeaderCellDef>Applied On</th>
              <td mat-cell *matCellDef="let element">{{ element.appliedAt | date:'short' }}</td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let element">
                <button mat-icon-button [routerLink]="['/loans', element.id]" matTooltip="View Details">
                  <mat-icon>info</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <ng-template #noLoans>
            <p class="no-data">
              No loans yet.
              <a routerLink="/loans/apply" class="create-link">Click here to apply</a>
            </p>
          </ng-template>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .loans-container {
      padding: 24px;
    }
    mat-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    table {
      width: 100%;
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
    .no-data {
      text-align: center;
      padding: 24px;
      color: #999;
    }
    .create-link {
      color: #667eea;
      text-decoration: none;
      font-weight: 500;
      cursor: pointer;
    }
  `]
})
export class LoansListComponent implements OnInit {
  loans: Loan[] = [];
  displayedColumns: string[] = ['id', 'amount', 'tenure', 'status', 'appliedAt', 'actions'];

  constructor(
    private loanService: LoanService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadLoans();
  }

  private loadLoans(): void {
    this.loanService.getMyLoans().subscribe({
      next: (loans) => {
        this.loans = loans;
      },
      error: (error) => {
        this.notification.error('Failed to load loans');
      }
    });
  }
}

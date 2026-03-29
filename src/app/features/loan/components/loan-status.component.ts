import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { LoanService } from '@features/loan/services/loan.service';
import { Loan } from '@shared/models/auth.model';
import { NotificationService } from '@shared/services/notification.service';

@Component({
  selector: 'app-loan-status',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatButtonModule
  ],
  template: `
    <div class="status-container">
      <mat-card *ngIf="loan; else loading">
        <mat-card-header>
          <mat-card-title>Loan Status</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <!-- Status Overview -->
          <div class="status-overview">
            <h3>Loan Details</h3>
            <mat-list>
              <mat-list-item>
                <strong>Loan ID:</strong>
                <span>{{ loan.id }}</span>
              </mat-list-item>
              <mat-divider></mat-divider>

              <mat-list-item>
                <strong>Amount:</strong>
                <span>₹{{ loan.amount | number }}</span>
              </mat-list-item>
              <mat-divider></mat-divider>

              <mat-list-item>
                <strong>Tenure:</strong>
                <span>{{ loan.tenure }} months</span>
              </mat-list-item>
              <mat-divider></mat-divider>

              <mat-list-item>
                <strong>Income:</strong>
                <span>₹{{ loan.income | number }}</span>
              </mat-list-item>
              <mat-divider></mat-divider>

              <mat-list-item>
                <strong>Employment Type:</strong>
                <span>{{ loan.employmentType }}</span>
              </mat-list-item>
              <mat-divider></mat-divider>

              <mat-list-item>
                <strong>Status:</strong>
                <span class="status-badge" [ngClass]="'status-' + loan.status.toLowerCase()">
                  {{ loan.status }}
                </span>
              </mat-list-item>
            </mat-list>
          </div>

          <!-- Status History -->
          <div class="status-history">
            <h3>Status History</h3>
            <mat-list>
              <mat-list-item>
                <mat-icon matListIcon>check</mat-icon>
                <div matListItemTitle>Application submitted</div>
                <div matListItemLine>{{ loan.appliedAt | date:'short' }}</div>
              </mat-list-item>

              <mat-list-item *ngIf="loan.approvedAt">
                <mat-icon matListIcon>done_all</mat-icon>
                <div matListItemTitle>Loan approved</div>
                <div matListItemLine>{{ loan.approvedAt | date:'short' }}</div>
              </mat-list-item>

              <mat-list-item *ngIf="loan.rejectionReason">
                <mat-icon matListIcon>close</mat-icon>
                <div matListItemTitle>Loan rejected</div>
                <div matListItemLine>Reason: {{ loan.rejectionReason }}</div>
              </mat-list-item>
            </mat-list>
          </div>
        </mat-card-content>
      </mat-card>

      <ng-template #loading>
        <mat-spinner></mat-spinner>
      </ng-template>
    </div>
  `,
  styles: [`
    .status-container {
      padding: 24px;
      max-width: 600px;
      margin: 0 auto;
    }
    .status-overview {
      margin-bottom: 24px;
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
    .rejection-reason {
      color: #f44336;
      font-weight: 500;
      margin-top: 8px;
    }
  `]
})
export class LoanStatusComponent implements OnInit {
  loan: Loan | null = null;

  constructor(
    private route: ActivatedRoute,
    private loanService: LoanService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.loadLoan(params['id']);
      }
    });
  }

  private loadLoan(id: string): void {
    this.loanService.getLoanById(id).subscribe({
      next: (loan) => {
        this.loan = loan;
      },
      error: (error) => {
        this.notification.error('Failed to load loan details');
      }
    });
  }
}

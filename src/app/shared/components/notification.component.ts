import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBarModule, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule, MatSnackBarModule],
  template: `
    <div class="notification" [ngClass]="data.type">
      <span class="notification-icon">
        {{ data.type === 'success' ? '✓' : data.type === 'error' ? '!' : data.type === 'warning' ? '•' : 'i' }}
      </span>
      <span class="notification-message">{{ data.message }}</span>
    </div>
  `,
  styles: [`
    .notification {
      min-width: 280px;
      max-width: 420px;
      padding: 14px 16px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      font-weight: 600;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.18);
      border: 1px solid rgba(255,255,255,0.16);
      backdrop-filter: blur(16px);
    }
    .notification-icon {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: rgba(255,255,255,0.18);
      font-size: 0.95rem;
      flex-shrink: 0;
    }
    .notification-message {
      line-height: 1.35;
    }
    .success {
      background: linear-gradient(135deg, #059669, #10b981);
      color: white;
    }
    .error {
      background: linear-gradient(135deg, #dc2626, #ef4444);
      color: white;
    }
    .warning {
      background: linear-gradient(135deg, #d97706, #f59e0b);
      color: white;
    }
    .info {
      background: linear-gradient(135deg, #1e3a8a, #3347d7);
      color: white;
    }
  `]
})
export class NotificationComponent {
  constructor(@Inject(MAT_SNACK_BAR_DATA) public data: { message: string; type: string }) {}
}

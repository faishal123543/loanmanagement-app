import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificationComponent } from '../components/notification.component';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  success(message: string, duration = 3000): void {
    this.snackBar.openFromComponent(NotificationComponent, {
      data: { message, type: 'success' },
      duration
    });
  }

  error(message: string, duration = 3000): void {
    this.snackBar.openFromComponent(NotificationComponent, {
      data: { message, type: 'error' },
      duration
    });
  }

  warning(message: string, duration = 3000): void {
    this.snackBar.openFromComponent(NotificationComponent, {
      data: { message, type: 'warning' },
      duration
    });
  }

  info(message: string, duration = 3000): void {
    this.snackBar.openFromComponent(NotificationComponent, {
      data: { message, type: 'info' },
      duration
    });
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { User } from '@shared/models/auth.model';
import { AuthService } from '@core/services/auth.service';
import { ChangePasswordRequest, UpdateProfileRequest, UserProfile } from '@shared/models/auth.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly apiUrl = `${environment.apiBaseUrl}/v1/users`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private get userId(): number {
    return Number(this.authService.getCurrentUser()?.id);
  }

  getUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/${this.userId}`);
  }

  updateProfile(request: UpdateProfileRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.apiUrl}/${this.userId}`, request);
  }

  uploadProfilePhoto(file: File): Observable<{ profileImageUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ profileImageUrl: string }>(
      `${this.apiUrl}/${this.userId}/upload-profile-photo`, formData
    );
  }

  changePassword(request: ChangePasswordRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${this.apiUrl}/${this.userId}/change-password`, request
    );
  }
}

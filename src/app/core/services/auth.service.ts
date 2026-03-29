import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { environment } from '@environments/environment';
import {
  AuthResponse,
  LoginRequest,
  OtpApiResponse,
  OtpSendRequest,
  OtpVerifyRequest,
  RegisterRequest,
  User
} from '@shared/models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiBaseUrl}/v1/auth`;

  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(!!this.getToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => {
        if (response.mobileNumber) {
          const user: User = {
            id: response.userId ? String(response.userId) : '',
            mobileNumber: response.mobileNumber,
            name: response.name || '',
            role: 'USER',
            createdAt: new Date()
          };
          this.setCurrentUser(user);
          localStorage.setItem('auth_token', 'session_' + response.mobileNumber);
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap(response => {
        if (response.mobileNumber) {
          const user: User = {
            id: response.userId ? String(response.userId) : '',
            mobileNumber: response.mobileNumber,
            name: response.name || '',
            role: 'USER',
            createdAt: new Date()
          };
          this.setCurrentUser(user);
          localStorage.setItem('auth_token', 'session_' + response.mobileNumber);
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  sendOtp(request: OtpSendRequest): Observable<OtpApiResponse> {
    return this.http.post<OtpApiResponse>(`${this.apiUrl}/otp/send`, request);
  }

  verifyOtp(request: OtpVerifyRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/otp/verify`, request).pipe(
      tap(response => {
        if (response.mobileNumber) {
          const user: User = {
            id: response.userId ? String(response.userId) : '',
            mobileNumber: response.mobileNumber,
            name: response.name || '',
            role: 'USER',
            createdAt: new Date()
          };
          this.setCurrentUser(user);
          localStorage.setItem('auth_token', 'session_' + response.mobileNumber);
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  resendOtp(request: OtpSendRequest): Observable<OtpApiResponse> {
    return this.http.post<OtpApiResponse>(`${this.apiUrl}/otp/resend`, request);
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  setCurrentUser(user: User): void {
    localStorage.setItem('current_user', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.getValue();
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private getUserFromStorage(): User | null {
    const user = localStorage.getItem('current_user');
    return user ? JSON.parse(user) : null;
  }
}

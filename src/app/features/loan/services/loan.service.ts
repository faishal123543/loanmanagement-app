import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { Loan, LoanApplication, DashboardSummary } from '@shared/models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class LoanService {
  private readonly apiUrl = `${environment.apiBaseUrl}/loans`;

  constructor(private http: HttpClient) {}

  applyLoan(application: LoanApplication): Observable<Loan> {
    return this.http.post<Loan>(`${this.apiUrl}/apply`, application);
  }

  getMyLoans(): Observable<Loan[]> {
    return this.http.get<Loan[]>(this.apiUrl);
  }

  getLoanById(id: string): Observable<Loan> {
    return this.http.get<Loan>(`${this.apiUrl}/${id}`);
  }

  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.apiUrl}/dashboard/summary`);
  }

  // Admin endpoints
  getAllLoans(): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.apiUrl}/admin/all`);
  }

  approveLoan(id: string): Observable<Loan> {
    return this.http.put<Loan>(`${this.apiUrl}/admin/${id}/approve`, {});
  }

  rejectLoan(id: string, reason: string): Observable<Loan> {
    return this.http.put<Loan>(`${this.apiUrl}/admin/${id}/reject`, { reason });
  }

  searchLoans(query: string): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.apiUrl}/admin/search`, {
      params: { q: query }
    });
  }
}

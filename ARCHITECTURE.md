# Architecture Overview

## 🏗️ Architecture Pattern: Feature-Based Modular Architecture

This application uses a **feature-based modular architecture** with standalone components, making it scalable and maintainable.

### Layer Structure

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (Components, Templates, Routing)       │
├─────────────────────────────────────────┤
│         Service Layer                   │
│  (Business Logic, API Calls)            │
├─────────────────────────────────────────┤
│    Cross-Cutting Concerns               │
│  (Guards, Interceptors, Errors)         │
├─────────────────────────────────────────┤
│       HTTP Client / RxJS                │
│  (Observable-based async)               │
└─────────────────────────────────────────┘
```

## 📦 Core Architecture Components

### 1. **Core Module** (`src/app/core/`)
Singleton services and utilities:

**Guards** - Route protection:
- `AuthGuard` - Requires authentication
- `AdminGuard` - Requires admin role

**Interceptors** - Global HTTP behavior:
- `AuthInterceptor` - Adds JWT token to requests
- `ErrorInterceptor` - Handles HTTP errors globally

**Services** - Business logic:
- `AuthService` - Authentication state & API calls

### 2. **Shared Module** (`src/app/shared/`)
Reusable components & utilities:

**Components**:
- `NavbarComponent` - Global navigation
- `LoaderComponent` - Loading spinner
- `NotificationComponent` - Toast alerts

**Services**:
- `NotificationService` - Toast notifications

**Models**:
- `auth.model.ts` - TypeScript interfaces

### 3. **Features Module** (`src/app/features/`)
Feature-specific components & services:

```
features/
├── auth/                    # Authentication feature
│   ├── components/
│   │   ├── login.component.ts
│   │   └── register.component.ts
│   └── services/
│       └── auth.service.ts
│
├── dashboard/              # Dashboard feature
│   └── components/
│       └── dashboard.component.ts
│
├── loan/                    # Loan management feature
│   ├── components/
│   │   ├── loan-application.component.ts
│   │   ├── loan-status.component.ts
│   │   └── loans-list.component.ts
│   └── services/
│       └── loan.service.ts
│
├── user/                    # User profile feature
│   ├── components/
│   │   └── user-profile.component.ts
│   └── services/
│       └── user.service.ts
│
└── admin/                   # Admin feature
    ├── components/
    │   └── admin-loans.component.ts
    └── services/
```

### 4. **Routing** (`src/app/app.routes.ts`)
- Lazy-loading ready structure
- Route guards applied
- Default redirects configured

```typescript
routes: [
  { path: 'auth/login', component: LoginComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'admin', 
    component: AdminLoansComponent,
    canActivate: [AuthGuard, AdminGuard]
  }
]
```

## 🔄 Data Flow

```
┌──────────────────────────────────┐
│         Component                 │
│  (login.component.ts)            │
└────────────┬─────────────────────┘
             │ calls
             ▼
┌──────────────────────────────────┐
│      AuthService                 │
│  (http.post())                   │
└────────────┬─────────────────────┘
             │ intercepted by
             ▼
┌──────────────────────────────────┐
│   AuthInterceptor                │
│ (adds JWT token)                 │
└────────────┬─────────────────────┘
             │ sends
             ▼
┌──────────────────────────────────┐
│    Spring Boot Backend           │
│  (/api/auth/login)               │
└────────────┬─────────────────────┘
             │ response
             ▼
┌──────────────────────────────────┐
│   ErrorInterceptor               │
│ (handles errors)                 │
└────────────┬─────────────────────┘
             │ returns Observable
             ▼
┌──────────────────────────────────┐
│    Component.subscribe()         │
│  (handles success/error)         │
└──────────────────────────────────┘
```

## 🔐 Authentication & State Management

### Token Storage
```typescript
// Login success
localStorage.setItem('auth_token', response.token);
localStorage.setItem('current_user', JSON.stringify(user));

// Logout
localStorage.removeItem('auth_token');
localStorage.removeItem('current_user');
```

### State Observables
```typescript
// BehaviorSubject for reactive state
private currentUserSubject = new BehaviorSubject<User | null>(null);
public currentUser$ = this.currentUserSubject.asObservable();

// Subscribe in template
(currentUser$ | async) as user
```

## 🎯 Dependency Injection Pattern

All services provided at root level:
```typescript
@Injectable({
  providedIn: 'root'  // Available app-wide
})
export class AuthService { }
```

Injected into components:
```typescript
constructor(
  private authService: AuthService,
  private router: Router,
  private notification: NotificationService
) { }
```

## 🔗 API Integration Pattern

**Service Pattern:**
```typescript
// Service makes API call
applyLoan(application: LoanApplication): Observable<Loan> {
  return this.http.post<Loan>(`${this.apiUrl}/apply`, application);
}

// Component subscribes
this.loanService.applyLoan(formData).subscribe({
  next: (loan) => this.handleSuccess(loan),
  error: (error) => this.handleError(error)
});
```

## 🛡️ Error Handling Strategy

**Global Error Interceptor:**
```typescript
intercept(request, next): Observable {
  return next.handle(request).pipe(
    catchError(error => {
      if (error.status === 401) {
        // Unauthorized - logout
        this.authService.logout();
        this.router.navigate(['/auth/login']);
      }
      return throwError(() => error);
    })
  );
}
```

**Component-level Error Handling:**
```typescript
this.service.apiCall().subscribe({
  next: (data) => { success() },
  error: (error) => {
    this.notification.error(error.message);
  }
});
```

## 📊 State Management (RxJS Patterns)

### BehaviorSubject for Current State
```typescript
// Store current value
private userSubject = new BehaviorSubject<User | null>(null);
public user$ = this.userSubject.asObservable();

// Update state
this.userSubject.next(newUser);

// Get current value synchronously
const user = this.userSubject.getValue();
```

### Observable for List Data
```typescript
// No intermediate state storage
getLoans(): Observable<Loan[]> {
  return this.http.get<Loan[]>('/api/loans');
}

// Component handles subscription
loans$ = this.loanService.getLoans();

// Template uses async pipe
<tr *ngFor="let loan of loans$ | async">
```

## 🎨 Component Hierarchy

```
AppComponent (Root)
├── NavbarComponent
└── RouterOutlet
    ├── LoginComponent
    ├── RegisterComponent
    ├── DashboardComponent
    ├── LoanApplicationComponent
    ├── LoanStatusComponent
    ├── LoansListComponent
    ├── UserProfileComponent
    └── AdminLoansComponent
```

## 🚀 Performance Optimizations

1. **OnPush Change Detection** (Ready to implement)
   ```typescript
   @Component({
     changeDetection: ChangeDetectionStrategy.OnPush
   })
   ```

2. **Async Pipe** - Unsubscribe automatically
   ```html
   {{ data$ | async }}
   ```

3. **Lazy Loading** - Routes ready structure
4. **Tree Shaking** - Standalone components, no unused modules

## 📱 Responsive Design

- **Mobile First** approach
- **Breakpoints**:
  - Mobile: < 600px
  - Tablet: 600px - 960px
  - Desktop: > 960px
- **Angular Material Grid**: Automatic responsive layout
- **Flexbox**: For component layouts

## 🔄 Deployment Architecture

```
Development
└── localhost:4200 (Angular Dev Server)
    └── localhost:8080 (Spring Boot API)

Production
└── Web Server (Nginx/Apache)
    └── dist/ folder
    └── https://yourdomain.com/api (Backend API)
```

## 📋 Feature Checklist

- [x] Standalone Components
- [x] Reactive Forms
- [x] RxJS Observables
- [x] JWT Authentication
- [x] Role-Based Access
- [x] Error Handling
- [x] Loading States
- [x] Responsive Design
- [x] Material UI
- [ ] Lazy Loading (Ready to implement)
- [ ] State Management (NgRx - Optional)
- [ ] Unit Tests (Ready to implement)
- [ ] E2E Tests (Ready to implement)

---

This architecture is **scalable, maintainable, and production-ready**.

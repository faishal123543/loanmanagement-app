# 🎯 Quick Reference Guide

## 🚀 One-Command Start

```bash
cd loanManagementApp-frontend && npm install && npm start
```

---

## 📁 File Locations Quick Lookup

| What You Need | Location |
|---------------|----------|
| Change API URL | `src/environments/environment.ts` |
| Add new route | `src/app/app.routes.ts` |
| Global styles | `src/styles.scss` |
| Login form | `src/app/features/auth/components/login.component.ts` |
| Dashboard data | `src/app/features/dashboard/components/dashboard.component.ts` |
| Loan service | `src/app/features/loan/services/loan.service.ts` |
| Auth guard | `src/app/core/guards/auth.guard.ts` |
| JWT interceptor | `src/app/core/interceptors/auth.interceptor.ts` |
| Models/Interfaces | `src/app/shared/models/auth.model.ts` |
| Navbar | `src/app/shared/components/navbar.component.ts` |

---

## ⚙️ Configuration Changes

### Change Backend URL
**File**: `src/environments/environment.ts`
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api'  // ← Change this
};
```

### Change Material Theme
**File**: `angular.json` (line in styles)
```json
"styles": [
  "src/styles.scss",
  "node_modules/@angular/material/prebuilt-themes/indigo-pink.css"
  // Options: indigo-pink, purple-green, pink-bluegrey, deeppurple-amber
]
```

### Change Port
```bash
ng serve --port 4300
```

---

## 👥 User Roles & Permissions

### Regular User
- ✅ Login/Register
- ✅ View Dashboard
- ✅ Apply for loans
- ✅ View own loans
- ✅ Track status
- ✅ Edit profile

### Admin User (role: 'ADMIN')
- ✅ All user features
- ✅ Access /admin route
- ✅ View all loans
- ✅ Approve loans
- ✅ Reject loans
- ✅ Search loans

### Login Test Credentials
```
Mobile: 9876543210
Password: password123
```

---

## 🔧 Common Tasks

### How to Add a New Page?

1. **Create component**:
```bash
ng generate component features/newfeature/components/new-page
```

2. **Add to routes** (`app.routes.ts`):
```typescript
{
  path: 'newfeature',
  component: NewPageComponent,
  canActivate: [AuthGuard]
}
```

3. **Create service** if needed:
```bash
ng generate service features/newfeature/services/new
```

### How to Add API Call?

1. **Add to service**:
```typescript
fetchData(): Observable<Data> {
  return this.http.get<Data>(`${this.apiUrl}/endpoint`);
}
```

2. **Use in component**:
```typescript
this.service.fetchData().subscribe({
  next: (data) => this.data = data,
  error: (error) => this.notification.error(error)
});
```

### How to Add Form Validation?

```typescript
this.form = this.fb.group({
  email: ['', [
    Validators.required,
    Validators.email
  ]],
  password: ['', [
    Validators.required,
    Validators.minLength(6)
  ]]
});
```

### How to Show Toast Notification?

```typescript
// Success
this.notification.success('Operation successful!');

// Error
this.notification.error('Something went wrong');

// Warning
this.notification.warning('Warning message');

// Info
this.notification.info('Information');
```

---

## 📊 Component List & Routes

| Component | Route | Purpose | Guards |
|-----------|-------|---------|--------|
| LoginComponent | /auth/login | User login | None |
| RegisterComponent | /auth/register | User registration | None |
| DashboardComponent | /dashboard | Overview & stats | AuthGuard |
| LoansListComponent | /loans | List user loans | AuthGuard |
| LoanApplicationComponent | /loans/apply | Apply for loan | AuthGuard |
| LoanStatusComponent | /loans/:id | View loan details | AuthGuard |
| UserProfileComponent | /user/profile | Edit profile | AuthGuard |
| AdminLoansComponent | /admin | Manage loans | AuthGuard + AdminGuard |

---

## 🔄 Data Flow Patterns

### Pattern 1: Simple GET
```typescript
// Service
getUsers(): Observable<[]> {
  return this.http.get('/api/users');
}

// Component
ngOnInit() {
  this.service.getUsers().subscribe(data => {
    this.users = data;
  });
}

// Template
<tr *ngFor="let user of users">
```

### Pattern 2: Form POST
```typescript
// Service
create(data): Observable<Response> {
  return this.http.post('/api/create', data);
}

// Component
onSubmit() {
  this.service.create(this.form.value).subscribe({
    next: (response) => {
      this.notification.success('Created!');
      this.router.navigate(['/list']);
    },
    error: (error) => {
      this.notification.error(error.message);
    }
  });
}
```

### Pattern 3: List with Search
```typescript
// Service
search(query: string): Observable<[]> {
  return this.http.get('/api/search', {
    params: { q: query }
  });
}

// Component
onSearch() {
  this.service.search(this.query).subscribe(results => {
    this.items = results;
  });
}
```

---

## 🐛 Debugging Tips

### View Stored Token
```javascript
// In browser console
console.log(localStorage.getItem('auth_token'));
console.log(localStorage.getItem('current_user'));
```

### Check API Calls
1. Open DevTools (F12)
2. Go to Network tab
3. Make API call
4. Click request
5. View Request/Response

### View Component State
```typescript
// In component
console.log(this.form.value);
console.log(this.currentUser);
```

### Clear All Data
```javascript
localStorage.clear()
sessionStorage.clear()
location.reload()
```

---

## 🎨 Material Components Used

| Component | Usage | Import |
|-----------|-------|--------|
| mat-card | Card container | MatCardModule |
| mat-form-field | Form fields | MatFormFieldModule |
| mat-input | Input field | MatInputModule |
| mat-button | Buttons | MatButtonModule |
| mat-icon | Icons | MatIconModule |
| mat-table | Tables | MatTableModule |
| mat-toolbar | Header/Nav | MatToolbarModule |
| mat-spinner | Loading | MatProgressSpinnerModule |
| mat-menu | Dropdown | MatMenuModule |
| mat-tabs | Tab groups | MatTabsModule |
| mat-select | Dropdown select | MatSelectModule |
| mat-timeline | Timeline | MatTimelineModule |

---

## 🔐 Security Checklist

- [x] JWT token in localStorage
- [x] Token added to all requests
- [x] Auto-logout on 401
- [x] Route guards for protected pages
- [x] Admin guard for admin pages
- [x] Password validation
- [x] Form validation
- [x] CORS configured
- [x] Error handling
- [ ] HTTPS enforced (production)
- [ ] CSRF tokens (if needed)
- [ ] Rate limiting (backend)

---

## 📱 Responsive Breakpoints

```scss
// Mobile
@media (max-width: 600px) {
  // Mobile styles
}

// Tablet
@media (min-width: 601px) and (max-width: 960px) {
  // Tablet styles
}

// Desktop
@media (min-width: 961px) {
  // Desktop styles
}
```

---

## 🔌 HTTP Methods

| Method | Purpose | Status | Usage |
|--------|---------|--------|-------|
| GET | Fetch data | 200 | Get loans, profile |
| POST | Create data | 201 | Login, register, apply |
| PUT | Update data | 200 | Update profile, approve |
| DELETE | Remove data | 204 | Delete account |

---

## 📦 Build Commands

```bash
# Development mode with auto-reload
npm start

# Production build (optimized)
npm run build:prod

# Run tests
npm test

# Angular CLI commands
ng serve              # Start dev server
ng build              # Build for production
ng generate component # Generate component
ng lint              # Run linting
```

---

## 🆘 Common Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| **404 Backend** | API URL wrong | Check `apiBaseUrl` in environment.ts |
| **CORS Error** | Backend CORS disabled | Add @CrossOrigin to backend |
| **401 Unauthorized** | Token expired | Login again |
| **Material icons not showing** | Theme not loaded | Clear cache, hard reload |
| **Page blank after login** | Routes not configured | Check app.routes.ts |
| **Form not validating** | Validators not applied | Check FormGroup validators |
| **Observable not rendering** | Async pipe not used | Use `\| async` in template |

---

## 💡 Tips & Tricks

### Tip 1: Use Async Pipe
```html
<!-- Subscribe automatically -->
{{ data$ | async }}

<!-- No manual unsubscribe needed -->
```

### Tip 2: Use RxJS Operators
```typescript
this.loans$ = this.loanService.getLoans().pipe(
  map(loans => loans.filter(l => l.status === 'PENDING')),
  catchError(error => {
    this.notification.error(error);
    return of([]);
  })
);
```

### Tip 3: Use Reactive Forms
```typescript
// More control than template-driven
this.form = this.fb.group({
  name: ['', Validators.required]
});
```

### Tip 4: Environment-based API
```typescript
import { environment } from '@environments/environment';

const apiUrl = `${environment.apiBaseUrl}/loans`;
```

---

## 🚀 Performance Tips

1. Use OnPush change detection
2. Use async pipe for subscriptions
3. Use trackBy in *ngFor
4. Lazy load routes
5. Code splitting with feature modules
6. Image optimization
7. Minification in production build

---

## 📚 Useful Links

- [Angular Docs](https://angular.io/docs)
- [Material Design](https://material.angular.io/)
- [RxJS Guide](https://rxjs.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Spring Boot Guide](https://spring.io/guides/gs/spring-boot/)

---

## 📞 Need Help?

1. Check SETUP_GUIDE.md for installation issues
2. Check ARCHITECTURE.md for design questions
3. Check browser console for JavaScript errors (F12)
4. Check Network tab for API issues
5. Verify backend is running and accessible
6. Clear cache and hard reload (Ctrl+Shift+R)

---

**Happy coding! 🎉**

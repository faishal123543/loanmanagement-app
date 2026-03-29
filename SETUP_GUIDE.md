# Angular Frontend - Setup & Installation Guide

## 📋 Prerequisites

Before starting, ensure you have:
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **Angular CLI**: v18.x (optional, but recommended)
- **Git**: For version control
- **Backend**: Spring Boot app running on `http://localhost:8080`

## 🚀 Quick Start

### Step 1: Install Global Dependencies
```bash
npm install -g @angular/cli
```

### Step 2: Navigate to Frontend Directory
```bash
cd loanManagementApp-frontend
```

### Step 3: Install Project Dependencies
```bash
npm install
```

### Step 4: Configure Backend API URL
Edit `src/environments/environment.ts`:

**Development Environment:**
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api'  // Backend API URL
};
```

**Production Environment:**
Edit `src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiBaseUrl: 'https://your-api-domain.com/api'
};
```

### Step 5: Start Development Server
```bash
npm start
```

The app will automatically open at **http://localhost:4200**

## 📁 Project Structure Explanation

```
loanManagementApp-frontend/
│
├── src/
│   ├── app/
│   │   ├── core/                    # Core services, guards, interceptors
│   │   │   ├── services/
│   │   │   │   └── auth.service.ts          # Authentication logic
│   │   │   ├── guards/
│   │   │   │   ├── auth.guard.ts            # Protects authenticated routes
│   │   │   │   └── admin.guard.ts           # Protects admin routes
│   │   │   └── interceptors/
│   │   │       ├── auth.interceptor.ts      # Adds JWT to requests
│   │   │       └── error.interceptor.ts     # Handles HTTP errors
│   │   │
│   │   ├── shared/                  # Shared components, models, services
│   │   │   ├── components/
│   │   │   │   ├── navbar.component.ts      # Navigation bar
│   │   │   │   ├── loader.component.ts      # Loading spinner
│   │   │   │   └── notification.component.ts # Toast notifications
│   │   │   ├── services/
│   │   │   │   └── notification.service.ts  # Notification management
│   │   │   └── models/
│   │   │       └── auth.model.ts            # TypeScript interfaces
│   │   │
│   │   ├── features/                # Feature modules (lazy-loadable)
│   │   │   ├── auth/                        # Authentication feature
│   │   │   │   ├── components/
│   │   │   │   │   ├── login.component.ts
│   │   │   │   │   └── register.component.ts
│   │   │   │   └── services/
│   │   │   │
│   │   │   ├── dashboard/                   # Dashboard feature
│   │   │   │   └── components/
│   │   │   │       └── dashboard.component.ts
│   │   │   │
│   │   │   ├── loan/                        # Loan management
│   │   │   │   ├── components/
│   │   │   │   │   ├── loan-application.component.ts
│   │   │   │   │   ├── loan-status.component.ts
│   │   │   │   │   └── loans-list.component.ts
│   │   │   │   └── services/
│   │   │   │       └── loan.service.ts
│   │   │   │
│   │   │   ├── user/                        # User profile
│   │   │   │   ├── components/
│   │   │   │   │   └── user-profile.component.ts
│   │   │   │   └── services/
│   │   │   │       └── user.service.ts
│   │   │   │
│   │   │   └── admin/                       # Admin panel
│   │   │       ├── components/
│   │   │       │   └── admin-loans.component.ts
│   │   │       └── services/
│   │   │
│   │   ├── app.component.ts         # Root component
│   │   ├── app.config.ts            # App configuration & providers
│   │   └── app.routes.ts            # Route definitions
│   │
│   ├── environments/                # Environment configs
│   │   ├── environment.ts           # Development
│   │   └── environment.prod.ts      # Production
│   │
│   ├── index.html                   # Main HTML file
│   ├── main.ts                      # Application bootstrap
│   └── styles.scss                  # Global styles
│
├── angular.json                     # Angular CLI config
├── tsconfig.json                    # TypeScript config
├── tsconfig.app.json               # App-specific TS config
├── package.json                     # Dependencies
├── README.md                        # Project documentation
└── .gitignore                       # Git ignore rules
```

## 🔑 Key Concepts

### 1. Standalone Components
All components use Angular's standalone API (`standalone: true`). No NgModules needed.

### 2. Reactive Forms
Form validation using `FormBuilder` from `@angular/forms`:
```typescript
this.form = this.fb.group({
  email: ['', [Validators.required, Validators.email]],
  password: ['', Validators.required]
});
```

### 3. RxJS & Observables
Services return Observables for async data:
```typescript
this.authService.login(credentials).subscribe({
  next: (response) => { },
  error: (error) => { },
  complete: () => { }
});
```

### 4. Guards & Interceptors
- **Guards**: Prevent unauthorized navigation
- **Interceptors**: Automatically add JWT tokens and handle errors

### 5. TypeScript Models
Interfaces for type safety:
```typescript
export interface User {
  id: string;
  mobileNumber: string;
  name: string;
  role: 'USER' | 'ADMIN';
}
```

## 🔐 Authentication Flow

1. **Login/Register** → User submits credentials
2. **Backend Response** → Returns JWT token
3. **Token Storage** → Saved in localStorage
4. **Request Interceptor** → Adds token to all HTTP requests
5. **Protected Routes** → AuthGuard checks if token exists
6. **Error Handling** → 401 response → Auto logout & redirect to login

## 📡 API Integration

The frontend communicates with Spring Boot backend:

### Example: Login Flow
```typescript
// 1. Component calls service
this.authService.login(credentials).subscribe({
  next: (response) => this.router.navigate(['/dashboard'])
});

// 2. Service makes HTTP request
return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
  tap(response => {
    localStorage.setItem('auth_token', response.token);
  })
);

// 3. Interceptor adds JWT token
request = request.clone({
  setHeaders: {
    Authorization: `Bearer ${token}`
  }
});
```

## 🎨 Material Design Theme

Using Angular Material with built-in Indigo-Pink theme:
- Pre-built components (Buttons, Cards, Tables, Forms)
- Consistent styling across the app
- Dark/Light mode ready
- Responsive design

## ⚙️ Build & Deployment

### Development Build
```bash
npm start
```

### Production Build
```bash
npm run build:prod
```

Output: `dist/loan-management-frontend/`

### Deploy to Server
```bash
# Copy dist folder to your web server (nginx, Apache, etc.)
# Configure backend API URL in environment.prod.ts before building
```

## 🧪 Testing (Optional Setup)

```bash
# Run unit tests
npm test

# Run with coverage
ng test --code-coverage
```

## 🛠️ Troubleshooting

### Issue: CORS Error
**Solution**: Add CORS config to Spring Boot:
```java
@CrossOrigin(origins = "http://localhost:4200")
@RestController
public class AuthController { }
```

### Issue: 404 Backend Endpoints
**Solution**: Check `apiBaseUrl` in environment.ts

### Issue: Token Always Null
**Solution**: localStorage might be cleared. Login again.

### Issue: Material Icons Not Showing
**Solution**: Already included in index.html. Clear cache and reload.

## 📚 Useful Commands

```bash
# Start dev server with auto-reload
npm start

# Build for production
npm run build:prod

# Run tests
npm test

# Run linting
npm run lint

# Watch mode (rebuild on changes)
npm run watch

# Update Angular & dependencies
ng update @angular/cli @angular/core
```

## 🔗 Important Paths

- **Components**: `src/app/features/[feature]/components/`
- **Services**: `src/app/features/[feature]/services/`
- **Models**: `src/app/shared/models/`
- **Styles**: `src/styles.scss` or individual component `.scss`
- **Routes**: `src/app/app.routes.ts`
- **Config**: `src/app/app.config.ts`

## ✅ Quality Checklist

- [ ] Node.js v18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] Backend running on port 8080
- [ ] `apiBaseUrl` configured correctly
- [ ] `npm start` works without errors
- [ ] Login page loads at localhost:4200
- [ ] Can successfully login
- [ ] Dashboard appears after login

## 📞 Support

If you encounter issues:
1. Check browser console for errors (F12)
2. Check network tab to see API responses
3. Verify backend is running
4. Clear localStorage: `localStorage.clear()`
5. Check tsconfig.json paths are configured

---

**Ready to start? Run `npm install && npm start`** 🎉

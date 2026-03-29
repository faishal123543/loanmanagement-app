# Loan Management System - Frontend

A modern Angular 18+ standalone component-based application for managing loan applications with admin panel functionality.

## Features

✅ **Authentication**
- Login & Register with mobile number validation
- JWT-based authentication
- Route guards for protected pages
- Session persistence

✅ **Dashboard**
- Loan statistics overview
- Recent applications timeline
- Quick access to key features

✅ **Loan Management**
- Apply for loans with validation
- Track loan status in real-time
- View complete loan details
- Historical loan records

✅ **User Profile**
- View and edit profile information
- Change password functionality
- Account management

✅ **Admin Panel**
- Review all loan applications
- Approve/Reject loans
- Search and filter applications
- Role-based access control

## Tech Stack

- **Framework**: Angular 18+ (Standalone Components)
- **Styling**: Angular Material + SCSS
- **State Management**: RxJS Observables
- **HTTP Client**: Angular HttpClient with Interceptors
- **Forms**: Reactive Forms with Validation
- **Routing**: Angular Router with Guards
- **UI Components**: Angular Material Design

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── services/
│   │   │   └── auth.service.ts
│   │   ├── guards/
│   │   │   ├── auth.guard.ts
│   │   │   └── admin.guard.ts
│   │   └── interceptors/
│   │       ├── auth.interceptor.ts
│   │       └── error.interceptor.ts
│   ├── shared/
│   │   ├── components/
│   │   │   ├── navbar.component.ts
│   │   │   ├── loader.component.ts
│   │   │   └── notification.component.ts
│   │   ├── services/
│   │   │   └── notification.service.ts
│   │   └── models/
│   │       └── auth.model.ts
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   ├── login.component.ts
│   │   │   │   └── register.component.ts
│   │   │   └── services/
│   │   ├── dashboard/
│   │   │   └── components/
│   │   │       └── dashboard.component.ts
│   │   ├── loan/
│   │   │   ├── components/
│   │   │   │   ├── loan-application.component.ts
│   │   │   │   ├── loan-status.component.ts
│   │   │   │   └── loans-list.component.ts
│   │   │   └── services/
│   │   │       └── loan.service.ts
│   │   ├── user/
│   │   │   ├── components/
│   │   │   │   └── user-profile.component.ts
│   │   │   └── services/
│   │   │       └── user.service.ts
│   │   └── admin/
│   │       ├── components/
│   │       │   └── admin-loans.component.ts
│   │       └── services/
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
├── assets/
├── styles.scss
├── index.html
└── main.ts
```

## Installation

### Prerequisites
- Node.js 18.x or higher
- npm 9.x or higher

### Setup Steps

1. **Navigate to the project folder**
```bash
cd loanManagementApp-frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure API Base URL**
Edit `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api'  // Change if your backend is on different port
};
```

4. **Start the development server**
```bash
npm start
```

The application will open in your browser at `http://localhost:4200`

## API Endpoints Integration

The frontend communicates with the Spring Boot backend:

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Loans
- `GET /api/loans` - Get user's loans
- `POST /api/loans/apply` - Apply for new loan
- `GET /api/loans/{id}` - Get loan details
- `GET /api/loans/dashboard/summary` - Get dashboard statistics

### User
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/change-password` - Change password

### Admin (Role-based)
- `GET /api/loans/admin/all` - Get all loans
- `GET /api/loans/admin/search` - Search loans
- `PUT /api/loans/admin/{id}/approve` - Approve loan
- `PUT /api/loans/admin/{id}/reject` - Reject loan

## Key Features Implementation

### 1. Authentication Flow
- Credentials stored in localStorage
- JWT token sent with every request via AuthInterceptor
- Automatic logout on 401 Unauthorized
- Protected routes with AuthGuard

### 2. State Management
- Services use RxJS Observables
- Reactive Forms for user input
- BehaviorSubjects for shared state
- Async pipe for component subscriptions

### 3. Error Handling
- Global error interceptor
- User-friendly notifications
- Form validation with error messages
- Proper HTTP error handling

### 4. Security
- JWT token-based authentication
- Role-based access control
- Admin guard protects admin routes
- Input validation on all forms

## Deployment

### Build for Production
```bash
npm run build:prod
```

Output will be in `dist/loan-management-frontend/`

### Environment Configuration
Update `src/environments/environment.prod.ts` with production API URL:
```typescript
export const environment = {
  production: true,
  apiBaseUrl: 'https://api.yourdomain.com/api'
};
```

## User Roles

### Regular User
- Login/Register
- View Dashboard
- Apply for Loans
- Track Loan Status
- Manage Profile

### Admin User
- All regular user features
- Access Admin Panel
- Review Loan Applications
- Approve/Reject Loans
- Search Loans & Users

## Component Details

### Navbar
- Responsive navigation
- User menu with logout
- Role-based menu items
- Quick access to main features

### Dashboard
- Summary cards (Total, Approved, Pending, Rejected)
- Recent applications table
- Quick stats overview
- Navigation shortcuts

### Loan Application
- Reactive form with validation
- Real-time field validation
- Success/error notifications
- Redirect to status page on success

### Loan Status
- Complete loan details
- Timeline view
- Status badges with colors
- Change history

### User Profile
- Profile editing
- Password change
- Form validation
- Confirmation dialogs

### Admin Panel
- Table of all loans
- Search functionality
- Approve/Reject actions
- Status filtering

## Troubleshooting

### CORS Issues
If you see CORS errors, ensure backend has CORS enabled:
```java
@CrossOrigin(origins = "http://localhost:4200")
```

### 404 on Login
- Check if Backend API is running on correct port
- Verify `apiBaseUrl` in environment.ts
- Check network tab in browser DevTools

### Token Expired
- Clear localStorage
- Remove auth_token and current_user
- Login again

## Performance Optimization

- Lazy loading for feature modules ready to implement
- OnPush change detection
- Unsubscribe pattern with async pipe
- Tree-shakable providers
- Production build optimization

## Future Enhancements

- [ ] File upload for loan documents
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Dashboard analytics charts
- [ ] Export reports to PDF
- [ ] Two-factor authentication
- [ ] Audit logs
- [ ] Advanced search filters
- [ ] Pagination for large datasets
- [ ] Dark mode support

## Support & Contact

For issues or questions, contact the development team.

## License

This project is licensed under the MIT License.

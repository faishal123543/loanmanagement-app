export interface LoginRequest {
  mobileNumber: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  mobileNumber: string;
  password: string;
  nationalId: string;
}

export interface AuthResponse {
  message: string;
  mobileNumber: string;
  token?: string;
  userId?: number;
  name?: string;
  nationalId?: string;
  status?: string;
}

export interface OtpSendRequest {
  mobileNumber?: string;
  email?: string;
}

export interface OtpVerifyRequest {
  mobileNumber?: string;
  email?: string;
  otp: string;
}

export interface OtpApiResponse {
  message: string;
}

export interface User {
  id: string;
  mobileNumber: string;
  name: string;
  email?: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
}

export interface Loan {
  id: string;
  userId: string;
  amount: number;
  tenure: number;
  income: number;
  employmentType: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  appliedAt: Date;
  approvedAt?: Date;
  rejectionReason?: string;
}

export interface LoanApplication {
  amount: number;
  tenure: number;
  income: number;
  employmentType: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export interface DashboardSummary {
  totalLoans: number;
  approvedLoans: number;
  pendingLoans: number;
  rejectedLoans: number;
  totalAmount: number;
}

export interface UserProfile {
  id: number;
  name: string;
  mobileNumber: string;
  email?: string;
  nationalId: string;
  dateOfBirth?: string;
  address?: string;
  employmentStatus?: string;
  monthlyIncome?: number;
  profileImageUrl?: string;
  status: string;
}

export interface UpdateProfileRequest {
  name: string;
  email?: string;
  dateOfBirth?: string;
  address?: string;
  employmentStatus?: string;
  monthlyIncome?: number | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

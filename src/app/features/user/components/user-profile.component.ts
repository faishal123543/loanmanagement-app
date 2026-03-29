import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '@core/services/auth.service';
import { UserService } from '@features/user/services/user.service';
import { NotificationService } from '@shared/services/notification.service';
import { UserProfile } from '@shared/models/auth.model';

function passwordStrengthValidator(control: AbstractControl) {
  const v = control.value as string;
  if (!v) return null;
  if (!/[A-Z]/.test(v)) return { noUppercase: true };
  if (!/[0-9]/.test(v)) return { noNumber: true };
  return null;
}

function passwordMatchValidator(group: AbstractControl) {
  const np = group.get('newPassword')?.value;
  const cp = group.get('confirmPassword')?.value;
  return np && cp && np !== cp ? { mismatch: true } : null;
}

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule, TitleCasePipe, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatProgressSpinnerModule,
    MatTabsModule, MatSelectModule, MatIconModule, MatDividerModule
  ],
  template: `
    <div class="profile-container">

      <!-- Page Header -->
      <div class="page-header">
        <div class="header-top">
          <div class="header-title">
            <h1>My Profile</h1>
            <p>Manage your personal information and account settings</p>
          </div>
          <!-- Small Profile Photo -->
          <div class="small-profile-badge">
            <img *ngIf="photoPreviewUrl" [src]="photoPreviewUrl"
                 class="small-profile-img" [alt]="profile?.name || 'Profile photo'"
                 (error)="photoPreviewUrl = null">
            <div *ngIf="!photoPreviewUrl" class="small-profile-placeholder">
              <mat-icon>person</mat-icon>
            </div>
          </div>
        </div>
      </div>

      <!-- Error Banner -->
      <div *ngIf="error" class="error-banner">
        <mat-icon>error_outline</mat-icon>
        <span>{{ error }}</span>
        <button mat-icon-button (click)="error = ''"><mat-icon>close</mat-icon></button>
      </div>

      <!-- Initial Loading -->
      <div *ngIf="isLoading" class="loading-center">
        <mat-spinner diameter="48"></mat-spinner>
      </div>

      <!-- Main Content -->
      <mat-tab-group *ngIf="!isLoading" animationDuration="200ms">

        <!-- ══════════ PROFILE TAB ══════════ -->
        <mat-tab label="Profile">
          <div class="tab-content">

            <!-- Avatar / Photo Section -->
            <div class="photo-section">
              <div class="avatar-wrapper">
                <img *ngIf="photoPreviewUrl" [src]="photoPreviewUrl"
                     class="avatar-img" [alt]="profile?.name || 'Profile photo'"
                     (error)="photoPreviewUrl = null">
                <div *ngIf="!photoPreviewUrl" class="avatar-placeholder">
                  <mat-icon>person</mat-icon>
                </div>
                <!-- Hover overlay -->
                <div class="avatar-overlay" (click)="triggerPhotoUpload()"
                     [class.is-uploading]="isUploadingPhoto"
                     role="button" aria-label="Change profile photo">
                  <mat-spinner *ngIf="isUploadingPhoto" diameter="32" class="overlay-spinner"></mat-spinner>
                  <mat-icon *ngIf="!isUploadingPhoto">photo_camera</mat-icon>
                </div>
                <input #photoInput type="file" accept="image/jpeg,image/jpg,image/png"
                       style="display:none" (change)="onPhotoSelected($event)">
              </div>

              <div class="photo-meta">
                <span class="user-display-name">{{ profile?.name || 'User' }}</span>
                <span class="user-mobile">{{ profile?.mobileNumber }}</span>
                <button mat-stroked-button color="primary" (click)="triggerPhotoUpload()"
                        [disabled]="isUploadingPhoto" type="button">
                  <mat-icon>upload</mat-icon>
                  {{ isUploadingPhoto ? 'Uploading...' : 'Change Photo' }}
                </button>
                <p class="photo-hint">JPG or PNG &middot; Max 2 MB</p>
              </div>
            </div>

            <mat-divider class="section-divider"></mat-divider>

            <!-- Profile Form -->
            <form [formGroup]="profileForm" (ngSubmit)="onUpdateProfile()">
              <div class="form-grid">

                <mat-form-field appearance="outline">
                  <mat-label>Full Name</mat-label>
                  <mat-icon matPrefix>person</mat-icon>
                  <input matInput formControlName="name">
                  <mat-error *ngIf="profileForm.get('name')?.hasError('required')">Name is required</mat-error>
                  <mat-error *ngIf="profileForm.get('name')?.hasError('minlength')">Minimum 2 characters</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Mobile Number</mat-label>
                  <mat-icon matPrefix>phone</mat-icon>
                  <input matInput formControlName="mobileNumber">
                  <mat-icon matSuffix>lock</mat-icon>
                  <mat-hint>Read-only</mat-hint>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Email Address</mat-label>
                  <mat-icon matPrefix>email</mat-icon>
                  <input matInput formControlName="email" type="email">
                  <mat-error *ngIf="profileForm.get('email')?.hasError('email')">Invalid email format</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>National ID</mat-label>
                  <mat-icon matPrefix>badge</mat-icon>
                  <input matInput formControlName="nationalId">
                  <mat-icon matSuffix>lock</mat-icon>
                  <mat-hint>Read-only</mat-hint>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Date of Birth</mat-label>
                  <mat-icon matPrefix>calendar_today</mat-icon>
                  <input matInput formControlName="dateOfBirth" type="date">
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Employment Status</mat-label>
                  <mat-icon matPrefix>work</mat-icon>
                  <mat-select formControlName="employmentStatus">
                    <mat-option value="">— Select —</mat-option>
                    <mat-option *ngFor="let s of employmentStatuses" [value]="s">{{ s }}</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-col">
                  <mat-label>Address</mat-label>
                  <mat-icon matPrefix>location_on</mat-icon>
                  <textarea matInput formControlName="address" rows="2"></textarea>
                  <mat-error *ngIf="profileForm.get('address')?.hasError('maxlength')">Max 255 characters</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Monthly Income (SAR)</mat-label>
                  <mat-icon matPrefix>payments</mat-icon>
                  <input matInput formControlName="monthlyIncome" type="number" min="0" step="0.01">
                  <mat-error *ngIf="profileForm.get('monthlyIncome')?.hasError('min')">Must be a positive amount</mat-error>
                </mat-form-field>

              </div>

              <div class="form-actions">
                <button mat-raised-button color="primary" type="submit"
                        [disabled]="profileForm.invalid || isUpdating">
                  <mat-spinner *ngIf="isUpdating" diameter="18" class="btn-spinner"></mat-spinner>
                  <mat-icon *ngIf="!isUpdating">save</mat-icon>
                  {{ isUpdating ? 'Saving...' : 'Save Changes' }}
                </button>
              </div>
            </form>

          </div>
        </mat-tab>

        <!-- ══════════ CHANGE PASSWORD TAB ══════════ -->
        <mat-tab label="Change Password">
          <div class="tab-content">
            <div class="pwd-wrap">

              <form [formGroup]="passwordForm" (ngSubmit)="onChangePassword()">

                <!-- Current Password -->
                <mat-form-field appearance="outline" class="full-width password-field">
                  <mat-label>Current Password</mat-label>
                  <input matInput formControlName="currentPassword"
                         [type]="showCurrentPwd ? 'text' : 'password'">
                  <button type="button" mat-icon-button matSuffix
                          (click)="showCurrentPwd = !showCurrentPwd" aria-label="Toggle visibility">
                    <mat-icon>{{ showCurrentPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error *ngIf="passwordForm.get('currentPassword')?.hasError('required')">
                    Current password is required
                  </mat-error>
                </mat-form-field>

                <!-- New Password -->
                <mat-form-field appearance="outline" class="full-width password-field">
                  <mat-label>New Password</mat-label>
                  <input matInput formControlName="newPassword"
                         [type]="showNewPwd ? 'text' : 'password'">
                  <button type="button" mat-icon-button matSuffix
                          (click)="showNewPwd = !showNewPwd" aria-label="Toggle visibility">
                    <mat-icon>{{ showNewPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error>{{ newPasswordError }}</mat-error>
                </mat-form-field>

                <!-- Strength Meter -->
                <div class="strength-meter" *ngIf="passwordForm.get('newPassword')?.value">
                  <div class="strength-bar">
                    <div class="strength-fill" [ngClass]="'fill-' + passwordStrength()"></div>
                  </div>
                  <span class="strength-label" [ngClass]="'label-' + passwordStrength()">
                    {{ passwordStrength() | titlecase }}
                  </span>
                </div>

                <!-- Requirements Checklist -->
                <div class="pwd-requirements">
                  <div class="req-item" [class.met]="pwdHas('length')">
                    <mat-icon>{{ pwdHas('length') ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
                    At least 8 characters
                  </div>
                  <div class="req-item" [class.met]="pwdHas('upper')">
                    <mat-icon>{{ pwdHas('upper') ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
                    One uppercase letter (A–Z)
                  </div>
                  <div class="req-item" [class.met]="pwdHas('number')">
                    <mat-icon>{{ pwdHas('number') ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
                    One number (0–9)
                  </div>
                </div>

                <!-- Confirm Password -->
                <mat-form-field appearance="outline" class="full-width password-field">
                  <mat-label>Confirm New Password</mat-label>
                  <input matInput formControlName="confirmPassword"
                         [type]="showConfirmPwd ? 'text' : 'password'">
                  <button type="button" mat-icon-button matSuffix
                          (click)="showConfirmPwd = !showConfirmPwd" aria-label="Toggle visibility">
                    <mat-icon>{{ showConfirmPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error *ngIf="passwordForm.hasError('mismatch') && passwordForm.get('confirmPassword')?.touched">
                    Passwords do not match
                  </mat-error>
                </mat-form-field>

                <div class="form-actions">
                  <button mat-raised-button color="warn" type="submit" class="update-password-btn"
                          [disabled]="passwordForm.invalid || isChangingPassword">
                    <mat-spinner *ngIf="isChangingPassword" diameter="18" class="btn-spinner"></mat-spinner>
                    <mat-icon *ngIf="!isChangingPassword">key</mat-icon>
                    {{ isChangingPassword ? 'Updating...' : 'Update Password' }}
                  </button>
                </div>

              </form>
            </div>
          </div>
        </mat-tab>

      </mat-tab-group>
    </div>
  `,
  styles: [`
    .profile-container {
      padding: 24px;
      max-width: 900px;
      margin: 0 auto;
      color: #e2e8f0;
    }

    .page-header { margin-bottom: 24px; }
    .page-header h1 { margin: 0 0 4px; font-size: 26px; font-weight: 600; color: #f8fafc; }
    .page-header p  { margin: 0; color: #94a3b8; font-size: 14px; }

    .header-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }

    .header-title {
      flex: 1;
    }

    /* Small Profile Badge */
    .small-profile-badge {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      overflow: hidden;
      flex-shrink: 0;
      box-shadow: 0 4px 14px rgba(30, 58, 138, 0.3);
      border: 2px solid #60a5fa;
      background: linear-gradient(135deg, #667eea, #764ba2);
    }

    .small-profile-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .small-profile-placeholder {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #667eea, #764ba2);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .small-profile-placeholder mat-icon {
      color: white;
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .error-banner {
      display: flex; align-items: center; gap: 8px;
      background: #fef2f2; color: #dc2626;
      border: 1px solid #fecaca; border-radius: 8px;
      padding: 12px 16px; margin-bottom: 16px;
    }
    .error-banner span { flex: 1; }

    .loading-center { display: flex; justify-content: center; padding: 80px 0; }
    .tab-content { padding: 24px 0; }

    /* ── Avatar ── */
    .photo-section { display: flex; align-items: center; gap: 32px; margin-bottom: 16px; }
    .avatar-wrapper {
      position: relative; width: 100px; height: 100px;
      border-radius: 50%; overflow: hidden; flex-shrink: 0;
      box-shadow: 0 4px 14px rgba(0,0,0,0.18);
    }
    .avatar-img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .avatar-placeholder {
      width: 100%; height: 100%;
      background: linear-gradient(135deg, #667eea, #764ba2);
      display: flex; align-items: center; justify-content: center;
    }
    .avatar-placeholder mat-icon { color: white; font-size: 50px; width: 50px; height: 50px; }
    .avatar-overlay {
      position: absolute; inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex; align-items: center; justify-content: center;
      opacity: 0; transition: opacity 0.2s; cursor: pointer;
    }
    .avatar-wrapper:hover .avatar-overlay,
    .avatar-overlay.is-uploading { opacity: 1; }
    .avatar-overlay mat-icon { color: white; font-size: 28px; width: 28px; height: 28px; }
    .overlay-spinner ::ng-deep circle { stroke: white !important; }

    .photo-meta { display: flex; flex-direction: column; gap: 4px; }
    .user-display-name { font-size: 20px; font-weight: 600; color: #f8fafc; }
    .user-mobile { font-size: 13px; color: #cbd5e1; margin-bottom: 6px; }
    .photo-hint { font-size: 12px; color: #93c5fd; margin: 4px 0 0; }

    .section-divider { margin: 8px 0 24px; }

    /* ── Form Grid ── */
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; }
    .full-col { grid-column: 1 / -1; }
    mat-form-field { width: 100%; }

    /* High-contrast field labels and values */
    :host ::ng-deep .mat-mdc-tab .mdc-tab__text-label {
      color: #cbd5e1 !important;
      font-weight: 600;
    }

    :host ::ng-deep .mat-mdc-tab.mdc-tab--active .mdc-tab__text-label {
      color: #60a5fa !important;
    }

    :host ::ng-deep .mat-mdc-form-field .mdc-floating-label {
      color: #bfdbfe !important;
      font-weight: 600;
    }

    :host ::ng-deep .mat-mdc-form-field.mat-focused .mdc-floating-label {
      color: #60a5fa !important;
    }

    :host ::ng-deep .mat-mdc-form-field .mat-mdc-input-element,
    :host ::ng-deep .mat-mdc-form-field .mat-mdc-select-value-text,
    :host ::ng-deep .mat-mdc-form-field .mat-mdc-select-placeholder {
      color: #f8fafc !important;
      font-weight: 500;
    }

    :host ::ng-deep .mat-mdc-form-field .mat-mdc-input-element::placeholder {
      color: #93c5fd !important;
      opacity: 1;
    }

    :host ::ng-deep .mat-mdc-form-field .mat-mdc-form-field-hint,
    :host ::ng-deep .mat-mdc-form-field .mat-mdc-form-field-error {
      font-weight: 600;
    }

    :host ::ng-deep .mat-mdc-form-field .mat-mdc-form-field-hint {
      color: #93c5fd !important;
    }

    :host ::ng-deep .mat-mdc-form-field .mat-mdc-form-field-icon-prefix,
    :host ::ng-deep .mat-mdc-form-field .mat-mdc-form-field-icon-suffix {
      color: #e2e8f0 !important;
    }

    :host ::ng-deep .mat-mdc-form-field .mdc-notched-outline__leading,
    :host ::ng-deep .mat-mdc-form-field .mdc-notched-outline__notch,
    :host ::ng-deep .mat-mdc-form-field .mdc-notched-outline__trailing {
      border-color: rgba(148, 163, 184, 0.45) !important;
    }

    :host ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__leading,
    :host ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__notch,
    :host ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__trailing {
      border-color: #60a5fa !important;
      border-width: 2px !important;
    }

    .form-actions { margin-top: 16px; }
    .form-actions button {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 0 24px; min-height: 44px; font-size: 15px;
    }
    .update-password-btn {
      background: linear-gradient(135deg, #dc2626, #ef4444) !important;
      box-shadow: 0 0 20px rgba(220, 38, 38, 0.4), 0 4px 14px rgba(0, 0, 0, 0.2) !important;
      font-weight: 600;
      letter-spacing: 0.3px;
      transition: all 0.3s cubic-bezier(0.23, 1, 0.320, 1);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .update-password-btn:hover:not(:disabled) {
      box-shadow: 0 0 30px rgba(220, 38, 38, 0.6), 0 6px 20px rgba(0, 0, 0, 0.3) !important;
      transform: translateY(-2px);
    }
    .btn-spinner { display: inline-flex; }
    .btn-spinner ::ng-deep circle { stroke: white !important; }

    /* ── Password tab ── */
    .pwd-wrap { max-width: 480px; }
    .full-width { width: 100%; }
    .password-field { display: block; margin-bottom: 6px; }
    .password-field button[mat-icon-button] {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    /* Strength meter */
    .strength-meter { display: flex; align-items: center; gap: 12px; margin: -6px 0 16px; }
    .strength-bar { flex: 1; height: 6px; background: #e5e7eb; border-radius: 3px; overflow: hidden; }
    .strength-fill { height: 100%; border-radius: 3px; transition: width 0.3s, background 0.3s; }
    .fill-weak   { width: 33%; background: #ef4444; }
    .fill-medium { width: 66%; background: #f59e0b; }
    .fill-strong { width: 100%; background: #10b981; }
    .strength-label { font-size: 12px; font-weight: 600; min-width: 48px; }
    .label-weak   { color: #ef4444; }
    .label-medium { color: #f59e0b; }
    .label-strong { color: #10b981; }

    /* Requirements checklist */
    .pwd-requirements {
      display: flex; flex-direction: column; gap: 6px;
      margin-bottom: 20px; padding: 12px 16px;
      background: #f9fafb; border-radius: 8px;
    }
    .req-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #9ca3af; }
    .req-item mat-icon { font-size: 18px; width: 18px; height: 18px; color: #d1d5db; }
    .req-item.met { color: #059669; }
    .req-item.met mat-icon { color: #059669; }

    @media (max-width: 600px) {
      .profile-container { padding: 16px; }
      .form-grid { grid-template-columns: 1fr; }
      .photo-section { flex-direction: column; align-items: flex-start; gap: 16px; }
      .header-top { flex-direction: column; align-items: flex-start; }
      .small-profile-badge { width: 56px; height: 56px; }
      .small-profile-placeholder mat-icon { font-size: 28px; width: 28px; height: 28px; }
    }
  `]
})
export class UserProfileComponent implements OnInit, OnDestroy {
  @ViewChild('photoInput') photoInput!: ElementRef<HTMLInputElement>;

  profile: UserProfile | null = null;
  profileForm!: FormGroup;
  passwordForm!: FormGroup;

  isLoading = false;
  isUpdating = false;
  isChangingPassword = false;
  isUploadingPhoto = false;

  photoPreviewUrl: string | null = null;
  showCurrentPwd = false;
  showNewPwd = false;
  showConfirmPwd = false;
  error = '';

  readonly employmentStatuses = ['Employed', 'Self-Employed', 'Unemployed', 'Student', 'Retired'];

  private readonly destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.buildForms();
    this.loadProfile();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private buildForms(): void {
    this.profileForm = this.fb.group({
      name:             ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      mobileNumber:     [{ value: '', disabled: true }],
      email:            ['', [Validators.email]],
      nationalId:       [{ value: '', disabled: true }],
      dateOfBirth:      [''],
      address:          ['', Validators.maxLength(255)],
      employmentStatus: [''],
      monthlyIncome:    [null, Validators.min(0)]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword:     ['', [Validators.required, Validators.minLength(8), passwordStrengthValidator]],
      confirmPassword: ['', Validators.required]
    }, { validators: passwordMatchValidator });
  }

  private loadProfile(): void {
    this.isLoading = true;
    this.error = '';
    this.userService.getUserProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (p) => {
          this.profile = p;
          this.photoPreviewUrl = p.profileImageUrl || null;
          this.profileForm.patchValue({
            name:             p.name || '',
            mobileNumber:     p.mobileNumber || '',
            email:            p.email || '',
            nationalId:       p.nationalId || '',
            dateOfBirth:      p.dateOfBirth || '',
            address:          p.address || '',
            employmentStatus: p.employmentStatus || '',
            monthlyIncome:    p.monthlyIncome ?? null
          });
          this.isLoading = false;
        },
        error: (err) => {
          this.error = err.error?.message || 'Failed to load profile. Please refresh the page.';
          this.isLoading = false;
        }
      });
  }

  onUpdateProfile(): void {
    if (this.profileForm.invalid) return;
    this.isUpdating = true;
    const { name, email, dateOfBirth, address, employmentStatus, monthlyIncome } = this.profileForm.value;
    this.userService.updateProfile({ name, email, dateOfBirth, address, employmentStatus, monthlyIncome })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          this.profile = updated;
          this.notification.success('Profile updated successfully!');
          const cu = this.authService.getCurrentUser();
          if (cu) this.authService.setCurrentUser({ ...cu, name: updated.name });
          this.isUpdating = false;
        },
        error: (err) => {
          this.notification.error(err.error?.message || 'Failed to update profile');
          this.isUpdating = false;
        }
      });
  }

  triggerPhotoUpload(): void {
    this.photoInput.nativeElement.click();
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.[0]) return;
    const file = input.files[0];

    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      this.notification.error('Only JPG and PNG images are allowed');
      input.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.notification.error('Image must be smaller than 2 MB');
      input.value = '';
      return;
    }

    // Instant local preview
    const reader = new FileReader();
    reader.onload = (e) => this.photoPreviewUrl = e.target?.result as string;
    reader.readAsDataURL(file);

    // Upload to backend
    this.isUploadingPhoto = true;
    this.userService.uploadProfilePhoto(file)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          // Add cache-busting timestamp so browser re-fetches the new photo
          this.photoPreviewUrl = res.profileImageUrl + '?t=' + Date.now();
          if (this.profile) this.profile.profileImageUrl = res.profileImageUrl;
          this.notification.success('Profile photo updated!');
          this.isUploadingPhoto = false;
        },
        error: (err) => {
          this.notification.error(err.error?.message || 'Failed to upload photo');
          this.isUploadingPhoto = false;
        }
      });
  }

  onChangePassword(): void {
    if (this.passwordForm.invalid) return;
    this.isChangingPassword = true;
    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.value;
    this.userService.changePassword({ currentPassword, newPassword, confirmPassword })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notification.success('Password changed successfully!');
          this.passwordForm.reset();
          this.isChangingPassword = false;
        },
        error: (err) => {
          this.notification.error(err.error?.message || 'Failed to change password');
          this.isChangingPassword = false;
        }
      });
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────

  get newPasswordError(): string {
    const ctrl = this.passwordForm.get('newPassword');
    if (!ctrl?.touched || !ctrl.errors) return '';
    if (ctrl.errors['required'])    return 'New password is required';
    if (ctrl.errors['minlength'])   return 'Minimum 8 characters required';
    if (ctrl.errors['noUppercase']) return 'Must include at least one uppercase letter';
    if (ctrl.errors['noNumber'])    return 'Must include at least one number';
    return '';
  }

  passwordStrength(): 'weak' | 'medium' | 'strong' {
    const p: string = this.passwordForm.get('newPassword')?.value || '';
    let s = 0;
    if (p.length >= 8)            s++;
    if (p.length >= 12)           s++;
    if (/[A-Z]/.test(p))          s++;
    if (/[0-9]/.test(p))          s++;
    if (/[^a-zA-Z0-9]/.test(p))   s++;
    return s <= 2 ? 'weak' : s <= 3 ? 'medium' : 'strong';
  }

  pwdHas(check: 'length' | 'upper' | 'number'): boolean {
    const p: string = this.passwordForm.get('newPassword')?.value || '';
    if (check === 'length') return p.length >= 8;
    if (check === 'upper')  return /[A-Z]/.test(p);
    if (check === 'number') return /[0-9]/.test(p);
    return false;
  }
}

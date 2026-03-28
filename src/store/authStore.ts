import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

// Types for auth system
export interface CloudBusiness {
  id: string;
  name: string;
  address: string;
  phone: string;
  settings: {
    lowStockThreshold: number;
    whatsappNumber: string;
    currency: string;
    timezone: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CloudUser {
  id: string;
  businessId: string;
  username: string;
  name: string;
  email: string;
  password: string;
  role: 'owner' | 'cashier';
  isActive: boolean;
  emailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: string;
  passwordResetToken?: string;
  passwordResetExpires?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CloudSession {
  id: string;
  userId: string;
  businessId: string;
  deviceId: string;
  deviceName: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  ipAddress: string;
  location: string;
  token: string;
  isActive: boolean;
  lastActiveAt: string;
  createdAt: string;
  expiresAt: string;
}

export interface LoginNotification {
  id: string;
  userId: string;
  userEmail: string;
  deviceName: string;
  browser: string;
  ipAddress: string;
  location: string;
  timestamp: string;
  status: 'sent' | 'pending' | 'failed';
  readAt?: string;
}

export interface EmailVerification {
  id: string;
  userId: string;
  email: string;
  token: string;
  type: 'verification' | 'password_reset';
  createdAt: string;
  expiresAt: string;
  verifiedAt?: string;
  status: 'pending' | 'verified' | 'expired';
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  businessId: string;
  action: string;
  details: string;
  ipAddress: string;
  deviceId: string;
  deviceName: string;
  timestamp: string;
}

interface CloudData {
  businesses: CloudBusiness[];
  users: CloudUser[];
  sessions: CloudSession[];
  loginNotifications: LoginNotification[];
  emailVerifications: EmailVerification[];
  auditLogs: AuditLog[];
}

interface AuthState {
  // Cloud simulation storage
  cloudData: CloudData;
  
  // Current device
  deviceId: string;
  deviceName: string;
  
  // Current session on this device
  currentSession: CloudSession | null;
  currentUser: CloudUser | null;
  currentBusiness: CloudBusiness | null;
  
  // Pending verification
  pendingVerificationEmail: string | null;
  
  // Actions
  register: (data: {
    businessName: string;
    businessAddress: string;
    businessPhone: string;
    ownerName: string;
    username: string;
    email: string;
    password: string;
  }) => { success: boolean; error?: string; requiresVerification?: boolean };
  
  verifyEmail: (token: string) => { success: boolean; error?: string };
  resendVerification: (email: string) => { success: boolean; error?: string };
  
  login: (usernameOrEmail: string, password: string) => { success: boolean; error?: string; requiresVerification?: boolean };
  logout: () => void;
  logoutAllDevices: () => void;
  logoutDevice: (sessionId: string) => void;
  
  // Password management
  requestPasswordReset: (email: string) => { success: boolean; error?: string };
  resetPassword: (token: string, newPassword: string) => { success: boolean; error?: string };
  changePassword: (userId: string, oldPassword: string, newPassword: string) => { success: boolean; error?: string };
  
  // User management
  addUser: (user: {
    businessId: string;
    username: string;
    name: string;
    email: string;
    password: string;
    role: 'owner' | 'cashier';
    isActive: boolean;
  }) => { success: boolean; error?: string };
  updateUser: (id: string, updates: Partial<CloudUser>) => { success: boolean; error?: string };
  deleteUser: (id: string) => { success: boolean; error?: string };
  
  // Validation helpers
  checkUsernameAvailable: (username: string, excludeUserId?: string) => boolean;
  checkEmailAvailable: (email: string, excludeUserId?: string) => boolean;
  validateUsername: (username: string) => { valid: boolean; error?: string };
  validatePassword: (password: string) => { valid: boolean; error?: string };
  validateEmail: (email: string) => { valid: boolean; error?: string };
  
  // Session management
  getActiveSessions: () => CloudSession[];
  refreshSession: () => void;
  
  // Getters
  getUserByEmail: (email: string) => CloudUser | undefined;
  getUserByUsername: (username: string) => CloudUser | undefined;
  isEmailRegistered: (email: string) => boolean;
  isUsernameRegistered: (username: string) => boolean;
  getBusinessUsers: () => CloudUser[];
  getLoginNotifications: () => LoginNotification[];
  getAuditLogs: () => AuditLog[];
  getEmailVerifications: () => EmailVerification[];
  markNotificationRead: (notificationId: string) => void;
  
  // Audit logging
  addAuditLog: (action: string, details: string) => void;
  
  // Business management
  updateBusinessInfo: (updates: Partial<CloudBusiness>) => void;
  updateBusinessSettings: (settings: Partial<CloudBusiness['settings']>) => void;
  
  // Device info
  updateDeviceInfo: () => void;
  
  // Demo mode
  initDemoData: () => void;
}

// Helper to detect device type
const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
};

// Helper to detect browser
const getBrowser = (): string => {
  const ua = navigator.userAgent;
  if (ua.includes('Chrome') && !ua.includes('Edge')) return 'Chrome';
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari';
  if (ua.includes('Edge')) return 'Edge';
  if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera';
  return 'Unknown';
};

// Helper to generate device name
const generateDeviceName = (): string => {
  const ua = navigator.userAgent;
  let deviceName = 'Unknown Device';
  
  if (ua.includes('iPhone')) deviceName = 'iPhone';
  else if (ua.includes('iPad')) deviceName = 'iPad';
  else if (ua.includes('Android')) {
    const match = ua.match(/Android.*?;\s*([^)]+)/);
    deviceName = match ? match[1].split(' Build')[0].trim() : 'Android Device';
  } else if (ua.includes('Windows')) deviceName = 'Windows PC';
  else if (ua.includes('Mac')) deviceName = 'MacBook';
  else if (ua.includes('Linux')) deviceName = 'Linux PC';
  
  const browser = getBrowser();
  const deviceType = getDeviceType();
  const typeLabel = deviceType === 'mobile' ? 'HP' : deviceType === 'tablet' ? 'Tablet' : 'Desktop';
  
  return `${deviceName} - ${browser} (${typeLabel})`;
};

// Generate session token
const generateToken = (): string => {
  return `${uuidv4()}-${Date.now().toString(36)}`;
};

// Get or create device ID
const getDeviceId = (): string => {
  let deviceId = localStorage.getItem('warungku_device_id');
  if (!deviceId) {
    deviceId = uuidv4();
    localStorage.setItem('warungku_device_id', deviceId);
  }
  return deviceId;
};

// Simulate IP address
const getSimulatedIP = (): string => {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
};

// Simulate location
const getSimulatedLocation = (): string => {
  const locations = ['Jakarta, Indonesia', 'Surabaya, Indonesia', 'Bandung, Indonesia', 'Medan, Indonesia', 'Semarang, Indonesia', 'Yogyakarta, Indonesia'];
  return locations[Math.floor(Math.random() * locations.length)];
};

import { sendEmail } from '../utils/emailService';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      cloudData: {
        businesses: [],
        users: [],
        sessions: [],
        loginNotifications: [],
        emailVerifications: [],
        auditLogs: [],
      },
      deviceId: getDeviceId(),
      deviceName: generateDeviceName(),
      currentSession: null,
      currentUser: null,
      currentBusiness: null,
      pendingVerificationEmail: null,

      // Validation helpers
      validateUsername: (username: string) => {
        if (!username) {
          return { valid: false, error: 'Username harus diisi' };
        }
        if (username.length < 4) {
          return { valid: false, error: 'Username minimal 4 karakter' };
        }
        if (username.length > 20) {
          return { valid: false, error: 'Username maksimal 20 karakter' };
        }
        if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(username)) {
          return { valid: false, error: 'Username harus diawali huruf dan hanya boleh mengandung huruf, angka, underscore' };
        }
        return { valid: true };
      },

      validatePassword: (password: string) => {
        if (!password) {
          return { valid: false, error: 'Password harus diisi' };
        }
        if (password.length < 8) {
          return { valid: false, error: 'Password minimal 8 karakter' };
        }
        if (!/[A-Z]/.test(password)) {
          return { valid: false, error: 'Password harus mengandung minimal 1 huruf besar' };
        }
        if (!/[a-z]/.test(password)) {
          return { valid: false, error: 'Password harus mengandung minimal 1 huruf kecil' };
        }
        if (!/[0-9]/.test(password)) {
          return { valid: false, error: 'Password harus mengandung minimal 1 angka' };
        }
        return { valid: true };
      },

      validateEmail: (email: string) => {
        if (!email) {
          return { valid: false, error: 'Email harus diisi' };
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return { valid: false, error: 'Format email tidak valid' };
        }
        return { valid: true };
      },

      checkUsernameAvailable: (username: string, excludeUserId?: string) => {
        const { cloudData } = get();
        if (!username) return false;
        const normalizedUsername = username.trim().toLowerCase();
        return !cloudData.users.some(
          u => u.username.toLowerCase() === normalizedUsername && u.id !== excludeUserId
        );
      },

      checkEmailAvailable: (email: string, excludeUserId?: string) => {
        const { cloudData } = get();
        if (!email) return false;
        const normalizedEmail = email.trim().toLowerCase();
        return !cloudData.users.some(
          u => u.email.toLowerCase() === normalizedEmail && u.id !== excludeUserId
        );
      },

      // Register new business and owner
      register: (data) => {
        const { cloudData, validateUsername, validatePassword, validateEmail, checkUsernameAvailable, checkEmailAvailable } = get();
        
        // Validate business name
        if (!data.businessName.trim()) {
          return { success: false, error: 'Nama usaha harus diisi' };
        }
        
        // Validate owner name
        if (!data.ownerName.trim()) {
          return { success: false, error: 'Nama pemilik harus diisi' };
        }
        
        // Validate username
        const usernameValidation = validateUsername(data.username);
        if (!usernameValidation.valid) {
          return { success: false, error: usernameValidation.error };
        }
        
        // Check username availability
        if (!checkUsernameAvailable(data.username)) {
          return { success: false, error: 'Username sudah digunakan. Pilih username lain.' };
        }
        
        // Validate email
        const emailValidation = validateEmail(data.email);
        if (!emailValidation.valid) {
          return { success: false, error: emailValidation.error };
        }
        
        // Check email availability
        if (!checkEmailAvailable(data.email)) {
          return { success: false, error: 'Email sudah terdaftar. Gunakan email lain atau login.' };
        }
        
        // Validate password
        const passwordValidation = validatePassword(data.password);
        if (!passwordValidation.valid) {
          return { success: false, error: passwordValidation.error };
        }
        
        const now = new Date().toISOString();
        const businessId = uuidv4();
        const userId = uuidv4();
        const verificationToken = uuidv4();
        const deviceId = get().deviceId;
        
        // Create business
        const business: CloudBusiness = {
          id: businessId,
          name: data.businessName.trim(),
          address: data.businessAddress.trim(),
          phone: data.businessPhone.trim(),
          settings: {
            lowStockThreshold: 5,
            whatsappNumber: data.businessPhone.trim(),
            currency: 'IDR',
            timezone: 'Asia/Jakarta',
          },
          createdAt: now,
          updatedAt: now,
        };
        
        // Create owner user (email not verified yet)
        const user: CloudUser = {
          id: userId,
          businessId,
          username: data.username.toLowerCase(),
          name: data.ownerName.trim(),
          email: data.email.toLowerCase().trim(),
          password: data.password, // In production, this should be hashed
          role: 'owner',
          isActive: true,
          emailVerified: false,
          emailVerificationToken: verificationToken,
          emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
          createdAt: now,
          updatedAt: now,
        };
        
        // Create email verification record
        const emailVerification: EmailVerification = {
          id: uuidv4(),
          userId,
          email: user.email,
          token: verificationToken,
          type: 'verification',
          createdAt: now,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
        };
        
        // Send verification email
        const verificationLink = `${window.location.origin}/verify?token=${verificationToken}`;
        sendEmail({
          to: user.email,
          subject: 'Verifikasi Email - WarungKu',
          body: `Halo ${user.name},\n\nSelamat datang di WarungKu!\n\nKlik link berikut untuk verifikasi email Anda:\n${verificationLink}\n\nLink ini berlaku selama 24 jam.\n\nJika Anda tidak mendaftar di WarungKu, abaikan email ini.\n\nSalam,\nTim WarungKu`
        });
        
        // Add audit log
        const auditLog: AuditLog = {
          id: uuidv4(),
          userId,
          userName: user.name,
          businessId,
          action: 'REGISTER',
          details: `Pendaftaran usaha baru: ${business.name}`,
          ipAddress: getSimulatedIP(),
          deviceId,
          deviceName: get().deviceName,
          timestamp: now,
        };
        
        set({
          cloudData: {
            ...cloudData,
            businesses: [...cloudData.businesses, business],
            users: [...cloudData.users, user],
            emailVerifications: [...cloudData.emailVerifications, emailVerification],
            auditLogs: [...cloudData.auditLogs, auditLog],
          },
          pendingVerificationEmail: user.email,
        });
        
        return { success: true, requiresVerification: true };
      },

      // Verify email
      verifyEmail: (token: string) => {
        const { cloudData } = get();
        
        // Find verification record
        const verification = cloudData.emailVerifications.find(
          v => v.token === token && v.type === 'verification' && v.status === 'pending'
        );
        
        if (!verification) {
          return { success: false, error: 'Token verifikasi tidak valid atau sudah digunakan' };
        }
        
        // Check if expired
        if (new Date(verification.expiresAt).getTime() < Date.now()) {
          set({
            cloudData: {
              ...cloudData,
              emailVerifications: cloudData.emailVerifications.map(v =>
                v.id === verification.id ? { ...v, status: 'expired' as const } : v
              ),
            },
          });
          return { success: false, error: 'Token verifikasi sudah kedaluwarsa. Silakan minta kirim ulang.' };
        }
        
        const now = new Date().toISOString();
        const user = cloudData.users.find(u => u.id === verification.userId);
        
        if (!user) {
          return { success: false, error: 'User tidak ditemukan' };
        }
        
        // Update user and verification
        set({
          cloudData: {
            ...cloudData,
            users: cloudData.users.map(u =>
              u.id === verification.userId
                ? { ...u, emailVerified: true, emailVerificationToken: undefined, emailVerificationExpires: undefined, updatedAt: now }
                : u
            ),
            emailVerifications: cloudData.emailVerifications.map(v =>
              v.id === verification.id ? { ...v, status: 'verified' as const, verifiedAt: now } : v
            ),
            auditLogs: [...cloudData.auditLogs, {
              id: uuidv4(),
              userId: user.id,
              userName: user.name,
              businessId: user.businessId,
              action: 'EMAIL_VERIFIED',
              details: `Email ${user.email} berhasil diverifikasi`,
              ipAddress: getSimulatedIP(),
              deviceId: get().deviceId,
              deviceName: get().deviceName,
              timestamp: now,
            }],
          },
          pendingVerificationEmail: null,
        });
        
        return { success: true };
      },

      // Resend verification email
      resendVerification: (email: string) => {
        const { cloudData } = get();
        
        const user = cloudData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (!user) {
          return { success: false, error: 'Email tidak terdaftar' };
        }
        
        if (user.emailVerified) {
          return { success: false, error: 'Email sudah terverifikasi' };
        }
        
        const now = new Date().toISOString();
        const newToken = uuidv4();
        
        // Update user with new token
        const updatedUser = {
          ...user,
          emailVerificationToken: newToken,
          emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: now,
        };
        
        // Create new verification record
        const emailVerification: EmailVerification = {
          id: uuidv4(),
          userId: user.id,
          email: user.email,
          token: newToken,
          type: 'verification',
          createdAt: now,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
        };
        
        // Send verification email
        const verificationLink = `${window.location.origin}/verify?token=${newToken}`;
        sendEmail({
          to: user.email,
          subject: 'Verifikasi Email - WarungKu',
          body: `Halo ${user.name},\n\nKlik link berikut untuk verifikasi email Anda:\n${verificationLink}\n\nLink ini berlaku selama 24 jam.\n\nSalam,\nTim WarungKu`
        });
        
        set({
          cloudData: {
            ...cloudData,
            users: cloudData.users.map(u => u.id === user.id ? updatedUser : u),
            emailVerifications: [...cloudData.emailVerifications, emailVerification],
          },
          pendingVerificationEmail: email,
        });
        
        return { success: true };
      },

      // Login
      login: (usernameOrEmail, password) => {
        const { cloudData, deviceId, deviceName } = get();
        
        // Clean up expired sessions first (globally)
        const nowMs = Date.now();
        const activeSessions = cloudData.sessions.filter(s => new Date(s.expiresAt).getTime() > nowMs && s.isActive);

        // Find user by username or email
        const normalizedInput = usernameOrEmail.toLowerCase().trim();
        const user = cloudData.users.find(
          u => (u.username.toLowerCase() === normalizedInput || u.email.toLowerCase() === normalizedInput)
        );
        
        if (!user || user.password !== password) {
          return { success: false, error: 'Username/email atau password salah' };
        }
        
        if (!user.isActive) {
          return { success: false, error: 'Akun Anda tidak aktif. Hubungi pemilik usaha.' };
        }
        
        // Check email verification
        if (!user.emailVerified) {
          set({ pendingVerificationEmail: user.email });
          return { success: false, error: 'Email belum diverifikasi. Cek inbox email Anda.', requiresVerification: true };
        }
        
        // Find business
        const business = cloudData.businesses.find(b => b.id === user.businessId);
        if (!business) {
          return { success: false, error: 'Data usaha tidak ditemukan' };
        }
        
        const now = new Date().toISOString();
        const ipAddress = getSimulatedIP();
        const location = getSimulatedLocation();
        
        // Check if there's existing session for this device
        let session = activeSessions.find(
          s => s.userId === user.id && s.deviceId === deviceId && s.isActive
        );
        
        let updatedSessions = activeSessions;
        
        if (session) {
          // Update existing session
          session = {
            ...session,
            lastActiveAt: now,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          };
          updatedSessions = updatedSessions.map(s => s.id === session!.id ? session! : s);
        } else {
          // Create new session
          session = {
            id: uuidv4(),
            userId: user.id,
            businessId: user.businessId,
            deviceId,
            deviceName,
            deviceType: getDeviceType(),
            browser: getBrowser(),
            ipAddress,
            location,
            token: generateToken(),
            isActive: true,
            lastActiveAt: now,
            createdAt: now,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          };
          updatedSessions = [...updatedSessions, session];
        }
        
        // Create login notification
        const loginNotification: LoginNotification = {
          id: uuidv4(),
          userId: user.id,
          userEmail: user.email,
          deviceName,
          browser: getBrowser(),
          ipAddress,
          location,
          timestamp: now,
          status: 'sent',
        };
        
        // Send login notification email
        sendEmail({
          to: user.email,
          subject: 'Login Baru Terdeteksi - WarungKu',
          body: `Halo ${user.name},\n\nAkun Anda baru saja login dari perangkat baru:\n\nPerangkat: ${deviceName}\nBrowser: ${getBrowser()}\nIP Address: ${ipAddress}\nLokasi: ${location}\nWaktu: ${new Date(now).toLocaleString('id-ID')}\n\nJika ini bukan Anda, segera ubah password Anda dan hubungi tim support.\n\nSalam,\nTim WarungKu`
        });
        
        // Create audit log
        const auditLog: AuditLog = {
          id: uuidv4(),
          userId: user.id,
          userName: user.name,
          businessId: user.businessId,
          action: 'LOGIN',
          details: `Login dari ${deviceName} (${location})`,
          ipAddress,
          deviceId,
          deviceName,
          timestamp: now,
        };
        
        // Update user's last login
        const updatedUser = {
          ...user,
          lastLoginAt: now,
          updatedAt: now,
        };
        
        set({
          cloudData: {
            ...cloudData,
            sessions: updatedSessions,
            users: cloudData.users.map(u => u.id === user.id ? updatedUser : u),
            loginNotifications: [...cloudData.loginNotifications, loginNotification],
            auditLogs: [...cloudData.auditLogs, auditLog],
          },
          currentSession: session,
          currentUser: updatedUser,
          currentBusiness: business,
          pendingVerificationEmail: null,
        });
        
        return { success: true };
      },

      // Logout current device
      logout: () => {
        const { cloudData, currentSession, currentUser } = get();
        
        if (currentSession && currentUser) {
          const now = new Date().toISOString();
          
          // Add audit log
          const auditLog: AuditLog = {
            id: uuidv4(),
            userId: currentUser.id,
            userName: currentUser.name,
            businessId: currentUser.businessId,
            action: 'LOGOUT',
            details: `Logout dari ${currentSession.deviceName}`,
            ipAddress: currentSession.ipAddress,
            deviceId: currentSession.deviceId,
            deviceName: currentSession.deviceName,
            timestamp: now,
          };
          
          set({
            cloudData: {
              ...cloudData,
              sessions: cloudData.sessions.map(s =>
                s.id === currentSession.id ? { ...s, isActive: false } : s
              ),
              auditLogs: [...cloudData.auditLogs, auditLog],
            },
            currentSession: null,
            currentUser: null,
            currentBusiness: null,
          });
        } else {
          set({
            currentSession: null,
            currentUser: null,
            currentBusiness: null,
          });
        }
      },

      // Logout all devices
      logoutAllDevices: () => {
        const { cloudData, currentUser } = get();
        
        if (currentUser) {
          const now = new Date().toISOString();
          
          // Add audit log
          const auditLog: AuditLog = {
            id: uuidv4(),
            userId: currentUser.id,
            userName: currentUser.name,
            businessId: currentUser.businessId,
            action: 'LOGOUT_ALL',
            details: 'Logout dari semua perangkat',
            ipAddress: getSimulatedIP(),
            deviceId: get().deviceId,
            deviceName: get().deviceName,
            timestamp: now,
          };
          
          set({
            cloudData: {
              ...cloudData,
              sessions: cloudData.sessions.map(s =>
                s.userId === currentUser.id ? { ...s, isActive: false } : s
              ),
              auditLogs: [...cloudData.auditLogs, auditLog],
            },
            currentSession: null,
            currentUser: null,
            currentBusiness: null,
          });
        }
      },

      // Logout specific device
      logoutDevice: (sessionId) => {
        const { cloudData, currentSession, currentUser } = get();
        const targetSession = cloudData.sessions.find(s => s.id === sessionId);
        
        if (currentUser && targetSession) {
          const now = new Date().toISOString();
          
          // Add audit log
          const auditLog: AuditLog = {
            id: uuidv4(),
            userId: currentUser.id,
            userName: currentUser.name,
            businessId: currentUser.businessId,
            action: 'LOGOUT_DEVICE',
            details: `Logout perangkat: ${targetSession.deviceName}`,
            ipAddress: getSimulatedIP(),
            deviceId: get().deviceId,
            deviceName: get().deviceName,
            timestamp: now,
          };
          
          set({
            cloudData: {
              ...cloudData,
              sessions: cloudData.sessions.map(s =>
                s.id === sessionId ? { ...s, isActive: false } : s
              ),
              auditLogs: [...cloudData.auditLogs, auditLog],
            },
          });
        }
        
        // If logging out current device
        if (currentSession?.id === sessionId) {
          set({
            currentSession: null,
            currentUser: null,
            currentBusiness: null,
          });
        }
      },

      // Request password reset
      requestPasswordReset: (email: string) => {
        const { cloudData } = get();
        
        const user = cloudData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (!user) {
          // Don't reveal if email exists
          return { success: true };
        }
        
        const now = new Date().toISOString();
        const resetToken = uuidv4();
        
        // Update user with reset token
        const updatedUser = {
          ...user,
          passwordResetToken: resetToken,
          passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
          updatedAt: now,
        };
        
        // Create verification record
        const emailVerification: EmailVerification = {
          id: uuidv4(),
          userId: user.id,
          email: user.email,
          token: resetToken,
          type: 'password_reset',
          createdAt: now,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          status: 'pending',
        };
        
        // Send reset email
        const resetLink = `${window.location.origin}/reset-password?token=${resetToken}`;
        sendEmail({
          to: user.email,
          subject: 'Reset Password - WarungKu',
          body: `Halo ${user.name},\n\nAnda telah meminta reset password.\n\nKlik link berikut untuk reset password:\n${resetLink}\n\nLink ini berlaku selama 1 jam.\n\nJika Anda tidak meminta reset password, abaikan email ini.\n\nSalam,\nTim WarungKu`
        });
        
        set({
          cloudData: {
            ...cloudData,
            users: cloudData.users.map(u => u.id === user.id ? updatedUser : u),
            emailVerifications: [...cloudData.emailVerifications, emailVerification],
          },
        });
        
        return { success: true };
      },

      // Reset password with token
      resetPassword: (token: string, newPassword: string) => {
        const { cloudData, validatePassword } = get();
        
        // Validate new password
        const passwordValidation = validatePassword(newPassword);
        if (!passwordValidation.valid) {
          return { success: false, error: passwordValidation.error };
        }
        
        // Find user with reset token
        const user = cloudData.users.find(
          u => u.passwordResetToken === token && u.passwordResetExpires && new Date(u.passwordResetExpires).getTime() > Date.now()
        );
        
        if (!user) {
          return { success: false, error: 'Token reset tidak valid atau sudah kedaluwarsa' };
        }
        
        const now = new Date().toISOString();
        
        // Update user password and clear reset token
        const updatedUser = {
          ...user,
          password: newPassword,
          passwordResetToken: undefined,
          passwordResetExpires: undefined,
          updatedAt: now,
        };
        
        // Update verification record
        const verification = cloudData.emailVerifications.find(v => v.token === token);
        
        // Add audit log
        const auditLog: AuditLog = {
          id: uuidv4(),
          userId: user.id,
          userName: user.name,
          businessId: user.businessId,
          action: 'PASSWORD_RESET',
          details: 'Password berhasil direset',
          ipAddress: getSimulatedIP(),
          deviceId: get().deviceId,
          deviceName: get().deviceName,
          timestamp: now,
        };
        
        // Logout all sessions for security
        set({
          cloudData: {
            ...cloudData,
            users: cloudData.users.map(u => u.id === user.id ? updatedUser : u),
            sessions: cloudData.sessions.map(s =>
              s.userId === user.id ? { ...s, isActive: false } : s
            ),
            emailVerifications: cloudData.emailVerifications.map(v =>
              v.id === verification?.id ? { ...v, status: 'verified' as const, verifiedAt: now } : v
            ),
            auditLogs: [...cloudData.auditLogs, auditLog],
          },
        });
        
        // Send confirmation email
        sendEmail({
          to: user.email,
          subject: 'Password Berhasil Diubah - WarungKu',
          body: `Halo ${user.name},\n\nPassword Anda telah berhasil diubah.\n\nJika Anda tidak melakukan ini, segera hubungi tim support.\n\nSalam,\nTim WarungKu`
        });
        
        return { success: true };
      },

      // Change password (for logged in user)
      changePassword: (userId, oldPassword, newPassword) => {
        const { cloudData, validatePassword, currentUser } = get();
        
        const user = cloudData.users.find(u => u.id === userId);
        if (!user) {
          return { success: false, error: 'User tidak ditemukan' };
        }
        
        if (user.password !== oldPassword) {
          return { success: false, error: 'Password lama salah' };
        }
        
        // Validate new password
        const passwordValidation = validatePassword(newPassword);
        if (!passwordValidation.valid) {
          return { success: false, error: passwordValidation.error };
        }
        
        if (oldPassword === newPassword) {
          return { success: false, error: 'Password baru harus berbeda dengan password lama' };
        }
        
        const now = new Date().toISOString();
        
        // Add audit log
        const auditLog: AuditLog = {
          id: uuidv4(),
          userId: user.id,
          userName: user.name,
          businessId: user.businessId,
          action: 'PASSWORD_CHANGED',
          details: 'Password diubah oleh user',
          ipAddress: getSimulatedIP(),
          deviceId: get().deviceId,
          deviceName: get().deviceName,
          timestamp: now,
        };
        
        const updatedUser = {
          ...user,
          password: newPassword,
          updatedAt: now,
        };
        
        set({
          cloudData: {
            ...cloudData,
            users: cloudData.users.map(u =>
              u.id === userId ? updatedUser : u
            ),
            auditLogs: [...cloudData.auditLogs, auditLog],
          },
          currentUser: currentUser?.id === userId ? updatedUser : currentUser,
        });
        
        // Send notification email
        sendEmail({
          to: user.email,
          subject: 'Password Berhasil Diubah - WarungKu',
          body: `Halo ${user.name},\n\nPassword Anda telah berhasil diubah.\n\nJika Anda tidak melakukan ini, segera hubungi tim support.\n\nSalam,\nTim WarungKu`
        });
        
        return { success: true };
      },

      // Add new user to business
      addUser: (userData) => {
        const { cloudData, validateUsername, validatePassword, validateEmail, checkUsernameAvailable, checkEmailAvailable, currentUser, currentBusiness } = get();
        
        if (!currentBusiness) {
          return { success: false, error: 'Tidak ada usaha aktif' };
        }
        
        // Validate username
        const usernameValidation = validateUsername(userData.username);
        if (!usernameValidation.valid) {
          return { success: false, error: usernameValidation.error };
        }
        
        // Check username availability
        if (!checkUsernameAvailable(userData.username)) {
          return { success: false, error: 'Username sudah digunakan. Pilih username lain.' };
        }
        
        // Validate email
        const emailValidation = validateEmail(userData.email);
        if (!emailValidation.valid) {
          return { success: false, error: emailValidation.error };
        }
        
        // Check email availability
        if (!checkEmailAvailable(userData.email)) {
          return { success: false, error: 'Email sudah digunakan. Pilih email lain.' };
        }
        
        // Validate password
        const passwordValidation = validatePassword(userData.password);
        if (!passwordValidation.valid) {
          return { success: false, error: passwordValidation.error };
        }
        
        const now = new Date().toISOString();
        const userId = uuidv4();
        const verificationToken = uuidv4();
        
        const newUser: CloudUser = {
          id: userId,
          businessId: userData.businessId,
          username: userData.username.toLowerCase(),
          name: userData.name.trim(),
          email: userData.email.toLowerCase().trim(),
          password: userData.password,
          role: userData.role,
          isActive: userData.isActive,
          emailVerified: false,
          emailVerificationToken: verificationToken,
          emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdAt: now,
          updatedAt: now,
        };
        
        // Create email verification
        const emailVerification: EmailVerification = {
          id: uuidv4(),
          userId,
          email: newUser.email,
          token: verificationToken,
          type: 'verification',
          createdAt: now,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
        };
        
        // Add audit log
        const auditLog: AuditLog = {
          id: uuidv4(),
          userId: currentUser?.id || '',
          userName: currentUser?.name || 'System',
          businessId: currentBusiness.id,
          action: 'USER_CREATED',
          details: `User baru ditambahkan: ${newUser.name} (${newUser.username}) - ${newUser.role}`,
          ipAddress: getSimulatedIP(),
          deviceId: get().deviceId,
          deviceName: get().deviceName,
          timestamp: now,
        };
        
        // Send verification email
        const verificationLink = `${window.location.origin}/verify?token=${verificationToken}`;
        sendEmail({
          to: newUser.email,
          subject: 'Verifikasi Email - WarungKu',
          body: `Halo ${newUser.name},\n\nAnda telah didaftarkan sebagai ${newUser.role === 'owner' ? 'Pemilik' : 'Kasir'} di ${currentBusiness.name}.\n\nKlik link berikut untuk verifikasi email dan aktivasi akun:\n${verificationLink}\n\nUsername: ${newUser.username}\nPassword: (yang diberikan oleh admin)\n\nLink ini berlaku selama 24 jam.\n\nSalam,\nTim WarungKu`
        });
        
        set({
          cloudData: {
            ...cloudData,
            users: [...cloudData.users, newUser],
            emailVerifications: [...cloudData.emailVerifications, emailVerification],
            auditLogs: [...cloudData.auditLogs, auditLog],
          },
        });
        
        return { success: true };
      },

      // Update user
      updateUser: (id, updates) => {
        const { cloudData, validateUsername, validateEmail, checkUsernameAvailable, checkEmailAvailable, currentUser, currentBusiness } = get();
        
        const user = cloudData.users.find(u => u.id === id);
        if (!user) {
          return { success: false, error: 'User tidak ditemukan' };
        }
        
        // Validate username if changed
        if (updates.username && updates.username !== user.username) {
          const usernameValidation = validateUsername(updates.username);
          if (!usernameValidation.valid) {
            return { success: false, error: usernameValidation.error };
          }
          if (!checkUsernameAvailable(updates.username, id)) {
            return { success: false, error: 'Username sudah digunakan' };
          }
        }
        
        // Validate email if changed
        if (updates.email && updates.email.toLowerCase() !== user.email.toLowerCase()) {
          const emailValidation = validateEmail(updates.email);
          if (!emailValidation.valid) {
            return { success: false, error: emailValidation.error };
          }
          if (!checkEmailAvailable(updates.email, id)) {
            return { success: false, error: 'Email sudah digunakan' };
          }
        }
        
        const now = new Date().toISOString();
        
        // Check if email changed - requires re-verification
        let needsReverification = false;
        let verificationToken: string | undefined;
        let emailVerification: EmailVerification | undefined;
        
        if (updates.email && updates.email.toLowerCase() !== user.email.toLowerCase()) {
          needsReverification = true;
          verificationToken = uuidv4();
          
          emailVerification = {
            id: uuidv4(),
            userId: id,
            email: updates.email.toLowerCase(),
            token: verificationToken,
            type: 'verification',
            createdAt: now,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            status: 'pending',
          };
        }
        
        const updatedUser: CloudUser = {
          ...user,
          ...updates,
          username: updates.username ? updates.username.toLowerCase() : user.username,
          email: updates.email ? updates.email.toLowerCase() : user.email,
          emailVerified: needsReverification ? false : user.emailVerified,
          emailVerificationToken: needsReverification ? verificationToken : user.emailVerificationToken,
          emailVerificationExpires: needsReverification ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : user.emailVerificationExpires,
          updatedAt: now,
        };
        
        // Add audit log
        const auditLog: AuditLog = {
          id: uuidv4(),
          userId: currentUser?.id || '',
          userName: currentUser?.name || 'System',
          businessId: currentBusiness?.id || user.businessId,
          action: 'USER_UPDATED',
          details: `User diupdate: ${updatedUser.name} (${updatedUser.username})`,
          ipAddress: getSimulatedIP(),
          deviceId: get().deviceId,
          deviceName: get().deviceName,
          timestamp: now,
        };
        
        set({
          cloudData: {
            ...cloudData,
            users: cloudData.users.map(u => u.id === id ? updatedUser : u),
            emailVerifications: emailVerification
              ? [...cloudData.emailVerifications, emailVerification]
              : cloudData.emailVerifications,
            auditLogs: [...cloudData.auditLogs, auditLog],
          },
          currentUser: currentUser?.id === id ? updatedUser : currentUser,
        });
        
        // Send verification email if email changed
        if (needsReverification && verificationToken) {
          const verificationLink = `${window.location.origin}/verify?token=${verificationToken}`;
          sendEmail({
            to: updatedUser.email,
            subject: 'Verifikasi Email Baru - WarungKu',
            body: `Halo ${updatedUser.name},\n\nEmail Anda telah diubah. Klik link berikut untuk verifikasi:\n${verificationLink}\n\nLink ini berlaku selama 24 jam.\n\nSalam,\nTim WarungKu`
          });
        }
        
        return { success: true };
      },

      // Delete user
      deleteUser: (id) => {
        const { cloudData, currentUser, currentBusiness } = get();
        
        const user = cloudData.users.find(u => u.id === id);
        if (!user) {
          return { success: false, error: 'User tidak ditemukan' };
        }
        
        // Cannot delete self
        if (currentUser?.id === id) {
          return { success: false, error: 'Tidak dapat menghapus akun sendiri' };
        }
        
        const now = new Date().toISOString();
        
        // Add audit log
        const auditLog: AuditLog = {
          id: uuidv4(),
          userId: currentUser?.id || '',
          userName: currentUser?.name || 'System',
          businessId: currentBusiness?.id || user.businessId,
          action: 'USER_DELETED',
          details: `User dihapus: ${user.name} (${user.username})`,
          ipAddress: getSimulatedIP(),
          deviceId: get().deviceId,
          deviceName: get().deviceName,
          timestamp: now,
        };
        
        // Deactivate all sessions
        set({
          cloudData: {
            ...cloudData,
            users: cloudData.users.filter(u => u.id !== id),
            sessions: cloudData.sessions.map(s =>
              s.userId === id ? { ...s, isActive: false } : s
            ),
            auditLogs: [...cloudData.auditLogs, auditLog],
          },
        });
        
        return { success: true };
      },

      // Get active sessions for current user
      getActiveSessions: () => {
        const { cloudData, currentUser, deviceId } = get();
        
        if (!currentUser) return [];
        
        return cloudData.sessions
          .filter(s => s.userId === currentUser.id && s.isActive)
          .map(s => ({
            ...s,
            isCurrentDevice: s.deviceId === deviceId,
          }))
          .sort((a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime());
      },

      // Refresh current session
      refreshSession: () => {
        const { cloudData, currentSession, currentUser } = get();
        
        if (currentSession && currentUser) {
          // Check if session has expired or user was deactivated
          if (new Date(currentSession.expiresAt).getTime() < Date.now() || !currentSession.isActive || !currentUser.isActive) {
            get().logout();
            return;
          }

          const now = new Date().toISOString();
          const updatedSession = {
            ...currentSession,
            lastActiveAt: now,
          };
          
          set({
            cloudData: {
              ...cloudData,
              sessions: cloudData.sessions.map(s =>
                s.id === currentSession.id ? updatedSession : s
              ),
            },
            currentSession: updatedSession,
          });
        }
      },

      // Get user by email
      getUserByEmail: (email) => {
        const { cloudData } = get();
        return cloudData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      },

      // Get user by username
      getUserByUsername: (username) => {
        const { cloudData } = get();
        return cloudData.users.find(u => u.username.toLowerCase() === username.toLowerCase());
      },

      // Check if email is registered
      isEmailRegistered: (email) => {
        const { cloudData } = get();
        return cloudData.users.some(u => u.email.toLowerCase() === email.toLowerCase());
      },

      // Check if username is registered
      isUsernameRegistered: (username) => {
        const { cloudData } = get();
        return cloudData.users.some(u => u.username.toLowerCase() === username.toLowerCase());
      },

      // Get users for current business
      getBusinessUsers: () => {
        const { cloudData, currentBusiness } = get();
        
        if (!currentBusiness) return [];
        
        return cloudData.users.filter(u => u.businessId === currentBusiness.id);
      },

      // Get login notifications
      getLoginNotifications: () => {
        const { cloudData, currentUser } = get();
        
        if (!currentUser) return [];
        
        return cloudData.loginNotifications
          .filter(n => n.userId === currentUser.id)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      },

      // Mark notification as read
      markNotificationRead: (notificationId: string) => {
        const { cloudData } = get();
        
        set({
          cloudData: {
            ...cloudData,
            loginNotifications: cloudData.loginNotifications.map(n =>
              n.id === notificationId ? { ...n, readAt: new Date().toISOString() } : n
            ),
          },
        });
      },

      // Get audit logs
      getAuditLogs: () => {
        const { cloudData, currentBusiness } = get();
        
        if (!currentBusiness) return [];
        
        return cloudData.auditLogs
          .filter(l => l.businessId === currentBusiness.id)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      },

      // Get email verifications
      getEmailVerifications: () => {
        const { cloudData, currentBusiness } = get();
        
        if (!currentBusiness) return [];
        
        const businessUserIds = cloudData.users
          .filter(u => u.businessId === currentBusiness.id)
          .map(u => u.id);
        
        return cloudData.emailVerifications
          .filter(v => businessUserIds.includes(v.userId))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },

      // Add audit log
      addAuditLog: (action: string, details: string) => {
        const { cloudData, currentUser, currentBusiness, deviceId, deviceName } = get();
        
        if (!currentUser || !currentBusiness) return;
        
        const auditLog: AuditLog = {
          id: uuidv4(),
          userId: currentUser.id,
          userName: currentUser.name,
          businessId: currentBusiness.id,
          action,
          details,
          ipAddress: getSimulatedIP(),
          deviceId,
          deviceName,
          timestamp: new Date().toISOString(),
        };
        
        set({
          cloudData: {
            ...cloudData,
            auditLogs: [...cloudData.auditLogs, auditLog],
          },
        });
      },

      // Update business info
      updateBusinessInfo: (updates) => {
        const { cloudData, currentBusiness } = get();
        
        if (!currentBusiness) return;
        
        const updatedBusiness = {
          ...currentBusiness,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        
        set({
          cloudData: {
            ...cloudData,
            businesses: cloudData.businesses.map(b =>
              b.id === currentBusiness.id ? updatedBusiness : b
            ),
          },
          currentBusiness: updatedBusiness,
        });
      },

      // Update business settings
      updateBusinessSettings: (settings) => {
        const { cloudData, currentBusiness } = get();
        
        if (!currentBusiness) return;
        
        const updatedBusiness = {
          ...currentBusiness,
          settings: {
            ...currentBusiness.settings,
            ...settings,
          },
          updatedAt: new Date().toISOString(),
        };
        
        set({
          cloudData: {
            ...cloudData,
            businesses: cloudData.businesses.map(b =>
              b.id === currentBusiness.id ? updatedBusiness : b
            ),
          },
          currentBusiness: updatedBusiness,
        });
      },

      // Update device info
      updateDeviceInfo: () => {
        set({
          deviceName: generateDeviceName(),
        });
      },

      // Initialize demo data
      initDemoData: () => {
        const { cloudData } = get();
        
        // Check if demo data already exists
        if (cloudData.users.some(u => u.username === 'demo_owner')) {
          return;
        }
        
        const now = new Date().toISOString();
        const businessId = uuidv4();
        const ownerId = uuidv4();
        const cashierId = uuidv4();
        
        const demoBusiness: CloudBusiness = {
          id: businessId,
          name: 'Warung Ayam Bakar Pak Demo',
          address: 'Jl. Demo No. 123, Jakarta',
          phone: '08123456789',
          settings: {
            lowStockThreshold: 5,
            whatsappNumber: '08123456789',
            currency: 'IDR',
            timezone: 'Asia/Jakarta',
          },
          createdAt: now,
          updatedAt: now,
        };
        
        const demoPassword = `Demo-${Math.random().toString(36).substring(2, 6)}-${Math.floor(1000 + Math.random() * 9000)}`;

        const demoOwner: CloudUser = {
          id: ownerId,
          businessId,
          username: 'demo_owner',
          name: 'Pak Demo (Owner)',
          email: 'owner@demo.com',
          password: demoPassword,
          role: 'owner',
          isActive: true,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        };
        
        const demoCashier: CloudUser = {
          id: cashierId,
          businessId,
          username: 'demo_kasir',
          name: 'Kasir Demo',
          email: 'kasir@demo.com',
          password: demoPassword,
          role: 'cashier',
          isActive: true,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        };
        
        set({
          cloudData: {
            ...cloudData,
            businesses: [...cloudData.businesses, demoBusiness],
            users: [...cloudData.users, demoOwner, demoCashier],
          },
        });
      },
    }),
    {
      name: 'warungku-auth-storage',
      version: 2,
    }
  )
);

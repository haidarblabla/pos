import { useState, useEffect } from 'react';
import { Store, Eye, EyeOff, ArrowLeft, ArrowRight, Check, Mail, AlertCircle, RefreshCw, Monitor, Smartphone, Tablet, Shield, Users } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useStore } from '../store';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';

type Tab = 'signin' | 'signup';
type SignUpStep = 1 | 2 | 3;

export default function Login() {
  const [tab, setTab] = useState<Tab>('signin');
  const [signUpStep, setSignUpStep] = useState<SignUpStep>(1);
  
  // Sign In
  const [loginInput, setLoginInput] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  
  // Sign Up
  const [businessName, setBusinessName] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [signUpError, setSignUpError] = useState('');
  const [signUpLoading, setSignUpLoading] = useState(false);
  
  // Verification
  const [showVerification, setShowVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  
  const [verificationInProgress, setVerificationInProgress] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{success: boolean, message?: string} | null>(null);

  // Password Reset
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resetError, setResetError] = useState('');

  const [resetToken, setResetToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetActionLoading, setResetActionLoading] = useState(false);
  const [resetActionResult, setResetActionResult] = useState<{success: boolean, message?: string} | null>(null);
  
  // Real-time validation
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'medium' | 'strong' | null>(null);
  
  // Demo accounts visibility
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);
  
  const { 
    login, 
    register, 
    cloudData,
    pendingVerificationEmail,
    resendVerification,
    requestPasswordReset,
    validateUsername,
    validatePassword,
    validateEmail,
    checkUsernameAvailable,
    checkEmailAvailable,
    initDemoData,
    deviceName,
    verifyEmail,
    resetPassword,
  } = useAuthStore();
  
  const { initializeDemo } = useStore();

  // Initialize demo data on mount and check URL params
  useEffect(() => {
    initDemoData();

    // Check for tokens in URL
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (token) {
      if (window.location.pathname === '/verify') {
        setVerificationInProgress(true);
        // Clean URL
        window.history.replaceState({}, document.title, '/');

        setTimeout(() => {
          const result = verifyEmail(token);
          setVerificationResult({
            success: result.success,
            message: result.success ? 'Email berhasil diverifikasi! Silakan login.' : result.error
          });
          setVerificationInProgress(false);
        }, 800);
      } else if (window.location.pathname === '/reset-password') {
        setResetToken(token);
        // Clean URL
        window.history.replaceState({}, document.title, '/');
      }
    }
  }, [initDemoData, verifyEmail]);

  // Check pending verification
  useEffect(() => {
    if (pendingVerificationEmail) {
      setVerificationEmail(pendingVerificationEmail);
      setShowVerification(true);
    }
  }, [pendingVerificationEmail]);

  // Real-time username validation
  useEffect(() => {
    if (username.length >= 4) {
      const validation = validateUsername(username);
      if (!validation.valid) {
        setUsernameError(validation.error || '');
        setUsernameAvailable(null);
      } else {
        setUsernameError('');
        setUsernameAvailable(checkUsernameAvailable(username));
      }
    } else if (username.length > 0) {
      setUsernameError('Username minimal 4 karakter');
      setUsernameAvailable(null);
    } else {
      setUsernameError('');
      setUsernameAvailable(null);
    }
  }, [username, validateUsername, checkUsernameAvailable]);

  // Real-time email validation
  useEffect(() => {
    if (email.length > 0) {
      const validation = validateEmail(email);
      if (!validation.valid) {
        setEmailError(validation.error || '');
        setEmailAvailable(null);
      } else {
        setEmailError('');
        setEmailAvailable(checkEmailAvailable(email));
      }
    } else {
      setEmailError('');
      setEmailAvailable(null);
    }
  }, [email, validateEmail, checkEmailAvailable]);

  // Password strength check
  useEffect(() => {
    if (password.length === 0) {
      setPasswordStrength(null);
      return;
    }
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    if (strength <= 2) setPasswordStrength('weak');
    else if (strength <= 3) setPasswordStrength('medium');
    else setPasswordStrength('strong');
  }, [password]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = login(loginInput, loginPassword);
    
    if (!result.success) {
      setLoginError(result.error || 'Login gagal');
      if (result.requiresVerification) {
        setVerificationEmail(loginInput);
        setShowVerification(true);
      }
    } else {
      // Initialize demo business data if needed
      initializeDemo();
    }
    
    setLoginLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError('');
    
    // Step 1 validation
    if (signUpStep === 1) {
      if (!businessName.trim()) {
        setSignUpError('Nama usaha harus diisi');
        return;
      }
      setSignUpStep(2);
      return;
    }
    
    // Step 2 validation
    if (signUpStep === 2) {
      if (!ownerName.trim()) {
        setSignUpError('Nama pemilik harus diisi');
        return;
      }
      
      const usernameValidation = validateUsername(username);
      if (!usernameValidation.valid) {
        setSignUpError(usernameValidation.error || 'Username tidak valid');
        return;
      }
      
      if (!checkUsernameAvailable(username)) {
        setSignUpError('Username sudah digunakan');
        return;
      }
      
      const emailValidation = validateEmail(email);
      if (!emailValidation.valid) {
        setSignUpError(emailValidation.error || 'Email tidak valid');
        return;
      }
      
      if (!checkEmailAvailable(email)) {
        setSignUpError('Email sudah terdaftar');
        return;
      }
      
      setSignUpStep(3);
      return;
    }
    
    // Step 3 - Final submission
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      setSignUpError(passwordValidation.error || 'Password tidak valid');
      return;
    }
    
    if (password !== confirmPassword) {
      setSignUpError('Konfirmasi password tidak cocok');
      return;
    }
    
    if (!agreeTerms) {
      setSignUpError('Anda harus menyetujui syarat dan ketentuan');
      return;
    }
    
    setSignUpLoading(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const result = register({
      businessName,
      businessAddress,
      businessPhone,
      ownerName,
      username,
      email,
      password,
    });
    
    if (!result.success) {
      setSignUpError(result.error || 'Pendaftaran gagal');
    } else {
      setVerificationEmail(email);
      setShowVerification(true);
    }
    
    setSignUpLoading(false);
  };

  const handleResendVerification = async () => {
    setResendLoading(true);
    setResendSuccess(false);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = resendVerification(verificationEmail);
    
    if (result.success) {
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 5000);
    }
    
    setResendLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = requestPasswordReset(resetEmail);
    
    if (result.success) {
      setResetSuccess(true);
    } else {
      setResetError(result.error || 'Gagal mengirim email reset');
    }
    
    setResetLoading(false);
  };

  const handleStartDemo = () => {
    // Call initDemoData directly from store to ensure it's initialized
    useAuthStore.getState().initDemoData();
    initializeDemo();

    // Get the latest cloudData from store to avoid stale state from hook
    const latestCloudData = useAuthStore.getState().cloudData;
    const demoUser = latestCloudData.users.find(u => u.username === 'demo_owner');
    const demoPassword = demoUser?.password || '';

    setLoginInput('demo_owner');
    setLoginPassword(demoPassword);
    setTimeout(() => {
      login('demo_owner', demoPassword);
    }, 100);
  };

  const handlePerformResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken) return;

    setResetActionResult(null);

    if (newPassword !== confirmNewPassword) {
      setResetActionResult({ success: false, message: 'Konfirmasi password tidak cocok' });
      return;
    }

    setResetActionLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    const result = resetPassword(resetToken, newPassword);
    setResetActionResult({
      success: result.success,
      message: result.success ? 'Password berhasil direset! Silakan login.' : result.error
    });
    setResetActionLoading(false);
  };

  const registeredUsers = cloudData.users.filter(u => u.emailVerified);

  // Email Verification Process Screen (from Link)
  if (verificationInProgress || verificationResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            {verificationInProgress ? (
              <>
                <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Memverifikasi Email...</h2>
                <p className="text-slate-600">Mohon tunggu sebentar.</p>
              </>
            ) : verificationResult?.success ? (
              <>
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Verifikasi Berhasil</h2>
                <p className="text-slate-600 mb-6">{verificationResult.message}</p>
                <Button onClick={() => setVerificationResult(null)} className="w-full">
                  Kembali ke Login
                </Button>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Verifikasi Gagal</h2>
                <p className="text-slate-600 mb-6">{verificationResult?.message}</p>
                <Button onClick={() => setVerificationResult(null)} className="w-full">
                  Kembali ke Login
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Reset Password Action Screen (from Link)
  if (resetToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Buat Password Baru</h2>
              <p className="text-slate-600 mt-2">Masukkan password baru Anda.</p>
            </div>

            {resetActionResult?.success ? (
              <div className="text-center">
                <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-700 mb-6">
                  {resetActionResult.message}
                </div>
                <Button onClick={() => { setResetToken(null); setResetActionResult(null); }} className="w-full">
                  Kembali ke Login
                </Button>
              </div>
            ) : (
              <form onSubmit={handlePerformResetPassword} className="space-y-4">
                {resetActionResult && !resetActionResult.success && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{resetActionResult.message}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password Baru</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 karakter"
                      className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-200 outline-none transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Konfirmasi Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Ulangi password"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-200 outline-none transition-all"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={resetActionLoading}>
                  {resetActionLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Menyimpan...
                    </span>
                  ) : 'Simpan Password Baru'}
                </Button>

                <Button type="button" variant="outline" onClick={() => setResetToken(null)} className="w-full mt-2">
                  Batal
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Forgot Password Modal
  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <button
              onClick={() => {
                setShowForgotPassword(false);
                setResetSuccess(false);
                setResetError('');
              }}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-800 mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Reset Password</h2>
              <p className="text-slate-600 mt-2">
                Masukkan email Anda untuk menerima link reset password
              </p>
            </div>
            
            {resetSuccess ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">Email Terkirim</h3>
                <p className="text-slate-600 mb-6">
                  Cek inbox email <span className="font-medium">{resetEmail}</span> untuk link reset password.
                </p>
                <p className="text-sm text-slate-500 mb-4">
                  Link berlaku selama 1 jam.
                </p>
                <Button
                  onClick={() => {
                    setShowForgotPassword(false);
                    setResetSuccess(false);
                  }}
                >
                  Kembali ke Login
                </Button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                {resetError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {resetError}
                  </div>
                )}
                
                <Input
                  label="Email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Masukkan email Anda"
                  required
                />
                
                <Button type="submit" className="w-full" disabled={resetLoading}>
                  {resetLoading ? 'Mengirim...' : 'Kirim Link Reset'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Email Verification Screen
  if (showVerification) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <button
              onClick={() => setShowVerification(false)}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-800 mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-amber-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Verifikasi Email</h2>
              <p className="text-slate-600 mt-2">
                Kami telah mengirim link verifikasi ke:
              </p>
              <p className="font-semibold text-slate-800 mt-1">{verificationEmail}</p>
            </div>
            
            <div className="bg-slate-50 rounded-xl p-4 mb-6">
              <h3 className="font-medium text-slate-700 mb-2">Langkah selanjutnya:</h3>
              <ol className="text-sm text-slate-600 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs font-medium shrink-0">1</span>
                  <span>Buka inbox email Anda</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs font-medium shrink-0">2</span>
                  <span>Klik link verifikasi dalam email</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs font-medium shrink-0">3</span>
                  <span>Kembali ke halaman ini dan login</span>
                </li>
              </ol>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-slate-500 mb-3">Tidak menerima email?</p>
              
              {resendSuccess ? (
                <div className="flex items-center justify-center gap-2 text-green-600">
                  <Check className="w-4 h-4" />
                  <span>Email verifikasi terkirim!</span>
                </div>
              ) : (
                <Button
                  variant="outline"
                  onClick={handleResendVerification}
                  disabled={resendLoading}
                  className="gap-2"
                >
                  {resendLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Kirim Ulang Email
                    </>
                  )}
                </Button>
              )}
            </div>
            
            <div className="mt-8 pt-6 border-t">
              <p className="text-sm text-slate-500 text-center mb-4">
                Untuk demo, email sudah otomatis terverifikasi
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setShowVerification(false);
                  setTab('signin');
                }}
                className="w-full"
              >
                Kembali ke Login
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl shadow-lg mb-4">
            <Store className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800">WarungKu</h1>
          <p className="text-slate-600 mt-1">Sistem Kasir & Manajemen Usaha</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b">
            <button
              onClick={() => {
                setTab('signin');
                setSignUpStep(1);
                setSignUpError('');
              }}
              className={`flex-1 py-4 text-center font-medium transition-colors ${
                tab === 'signin'
                  ? 'text-slate-800 border-b-2 border-slate-800'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Masuk
            </button>
            <button
              onClick={() => {
                setTab('signup');
                setLoginError('');
              }}
              className={`flex-1 py-4 text-center font-medium transition-colors ${
                tab === 'signup'
                  ? 'text-slate-800 border-b-2 border-slate-800'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Daftar
            </button>
          </div>

          <div className="p-6">
            {/* Sign In Form */}
            {tab === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                {loginError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Username atau Email
                  </label>
                  <input
                    type="text"
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    placeholder="Masukkan username atau email"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-200 outline-none transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Masukkan password"
                      className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-200 outline-none transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-slate-800 focus:ring-slate-500"
                    />
                    <span className="text-sm text-slate-600">Ingat saya</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm text-slate-600 hover:text-slate-800"
                  >
                    Lupa password?
                  </button>
                </div>

                <Button type="submit" className="w-full py-3" disabled={loginLoading}>
                  {loginLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Memproses...
                    </span>
                  ) : (
                    'Masuk'
                  )}
                </Button>
              </form>
            )}

            {/* Sign Up Form */}
            {tab === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-4">
                {/* Progress Steps */}
                <div className="flex items-center justify-between mb-6">
                  {[1, 2, 3].map((step) => (
                    <div key={step} className="flex items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          signUpStep >= step
                            ? 'bg-slate-800 text-white'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {signUpStep > step ? <Check className="w-4 h-4" /> : step}
                      </div>
                      {step < 3 && (
                        <div
                          className={`w-16 h-1 mx-2 rounded ${
                            signUpStep > step ? 'bg-slate-800' : 'bg-slate-100'
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {signUpError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{signUpError}</span>
                  </div>
                )}

                {/* Step 1: Business Info */}
                {signUpStep === 1 && (
                  <>
                    <div className="text-center mb-4">
                      <h3 className="font-semibold text-slate-800">Informasi Usaha</h3>
                      <p className="text-sm text-slate-500">Langkah 1 dari 3</p>
                    </div>
                    
                    <Input
                      label="Nama Usaha"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Contoh: Warung Ayam Bakar Pak Budi"
                      required
                    />
                    
                    <Textarea
                      label="Alamat (Opsional)"
                      value={businessAddress}
                      onChange={(e) => setBusinessAddress(e.target.value)}
                      placeholder="Alamat lengkap usaha Anda"
                      rows={2}
                    />
                    
                    <Input
                      label="No. Telepon/WhatsApp (Opsional)"
                      type="tel"
                      value={businessPhone}
                      onChange={(e) => setBusinessPhone(e.target.value)}
                      placeholder="08123456789"
                    />
                  </>
                )}

                {/* Step 2: Account Info */}
                {signUpStep === 2 && (
                  <>
                    <div className="text-center mb-4">
                      <h3 className="font-semibold text-slate-800">Informasi Akun</h3>
                      <p className="text-sm text-slate-500">Langkah 2 dari 3</p>
                    </div>
                    
                    <Input
                      label="Nama Lengkap"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      required
                    />
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Username
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                          placeholder="username_anda"
                          className={`w-full px-4 py-3 pr-12 rounded-xl border outline-none transition-all ${
                            usernameError
                              ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                              : usernameAvailable === true
                              ? 'border-green-300 focus:border-green-400 focus:ring-green-200'
                              : usernameAvailable === false
                              ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                              : 'border-slate-200 focus:border-slate-400 focus:ring-slate-200'
                          } focus:ring-2`}
                          required
                        />
                        {username.length >= 4 && (
                          <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            {usernameAvailable === true && (
                              <Check className="w-5 h-5 text-green-500" />
                            )}
                            {usernameAvailable === false && (
                              <AlertCircle className="w-5 h-5 text-red-500" />
                            )}
                          </div>
                        )}
                      </div>
                      {usernameError && (
                        <p className="text-xs text-red-500 mt-1">{usernameError}</p>
                      )}
                      {usernameAvailable === false && !usernameError && (
                        <p className="text-xs text-red-500 mt-1">Username sudah digunakan</p>
                      )}
                      {usernameAvailable === true && (
                        <p className="text-xs text-green-500 mt-1">Username tersedia</p>
                      )}
                      <p className="text-xs text-slate-400 mt-1">
                        Huruf kecil, angka, dan underscore. Min 4 karakter.
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Email
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="email@contoh.com"
                          className={`w-full px-4 py-3 pr-12 rounded-xl border outline-none transition-all ${
                            emailError
                              ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                              : emailAvailable === true
                              ? 'border-green-300 focus:border-green-400 focus:ring-green-200'
                              : emailAvailable === false
                              ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                              : 'border-slate-200 focus:border-slate-400 focus:ring-slate-200'
                          } focus:ring-2`}
                          required
                        />
                        {email.length > 0 && !emailError && (
                          <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            {emailAvailable === true && (
                              <Check className="w-5 h-5 text-green-500" />
                            )}
                            {emailAvailable === false && (
                              <AlertCircle className="w-5 h-5 text-red-500" />
                            )}
                          </div>
                        )}
                      </div>
                      {emailError && (
                        <p className="text-xs text-red-500 mt-1">{emailError}</p>
                      )}
                      {emailAvailable === false && !emailError && (
                        <p className="text-xs text-red-500 mt-1">Email sudah terdaftar</p>
                      )}
                    </div>
                  </>
                )}

                {/* Step 3: Password */}
                {signUpStep === 3 && (
                  <>
                    <div className="text-center mb-4">
                      <h3 className="font-semibold text-slate-800">Buat Password</h3>
                      <p className="text-sm text-slate-500">Langkah 3 dari 3</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showSignUpPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min 8 karakter"
                          className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-200 outline-none transition-all"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showSignUpPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {/* Password Strength */}
                      {passwordStrength && (
                        <div className="mt-2">
                          <div className="flex gap-1 mb-1">
                            <div className={`h-1 flex-1 rounded ${
                              passwordStrength === 'weak' ? 'bg-red-400' :
                              passwordStrength === 'medium' ? 'bg-amber-400' : 'bg-green-400'
                            }`} />
                            <div className={`h-1 flex-1 rounded ${
                              passwordStrength === 'medium' ? 'bg-amber-400' :
                              passwordStrength === 'strong' ? 'bg-green-400' : 'bg-slate-200'
                            }`} />
                            <div className={`h-1 flex-1 rounded ${
                              passwordStrength === 'strong' ? 'bg-green-400' : 'bg-slate-200'
                            }`} />
                          </div>
                          <p className={`text-xs ${
                            passwordStrength === 'weak' ? 'text-red-500' :
                            passwordStrength === 'medium' ? 'text-amber-500' : 'text-green-500'
                          }`}>
                            {passwordStrength === 'weak' ? 'Password lemah' :
                             passwordStrength === 'medium' ? 'Password cukup' : 'Password kuat'}
                          </p>
                        </div>
                      )}
                      <p className="text-xs text-slate-400 mt-1">
                        Min 8 karakter, huruf besar, huruf kecil, dan angka
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Konfirmasi Password
                      </label>
                      <div className="relative">
                        <input
                          type={showSignUpPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Ulangi password"
                          className={`w-full px-4 py-3 rounded-xl border outline-none transition-all focus:ring-2 ${
                            confirmPassword && password !== confirmPassword
                              ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                              : confirmPassword && password === confirmPassword
                              ? 'border-green-300 focus:border-green-400 focus:ring-green-200'
                              : 'border-slate-200 focus:border-slate-400 focus:ring-slate-200'
                          }`}
                          required
                        />
                        {confirmPassword && (
                          <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            {password === confirmPassword ? (
                              <Check className="w-5 h-5 text-green-500" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-red-500" />
                            )}
                          </div>
                        )}
                      </div>
                      {confirmPassword && password !== confirmPassword && (
                        <p className="text-xs text-red-500 mt-1">Password tidak cocok</p>
                      )}
                    </div>
                    
                    <label className="flex items-start gap-3 cursor-pointer p-3 bg-slate-50 rounded-xl">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded border-slate-300 text-slate-800 focus:ring-slate-500"
                      />
                      <span className="text-sm text-slate-600">
                        Saya menyetujui <a href="#" className="text-slate-800 underline">Syarat dan Ketentuan</a> serta <a href="#" className="text-slate-800 underline">Kebijakan Privasi</a>
                      </span>
                    </label>
                  </>
                )}

                {/* Navigation Buttons */}
                <div className="flex gap-3 pt-2">
                  {signUpStep > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSignUpStep((s) => (s - 1) as SignUpStep)}
                      className="flex-1"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Kembali
                    </Button>
                  )}
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={signUpLoading}
                  >
                    {signUpLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Mendaftar...
                      </span>
                    ) : signUpStep < 3 ? (
                      <>
                        Lanjut
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    ) : (
                      'Daftar Sekarang'
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Demo Mode & Registered Accounts */}
        <div className="mt-6 space-y-4">
          {/* Multi-Device Info */}
          <div className="bg-white/80 backdrop-blur rounded-xl p-4 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center">
                  <Smartphone className="w-4 h-4 text-slate-600" />
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center">
                  <Tablet className="w-4 h-4 text-slate-600" />
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center">
                  <Monitor className="w-4 h-4 text-slate-600" />
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700">Multi-Device Support</p>
                <p className="text-xs text-slate-500">1 akun, banyak perangkat, data tersinkron</p>
              </div>
            </div>
          </div>

          {/* Demo Mode */}
          <div className="bg-white rounded-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-slate-700">Mode Demo</h3>
              <Button size="sm" onClick={handleStartDemo}>
                Mulai Demo
              </Button>
            </div>
            <p className="text-sm text-slate-500">
              Coba semua fitur dengan akun demo. Data akan disimpan lokal.
            </p>
          </div>

          {/* Registered Accounts */}
          {registeredUsers.length > 0 && (
            <div className="bg-white rounded-xl p-4 border border-slate-200">
              <button
                onClick={() => setShowDemoAccounts(!showDemoAccounts)}
                className="w-full flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-500" />
                  <span className="font-medium text-slate-700">Akun Terdaftar</span>
                  <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-600">
                    {registeredUsers.length}
                  </span>
                </div>
                <ArrowRight className={`w-4 h-4 text-slate-400 transition-transform ${showDemoAccounts ? 'rotate-90' : ''}`} />
              </button>
              
              {showDemoAccounts && (
                <div className="mt-4 space-y-2">
                  {registeredUsers.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        setLoginInput(user.username);
                        setTab('signin');
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors text-left"
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                        <span className="text-sm font-medium text-slate-600">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-700 truncate">{user.name}</p>
                        <p className="text-xs text-slate-500">@{user.username}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        user.role === 'owner' 
                          ? 'bg-amber-100 text-amber-700' 
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {user.role === 'owner' ? 'Pemilik' : 'Kasir'}
                      </span>
                    </button>
                  ))}
                  <p className="text-xs text-slate-400 text-center pt-2">
                    Klik untuk auto-fill username. Password demo: {cloudData.users.find(u => u.username === 'demo_owner')?.password || '(Gunakan tombol Mulai Demo)'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Device Info */}
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <Shield className="w-3 h-3" />
            <span>Perangkat: {deviceName}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

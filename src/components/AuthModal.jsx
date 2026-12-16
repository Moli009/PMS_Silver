import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  Sparkles,
  CheckCircle2,
  Gift,
  Package,
  ArrowRight,
  LogOut,
  ShieldCheck,
  Award,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft
} from 'lucide-react';

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onLogout
}) {
  const [mode, setMode] = useState('otp'); // 'otp' | 'email'
  const [step, setStep] = useState('input'); // 'input' | 'verify'
  const [passwordSubMode, setPasswordSubMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [resetStep, setResetStep] = useState('request'); // 'request' | 'verify'

  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [token, setToken] = useState('');
  const [expiresAt, setExpiresAt] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!fullName || !fullName.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!phoneNumber || phoneNumber.length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address to receive your verification code');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), fullName: fullName.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.needsConfig) {
          setError(
            'Email sender (pmsdhampur25@gmail.com) requires Google App Password. Please set GMAIL_APP_PASSWORD in Vercel settings.'
          );
        } else {
          setError(data.error || 'Failed to dispatch email. Please try again.');
        }
        setIsLoading(false);
        return;
      }

      setToken(data.token);
      setExpiresAt(data.expiresAt);
      setStep('verify');
      setOtp('');
      setIsLoading(false);
    } catch (err) {
      console.error('Send OTP fetch error:', err);
      setError('Could not connect to the email server. Please check your network and try again.');
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.trim().length < 4) {
      setError('Please enter the verification code sent to your email');
      return;
    }
    setError('');
    setIsVerifying(true);

    try {
      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
          token,
          expiresAt,
          fullName: fullName.trim(),
          phone: `+91 ${phoneNumber}`
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.needsDbConfig) {
          setError('MongoDB is not connected yet. Please add MONGODB_URI in Vercel Environment Variables.');
        } else {
          setError(data.error || 'Incorrect or expired verification code. Please check your inbox.');
        }
        setIsVerifying(false);
        return;
      }

      const user = data.user || {
        name: fullName.trim() || email.split('@')[0],
        phone: `+91 ${phoneNumber}`,
        email: email.trim(),
        points: 250,
        joinedDate: 'Member'
      };
      onLogin(user);
      onClose();
      setIsVerifying(false);
    } catch (err) {
      console.error('Verify OTP error:', err);
      setError('Verification service unavailable. Please try again.');
      setIsVerifying(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (passwordSubMode === 'register') {
      if (!fullName || !fullName.trim()) {
        setError('Please enter your full name');
        return;
      }
      if (!phoneNumber || phoneNumber.length < 10) {
        setError('Please enter a valid 10-digit mobile number');
        return;
      }
    }
    if (!password || password.length < 4) {
      setError('Password must be at least 4 characters long');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: passwordSubMode === 'register' ? 'register' : 'login',
          email: email.trim(),
          password,
          fullName: passwordSubMode === 'register' ? fullName.trim() : '',
          phone: passwordSubMode === 'register' && phoneNumber ? `+91 ${phoneNumber}` : ''
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.needsDbConfig) {
          setError('MongoDB is not connected yet. Please add MONGODB_URI in Vercel Environment Variables.');
        } else {
          setError(data.error || 'Sign in failed. Please check your details.');
        }
        setIsLoading(false);
        return;
      }

      onLogin(data.user);
      onClose();
      setIsLoading(false);
    } catch (err) {
      console.error('Password login error:', err);
      setError('Unable to reach authentication server. Please try again.');
      setIsLoading(false);
    }
  };

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please enter your registered email address');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), purpose: 'reset' })
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Could not send reset code.');
        setIsLoading(false);
        return;
      }

      setToken(data.token);
      setExpiresAt(data.expiresAt);
      setOtp('');
      setNewPassword('');
      setResetStep('verify');
      setIsLoading(false);
    } catch {
      setError('Could not connect to email server.');
      setIsLoading(false);
    }
  };

  const handleConfirmResetPassword = async (e) => {
    e.preventDefault();
    if (!otp || otp.trim().length < 4) {
      setError('Please enter the 6-digit code sent to your email');
      return;
    }
    if (!newPassword || newPassword.length < 4) {
      setError('New password must be at least 4 characters long');
      return;
    }
    setError('');
    setIsVerifying(true);

    try {
      const response = await fetch('/api/auth-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset_password',
          email: email.trim(),
          otp: otp.trim(),
          token,
          expiresAt,
          newPassword
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Could not reset password.');
        setIsVerifying(false);
        return;
      }

      onLogin(data.user);
      onClose();
      setIsVerifying(false);
    } catch {
      setError('Unable to reset password right now. Please try again.');
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4 text-center">
        <div className="w-full max-w-md transform overflow-hidden rounded-3xl bg-white text-left align-middle shadow-2xl transition-all relative border border-stone-200">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-slate-600 flex items-center justify-center transition"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          {/* IF USER IS ALREADY LOGGED IN: SHOW PROFILE VIEW */}
          {currentUser ? (
            <div className="p-6 sm:p-7">
              <div className="flex items-center space-x-3.5 pb-5 border-b border-stone-200">
                <div className="w-14 h-14 rounded-full bg-slate-900 text-amber-300 flex items-center justify-center font-serif text-2xl font-bold border-2 border-amber-400 shadow-md">
                  {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <h3 className="font-serif font-bold text-lg text-slate-900">
                      {currentUser.name}
                    </h3>
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  </div>
                  {currentUser.email && (
                    <p className="text-xs text-slate-500">{currentUser.email}</p>
                  )}
                  {currentUser.phone && (
                    <p className="text-xs text-slate-600 font-medium">{currentUser.phone}</p>
                  )}
                  <span className="inline-block mt-1 text-[10px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-200">
                    PMS Silver Club Privileged
                  </span>
                </div>
              </div>

              <div className="my-5 p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-stone-900 text-white shadow-lg relative overflow-hidden">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-amber-300 uppercase tracking-widest font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Silver Rewards
                    </span>
                    <p className="font-serif text-2xl font-bold mt-1 text-white">
                      {currentUser.points} Coins
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Worth ₹{currentUser.points} on your next order
                    </p>
                  </div>
                  <Award className="w-8 h-8 text-amber-400 opacity-80" />
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
                  <Package className="w-3.5 h-3.5 text-amber-600" />
                  <span>Recent Orders</span>
                </h4>

                <div className="bg-stone-50 border border-stone-200 p-3 rounded-2xl text-xs space-y-1.5">
                  <div className="flex justify-between items-center font-medium">
                    <span className="text-slate-900 font-semibold">Order #PMS-84920</span>
                    <span className="text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      In Transit 🚚
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px]">
                    Solitaire Sparkle Ring • ₹1,899 • Free Express Delivery
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                <button
                  onClick={onClose}
                  className="text-xs text-slate-600 hover:text-slate-900 underline font-medium"
                >
                  Continue Shopping
                </button>

                <button
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="flex items-center space-x-1.5 text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 rounded-xl font-semibold transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            /* IF LOGGED OUT: SHOW SIGN IN / REGISTER FORM */
            <div>
              {/* Top Luxury Banner */}
              <div className="bg-gradient-to-r from-slate-900 to-stone-900 text-white p-6 relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <img
                    src="/pms-logo.png"
                    alt="PMS Silver Trend"
                    className="w-12 h-12 rounded-full object-cover shadow-md border-2 border-amber-400/60 shrink-0"
                  />
                  <div className="flex items-center space-x-1.5 text-amber-300 text-[11px] font-semibold uppercase tracking-wider bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
                    <Gift className="w-3.5 h-3.5 text-amber-400" />
                    <span>₹200 Welcome Gift</span>
                  </div>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold">
                  Sign In to PMS Silver Trend
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Lala Pradeep Kumar Mohit Agarwal Saraf • 925 Hallmark Privileges
                </p>
              </div>

              {/* Mode Toggle: Email OTP vs Password */}
              <div className="px-6 pt-4 flex border-b border-stone-100 text-xs font-semibold">
                <button
                  onClick={() => {
                    setMode('otp');
                    setStep('input');
                    setError('');
                  }}
                  className={`flex-1 pb-3 text-center transition border-b-2 ${
                    mode === 'otp'
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-600" />
                    <span>Instant Email OTP</span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setMode('email');
                    setError('');
                  }}
                  className={`flex-1 pb-3 text-center transition border-b-2 ${
                    mode === 'email'
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Password Login</span>
                  </div>
                </button>
              </div>

              {/* Form Content */}
              <div className="p-6 space-y-4">
                {error && (
                  <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                    {error}
                  </div>
                )}

                {/* EMAIL OTP FLOW */}
                {mode === 'otp' && (
                  <>
                    {step === 'input' ? (
                      <form onSubmit={handleSendOtp} className="space-y-3.5">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Your Name
                          </label>
                          <input
                            required
                            type="text"
                            placeholder="e.g. Ananya Sharma"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full text-xs p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Phone Number
                          </label>
                          <div className="flex">
                            <span className="inline-flex items-center px-3 text-xs bg-stone-100 border border-r-0 border-stone-300 rounded-l-xl text-slate-600 font-semibold">
                              +91
                            </span>
                            <input
                              required
                              type="tel"
                              maxLength={10}
                              placeholder="98765 43210"
                              value={phoneNumber}
                              onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                              className="w-full text-xs p-2.5 rounded-r-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Email Address
                          </label>
                          <div className="relative">
                            <input
                              required
                              type="email"
                              placeholder="you@example.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="w-full text-xs p-2.5 pl-9 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                            />
                            <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          </div>
                          <div className="mt-2 p-2.5 bg-amber-50/80 border border-amber-200/80 rounded-xl text-[11px] text-amber-950 flex items-start space-x-2">
                            <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <span>
                              OTP will be sent to this email from <strong>pmsdhampur25@gmail.com</strong>
                            </span>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoading}
                          className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-semibold text-xs sm:text-sm py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                              <span>Sending email from pmsdhampur25@gmail.com...</span>
                            </>
                          ) : (
                            <>
                              <span>Get OTP on Email</span>
                              <ArrowRight className="w-4 h-4 text-amber-300" />
                            </>
                          )}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                        <div className="text-center pb-1">
                          <div className="inline-flex items-center space-x-1.5 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-2.5 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>OTP dispatched from pmsdhampur25@gmail.com</span>
                          </div>
                          <p className="text-xs text-slate-600">
                            Enter the 6-digit verification code sent to:
                          </p>
                          <p className="text-xs font-bold text-slate-900 mt-0.5">
                            {email}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            (Be sure to check your spam/junk folder if not in inbox)
                          </p>
                        </div>

                        <div>
                          <input
                            type="text"
                            maxLength={6}
                            required
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            placeholder="Enter 6-digit OTP"
                            className="w-full text-center tracking-[0.4em] text-xl font-bold p-3 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900 bg-stone-50"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isVerifying}
                          className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-semibold text-xs sm:text-sm py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                        >
                          {isVerifying ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                              <span>Verifying Code...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              <span>Verify & Sign In</span>
                            </>
                          )}
                        </button>

                        <div className="flex items-center justify-between text-xs pt-1">
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={isLoading}
                            className="text-amber-800 hover:text-amber-900 font-semibold underline flex items-center space-x-1"
                          >
                            <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                            <span>Resend Code</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setStep('input')}
                            className="text-slate-500 hover:text-slate-800 underline"
                          >
                            Change Email
                          </button>
                        </div>
                      </form>
                    )}
                  </>
                )}

                {/* EMAIL / PASSWORD FLOW (Sign In / Create Account / Forgot Password) */}
                {mode === 'email' && (
                  <>
                    {/* Sub-mode switcher: Sign In vs Create Account */}
                    {passwordSubMode !== 'forgot' && (
                      <div className="grid grid-cols-2 gap-1.5 p-1 bg-stone-100 rounded-xl text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => {
                            setPasswordSubMode('login');
                            setError('');
                          }}
                          className={`py-1.5 rounded-lg transition ${
                            passwordSubMode === 'login'
                              ? 'bg-white text-slate-900 shadow-2xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPasswordSubMode('register');
                            setError('');
                          }}
                          className={`py-1.5 rounded-lg transition ${
                            passwordSubMode === 'register'
                              ? 'bg-white text-slate-900 shadow-2xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Create Account
                        </button>
                      </div>
                    )}

                    {/* SIGN IN OR CREATE ACCOUNT FORM */}
                    {passwordSubMode !== 'forgot' ? (
                      <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                        {passwordSubMode === 'register' && (
                          <>
                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                              <input
                                required
                                type="text"
                                placeholder="Ananya Sharma"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full text-xs p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                              <div className="flex">
                                <span className="inline-flex items-center px-3 text-xs bg-stone-100 border border-r-0 border-stone-300 rounded-l-xl text-slate-600 font-semibold">
                                  +91
                                </span>
                                <input
                                  required
                                  type="tel"
                                  maxLength={10}
                                  placeholder="98765 43210"
                                  value={phoneNumber}
                                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                                  className="w-full text-xs p-2.5 rounded-r-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                                />
                              </div>
                            </div>
                          </>
                        )}

                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
                          <div className="relative">
                            <input
                              required
                              type="email"
                              placeholder="you@example.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="w-full text-xs p-2.5 pl-9 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                            />
                            <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-medium text-slate-700">Password</label>
                            {passwordSubMode === 'login' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPasswordSubMode('forgot');
                                  setResetStep('request');
                                  setError('');
                                }}
                                className="text-[11px] font-semibold text-amber-800 hover:text-amber-950 underline"
                              >
                                Forgot Password?
                              </button>
                            )}
                          </div>
                          <div className="relative">
                            <input
                              required
                              type={showPassword ? 'text' : 'password'}
                              placeholder="••••••••"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className="w-full text-xs p-2.5 pl-9 pr-9 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                            />
                            <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoading}
                          className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-semibold text-xs sm:text-sm py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                              <span>{passwordSubMode === 'register' ? 'Creating Account...' : 'Signing In...'}</span>
                            </>
                          ) : (
                            <span>{passwordSubMode === 'register' ? 'Create Account' : 'Sign In'}</span>
                          )}
                        </button>
                      </form>
                    ) : (
                      /* FORGOT / RESET PASSWORD VIA EMAIL OTP */
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                            <KeyRound className="w-4 h-4 text-amber-600" />
                            <span>Reset Your Password</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setPasswordSubMode('login');
                              setError('');
                            }}
                            className="text-[11px] text-slate-500 hover:text-slate-900 flex items-center space-x-1"
                          >
                            <ArrowLeft className="w-3 h-3" />
                            <span>Back to Sign In</span>
                          </button>
                        </div>

                        {resetStep === 'request' ? (
                          <form onSubmit={handleSendResetOtp} className="space-y-3.5">
                            <p className="text-[11px] text-slate-500">
                              Enter your registered email address and we will send a 6-digit password reset code from <strong>pmsdhampur25@gmail.com</strong>.
                            </p>
                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">Registered Email Address</label>
                              <div className="relative">
                                <input
                                  required
                                  type="email"
                                  placeholder="you@example.com"
                                  value={email}
                                  onChange={(e) => setEmail(e.target.value)}
                                  className="w-full text-xs p-2.5 pl-9 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                                />
                                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                              </div>
                            </div>
                            <button
                              type="submit"
                              disabled={isLoading}
                              className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-semibold text-xs sm:text-sm py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                            >
                              {isLoading ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                                  <span>Sending Reset Code...</span>
                                </>
                              ) : (
                                <>
                                  <span>Send Reset Code</span>
                                  <ArrowRight className="w-4 h-4 text-amber-300" />
                                </>
                              )}
                            </button>
                          </form>
                        ) : (
                          <form onSubmit={handleConfirmResetPassword} className="space-y-3.5">
                            <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                              Reset code sent to <strong>{email}</strong> from pmsdhampur25@gmail.com.
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">6-Digit Reset Code</label>
                              <input
                                type="text"
                                maxLength={6}
                                required
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                placeholder="Enter 6-digit OTP"
                                className="w-full text-center tracking-[0.4em] text-base font-bold p-2.5 rounded-xl border border-stone-300 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-slate-900"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">New Password</label>
                              <div className="relative">
                                <input
                                  required
                                  type={showPassword ? 'text' : 'password'}
                                  placeholder="Enter new password"
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  className="w-full text-xs p-2.5 pl-9 pr-9 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                                />
                                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword((prev) => !prev)}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={isVerifying}
                              className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-semibold text-xs sm:text-sm py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                            >
                              {isVerifying ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                                  <span>Updating Password...</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                  <span>Save Password & Sign In</span>
                                </>
                              )}
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

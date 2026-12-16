import React, { useState, useEffect, useCallback } from 'react';
import { PRODUCTS } from '../data/products';
import {
  ShieldCheck,
  Users,
  ShoppingBag,
  Activity,
  Gem,
  Mail,
  Lock,
  ArrowLeft,
  RefreshCw,
  Download,
  LogOut,
  Search,
  Phone,
  MessageCircle,
  Trash2,
  Plus,
  Minus,
  Loader2,
  CheckCircle2,
  KeyRound,
  Sparkles
} from 'lucide-react';

const ADMIN_TOKEN_KEY = 'pms_silver_admin_token';

function formatDateTime(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return String(value);
  }
}

export default function AdminPage({ onBackToStore }) {
  const [adminToken, setAdminToken] = useState(() => {
    try {
      return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });

  // Login states
  const [authMode, setAuthMode] = useState('otp'); // 'otp' | 'passcode'
  const [otpStep, setOtpStep] = useState('request'); // 'request' | 'verify'
  const [otpCode, setOtpCode] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [otpExpiresAt, setOtpExpiresAt] = useState(null);
  const [passcode, setPasscode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard states
  const [activeTab, setActiveTab] = useState('customers'); // 'customers' | 'orders' | 'logs' | 'catalogue'
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLogs: 0,
    totalOrders: 0,
    totalRevenue: 0,
    newUsersThisWeek: 0
  });
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loginLogs, setLoginLogs] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState('');

  const showNotice = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleLogout = useCallback(() => {
    setAdminToken('');
    try {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {}
    setOtpStep('request');
    setOtpCode('');
    setPasscode('');
  }, []);

  const fetchDashboardData = useCallback(async (tokenToUse) => {
    const activeToken = tokenToUse || adminToken;
    if (!activeToken) return;

    setLoadingData(true);
    setDataError('');
    try {
      const res = await fetch('/api/admin-data', {
        headers: {
          Authorization: `Bearer ${activeToken}`
        }
      });
      const json = await res.json();

      if (res.status === 401) {
        handleLogout();
        setAuthError(json.error || 'Session expired. Please verify again.');
        setLoadingData(false);
        return;
      }

      if (!res.ok) {
        setDataError(json.error || 'Could not load MongoDB data.');
        setLoadingData(false);
        return;
      }

      setStats(json.stats || {});
      setUsers(json.users || []);
      setOrders(json.orders || []);
      setLoginLogs(json.loginLogs || []);
      setLoadingData(false);
    } catch (err) {
      setDataError('Network error while connecting to Admin API.');
      setLoadingData(false);
    }
  }, [adminToken, handleLogout]);

  useEffect(() => {
    if (adminToken) {
      fetchDashboardData(adminToken);
    }
  }, [adminToken, fetchDashboardData]);

  const handleSendAdminOtp = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_otp' })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Failed to send Admin OTP.');
        setAuthLoading(false);
        return;
      }
      setOtpToken(data.otpToken);
      setOtpExpiresAt(data.expiresAt);
      setOtpStep('verify');
      setAuthLoading(false);
    } catch {
      setAuthError('Could not reach authentication server.');
      setAuthLoading(false);
    }
  };

  const handleVerifyAdminOtp = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify_otp',
          otp: otpCode.trim(),
          otpToken,
          expiresAt: otpExpiresAt
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid OTP.');
        setAuthLoading(false);
        return;
      }
      try {
        localStorage.setItem(ADMIN_TOKEN_KEY, data.adminToken);
      } catch {}
      setAdminToken(data.adminToken);
      setAuthLoading(false);
    } catch {
      setAuthError('Verification request failed.');
      setAuthLoading(false);
    }
  };

  const handleVerifyPasscode = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify_passcode',
          passcode
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid passcode.');
        setAuthLoading(false);
        return;
      }
      try {
        localStorage.setItem(ADMIN_TOKEN_KEY, data.adminToken);
      } catch {}
      setAdminToken(data.adminToken);
      setAuthLoading(false);
    } catch {
      setAuthError('Passcode request failed.');
      setAuthLoading(false);
    }
  };

  const handleUpdatePoints = async (userId, nextPoints) => {
    setBusyId(userId);
    try {
      const res = await fetch('/api/admin-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ action: 'update_points', userId, points: nextPoints })
      });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, points: data.points } : u))
        );
        showNotice(`Updated Silver Coins to ${data.points}`);
      } else {
        showNotice(data.error || 'Failed to update points');
      }
    } catch {
      showNotice('Network error updating points');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Remove customer "${user.fullName}" (${user.email}) from MongoDB?`)) {
      return;
    }
    setBusyId(user.id);
    try {
      const res = await fetch('/api/admin-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ action: 'delete_user', userId: user.id })
      });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        setStats((prev) => ({ ...prev, totalUsers: Math.max(0, (prev.totalUsers || 1) - 1) }));
        showNotice('Customer removed from database');
      }
    } catch {
      showNotice('Error deleting customer');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    setBusyId(orderId);
    try {
      const res = await fetch('/api/admin-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ action: 'update_order_status', orderId, status: nextStatus })
      });
      const data = await res.json();
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: data.status } : o))
        );
        showNotice(`Order updated to ${data.status}`);
      }
    } catch {
      showNotice('Error updating order status');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    const header = ['Name', 'Email', 'Phone', 'Silver Coins', 'Login Method', 'Joined', 'Last Login'];
    const rows = users.map((u) => [
      `"${(u.fullName || '').replace(/"/g, '""')}"`,
      `"${(u.email || '').replace(/"/g, '""')}"`,
      `"${(u.phone || '').replace(/"/g, '""')}"`,
      u.points,
      u.lastLoginMethod,
      `"${formatDateTime(u.createdAt)}"`,
      `"${formatDateTime(u.lastLoginAt)}"`
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pms-silver-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredUsers = users.filter((u) =>
    !q ||
    (u.fullName || '').toLowerCase().includes(q) ||
    (u.email || '').toLowerCase().includes(q) ||
    (u.phone || '').toLowerCase().includes(q)
  );

  const filteredOrders = orders.filter((o) =>
    !q ||
    (o.orderNumber || '').toLowerCase().includes(q) ||
    (o.customerName || '').toLowerCase().includes(q) ||
    (o.customerPhone || '').toLowerCase().includes(q) ||
    (o.customerEmail || '').toLowerCase().includes(q)
  );

  const filteredLogs = loginLogs.filter((l) =>
    !q ||
    (l.email || '').toLowerCase().includes(q) ||
    (l.phone || '').toLowerCase().includes(q)
  );

  const filteredProducts = PRODUCTS.filter((p) =>
    !q ||
    p.name.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    p.id.toLowerCase().includes(q)
  );

  // UNAUTHENTICATED ADMIN LOCK SCREEN
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center items-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-200 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-stone-900 text-white p-6 text-center">
            <img
              src="/pms-logo.png"
              alt="PMS Silver Trend"
              className="w-16 h-16 rounded-full object-cover mx-auto mb-3 border-2 border-amber-400/70 shadow-lg"
            />
            <span className="inline-flex items-center space-x-1 text-[10px] uppercase tracking-[0.2em] text-amber-300 font-bold bg-white/10 px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Owner Admin Portal</span>
            </span>
            <h1 className="font-serif text-2xl font-bold mt-2">PMS Silver Trend</h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Lala Pradeep Kumar Mohit Agarwal Saraf
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex border-b border-stone-100 text-xs font-semibold">
              <button
                onClick={() => { setAuthMode('otp'); setAuthError(''); }}
                className={`flex-1 pb-2.5 text-center border-b-2 transition ${
                  authMode === 'otp' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400'
                }`}
              >
                Owner Email OTP
              </button>
              <button
                onClick={() => { setAuthMode('passcode'); setAuthError(''); }}
                className={`flex-1 pb-2.5 text-center border-b-2 transition ${
                  authMode === 'passcode' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400'
                }`}
              >
                Admin Passcode
              </button>
            </div>

            {authError && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-xl">
                {authError}
              </div>
            )}

            {authMode === 'otp' ? (
              otpStep === 'request' ? (
                <div className="space-y-4">
                  <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 text-xs text-slate-600 space-y-1">
                    <p className="font-semibold text-slate-900 flex items-center space-x-1.5">
                      <Mail className="w-4 h-4 text-amber-600" />
                      <span>Verified Owner Inbox</span>
                    </p>
                    <p>
                      A 6-digit security code will be sent directly to{' '}
                      <strong className="text-slate-900">pmsdhampur25@gmail.com</strong>.
                    </p>
                  </div>

                  <button
                    onClick={handleSendAdminOtp}
                    disabled={authLoading}
                    className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-600 text-white text-sm font-semibold py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                  >
                    {authLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                        <span>Sending Admin Code...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 text-amber-300" />
                        <span>Send Admin OTP</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVerifyAdminOtp} className="space-y-3.5">
                  <p className="text-xs text-center text-slate-600">
                    Enter the 6-digit code sent to{' '}
                    <strong className="text-slate-900">pmsdhampur25@gmail.com</strong>
                  </p>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="w-full text-center tracking-[0.4em] text-xl font-bold p-3 rounded-xl border border-stone-300 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                  >
                    {authLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    )}
                    <span>Unlock Admin Portal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOtpStep('request')}
                    className="w-full text-center text-xs text-slate-500 hover:text-slate-900 underline"
                  >
                    Resend Code
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleVerifyPasscode} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Admin Passcode (ADMIN_SECRET)
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter your Vercel ADMIN_SECRET"
                      className="w-full text-xs p-3 pl-9 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                    <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-2"
                >
                  <Lock className="w-4 h-4 text-amber-300" />
                  <span>Sign In with Passcode</span>
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-stone-100 text-center">
              <button
                onClick={onBackToStore}
                className="inline-flex items-center space-x-1.5 text-xs text-slate-600 hover:text-slate-950 font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Storefront</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* Top Admin Navbar */}
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <img
              src="/pms-logo.png"
              alt="PMS Silver Trend"
              className="w-10 h-10 rounded-full object-cover border border-amber-400/70"
            />
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-serif font-bold text-base sm:text-lg tracking-wide">
                  PMS Silver Trend
                </h1>
                <span className="text-[10px] bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded-full uppercase">
                  Admin
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Lala Pradeep Kumar Mohit Agarwal Saraf • Live MongoDB Console
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => fetchDashboardData()}
              disabled={loadingData}
              className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-full flex items-center space-x-1.5 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-300 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              onClick={handleExportCsv}
              className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-3 py-1.5 rounded-full flex items-center space-x-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              onClick={onBackToStore}
              className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full flex items-center space-x-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Store</span>
            </button>

            <button
              onClick={handleLogout}
              className="text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 px-3 py-1.5 rounded-full flex items-center space-x-1.5 transition"
              title="Lock Admin Portal"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {dataError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm p-4 rounded-2xl">
            {dataError}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Customers
              </span>
              <Users className="w-4 h-4 text-amber-600" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {stats.totalUsers || 0}
            </p>
            <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
              +{stats.newUsersThisWeek || 0} in last 7 days
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Orders
              </span>
              <ShoppingBag className="w-4 h-4 text-rose-600" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {stats.totalOrders || 0}
            </p>
            <p className="text-[11px] text-slate-600 font-medium mt-0.5">
              Revenue: ₹{Number(stats.totalRevenue || 0).toLocaleString('en-IN')}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Login Activity
              </span>
              <Activity className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {stats.totalLogs || 0}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Saved auth sessions
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Catalogue
              </span>
              <Gem className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {PRODUCTS.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              925 Sterling Silver SKUs
            </p>
          </div>
        </div>

        {/* Navigation Tabs + Search */}
        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-stone-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'customers', label: `Customers (${users.length})` },
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'logs', label: `Login Logs (${loginLogs.length})` },
              { id: 'catalogue', label: `Catalogue (${PRODUCTS.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, email, order..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* TAB 1: CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
            {filteredUsers.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                {loadingData ? 'Loading customers from MongoDB...' : 'No customers matched your search yet.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Phone Number</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Silver Coins</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4">Last Login</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredUsers.map((u) => {
                      const digits = (u.phone || '').replace(/\D/g, '');
                      const waDigits = digits.length === 10 ? `91${digits}` : digits;
                      return (
                        <tr key={u.id} className="hover:bg-stone-50/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2.5">
                              <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-300 flex items-center justify-center font-bold shrink-0">
                                {(u.fullName || 'U').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-900">{u.fullName || 'Member'}</p>
                                <p className="text-[10px] text-slate-400">Joined {formatDateTime(u.createdAt)}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {u.phone ? (
                              <div className="flex items-center space-x-2">
                                <a href={`tel:${u.phone}`} className="font-medium text-slate-800 hover:underline flex items-center space-x-1">
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  <span>{u.phone}</span>
                                </a>
                                {waDigits && (
                                  <a
                                    href={`https://wa.me/${waDigits}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                    title="Message on WhatsApp"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <a href={`mailto:${u.email}`} className="text-slate-700 hover:underline">
                              {u.email}
                            </a>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="inline-flex items-center space-x-1.5 bg-amber-50 border border-amber-200 px-2 py-1 rounded-full">
                              <button
                                disabled={busyId === u.id || u.points < 50}
                                onClick={() => handleUpdatePoints(u.id, u.points - 50)}
                                className="text-amber-800 hover:text-slate-950 disabled:opacity-40"
                                title="Deduct 50 coins"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-bold text-amber-950 flex items-center space-x-1">
                                <Sparkles className="w-3 h-3 text-amber-600" />
                                <span>{u.points}</span>
                              </span>
                              <button
                                disabled={busyId === u.id}
                                onClick={() => handleUpdatePoints(u.id, u.points + 50)}
                                className="text-amber-800 hover:text-slate-950 disabled:opacity-40"
                                title="Add 50 bonus coins"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              u.lastLoginMethod === 'email_otp'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                            }`}>
                              {u.lastLoginMethod === 'email_otp' ? 'Email OTP' : 'Password'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                            {formatDateTime(u.lastLoginAt)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => handleDeleteUser(u)}
                              disabled={busyId === u.id}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition"
                              title="Delete customer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
            {filteredOrders.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                No orders recorded in MongoDB yet. Orders placed at checkout will appear here automatically.
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {filteredOrders.map((o) => (
                  <div key={o.id} className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{o.orderNumber}</span>
                        <span className="text-[11px] text-slate-400">{formatDateTime(o.createdAt)}</span>
                        <span className="text-[10px] uppercase font-bold bg-stone-100 text-slate-700 px-2 py-0.5 rounded-full">
                          {o.paymentMethod}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">
                        {o.customerName} • {o.customerPhone} • {o.customerEmail}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {o.address}, {o.city}, {o.state} — {o.pincode}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(o.items || []).map((item, idx) => (
                          <span key={idx} className="text-[10px] bg-amber-50 text-amber-900 border border-amber-200/80 px-2 py-0.5 rounded-full">
                            {item.name} × {item.quantity}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
                      <div className="text-left lg:text-right">
                        <p className="font-serif text-lg font-bold text-slate-900">
                          ₹{Number(o.grandTotal || 0).toLocaleString('en-IN')}
                        </p>
                        {o.appliedCoupon && (
                          <p className="text-[10px] text-emerald-700 font-semibold">
                            Coupon: {o.appliedCoupon}
                          </p>
                        )}
                      </div>

                      <select
                        value={o.status}
                        disabled={busyId === o.id}
                        onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        className="text-xs font-semibold border border-stone-300 rounded-xl px-3 py-2 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-slate-900"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Hallmarking">Hallmarking</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LOGIN LOGS */}
        {activeTab === 'logs' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
            {filteredLogs.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                No login activity recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Phone Number</th>
                      <th className="py-3 px-4">Auth Method</th>
                      <th className="py-3 px-4">Date & Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredLogs.map((l) => (
                      <tr key={l.id} className="hover:bg-stone-50/70">
                        <td className="py-2.5 px-4 font-medium text-slate-900">{l.email}</td>
                        <td className="py-2.5 px-4 text-slate-600">{l.phone || '—'}</td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            l.loginMethod === 'email_otp'
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-indigo-50 text-indigo-800'
                          }`}>
                            {l.loginMethod === 'email_otp' ? 'Email OTP' : 'Password'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                          {formatDateTime(l.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CATALOGUE */}
        {activeTab === 'catalogue' && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Finish</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">MRP</th>
                    <th className="py-3 px-4">Rating</th>
                    <th className="py-3 px-4">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-50/70">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center space-x-2.5">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-9 h-9 rounded-lg object-cover border border-stone-200 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">{p.name}</p>
                            <p className="text-[10px] text-slate-400 uppercase">{p.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 capitalize text-slate-700">{p.category}</td>
                      <td className="py-2.5 px-4 capitalize text-slate-600">{p.finish}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900">
                        ₹{p.price.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-4 text-slate-400 line-through">
                        ₹{p.originalPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-4 text-amber-700 font-semibold">
                        ★ {p.rating} ({p.reviews})
                      </td>
                      <td className="py-2.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          p.inStock
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {p.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

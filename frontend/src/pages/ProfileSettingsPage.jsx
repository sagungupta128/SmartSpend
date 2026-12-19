import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Lock, Sun, Moon, LogOut, Eye, EyeOff, BellRing } from 'lucide-react';
import { userApi } from '../api/userApi.js';
import { extractApiError } from '../api/axiosInstance.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export const ProfileSettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    currency: user?.currency || 'INR',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let cancelled = false;
    userApi
      .getProfile()
      .then((fresh) => {
        if (cancelled) return;
        updateUser(fresh);
        setProfile({
          fullName: fresh.fullName || '',
          currency: fresh.currency || 'INR',
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await userApi.updateProfile({
        fullName: profile.fullName.trim(),
        currency: profile.currency,
        themePreference: theme,
      });
      updateUser(updated);
      showToast('Profile updated successfully');
    } catch (err) {
      showToast(extractApiError(err, 'Could not update profile'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (passwords.newPassword !== passwords.confirmNewPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await userApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      showToast('Password changed successfully');
    } catch (err) {
      showToast(extractApiError(err, 'Could not change password'), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRestoreAlerts = () => {
    sessionStorage.removeItem('smartspend_dismissed_alerts');
    showToast('Budget warning alerts restored for Dashboard & Budgets');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#332B39] dark:text-[#F2EDE4]">Profile & Settings</h1>
        <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
          Manage account details, currency preference, theme mode, alerts, and security
        </p>
      </div>

      {/* Appearance */}
      <div className="card animate-fade-up flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">Theme Mode</h2>
          <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
            {isDark
              ? 'Active: Midnight Mineral + Champagne Dark'
              : 'Active: Lavender Grey + Plum Light'}
          </p>
        </div>
        <button onClick={toggleTheme} className="btn-secondary">
          {isDark ? <Sun className="h-4 w-4 text-[#C5A477]" /> : <Moon className="h-4 w-4 text-[#76647F]" />}
          {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        </button>
      </div>

      {/* Notifications */}
      <div className="card animate-fade-up flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
            Budget Alert Notifications
          </h2>
          <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Show dismissed 80% and 100% category budget banners again
          </p>
        </div>
        <button type="button" onClick={handleRestoreAlerts} className="btn-secondary">
          <BellRing className="h-4 w-4" /> Restore Alerts
        </button>
      </div>

      {/* User Info & Currency */}
      <form onSubmit={handleProfileSave} className="card animate-fade-up space-y-4">
        <h2 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">User Information</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              className="input-field"
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
            />
          </div>

          <div>
            <label className="label-text">Email Address</label>
            <input
              type="email"
              disabled
              className="input-field cursor-not-allowed opacity-70"
              value={user?.email || ''}
            />
          </div>
        </div>

        <div>
          <label className="label-text">Currency Preference</label>
          <select
            className="input-field max-w-xs"
            value={profile.currency}
            onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
          >
            <option value="INR">INR (₹) – Indian Rupee</option>
            <option value="USD">USD ($) – US Dollar</option>
            <option value="EUR">EUR (€) – Euro</option>
            <option value="GBP">GBP (£) – British Pound</option>
          </select>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingProfile} className="btn-primary">
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Update Profile'}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordSave} className="card animate-fade-up space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">Change Password</h2>
          <button
            type="button"
            onClick={() => setShowPwd((p) => !p)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]"
          >
            {showPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPwd ? 'Hide' : 'Show'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Current Password</label>
            <input
              type={showPwd ? 'text' : 'password'}
              required
              className="input-field"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, currentPassword: e.target.value })
              }
            />
          </div>
          <div>
            <label className="label-text">New Password</label>
            <input
              type={showPwd ? 'text' : 'password'}
              required
              minLength={6}
              className="input-field"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">Confirm Password</label>
            <input
              type={showPwd ? 'text' : 'password'}
              required
              minLength={6}
              className="input-field"
              value={passwords.confirmNewPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, confirmNewPassword: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingPassword} className="btn-primary">
            <Lock className="h-4 w-4" />
            {savingPassword ? 'Updating...' : 'Change Password'}
          </button>
        </div>
      </form>

      {/* Logout */}
      <div className="card animate-fade-up flex flex-wrap items-center justify-between gap-4 border-[#B85462]/30 dark:border-[#D97C84]/35">
        <div>
          <h2 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">Session</h2>
          <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Sign out of SmartSpend on this browser
          </p>
        </div>
        <button onClick={handleLogout} className="btn-danger">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );
};

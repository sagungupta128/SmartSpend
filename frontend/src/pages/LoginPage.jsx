import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, Eye, EyeOff, LogIn, Sun, Moon, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { authApi } from '../api/authApi.js';
import { extractApiError } from '../api/axiosInstance.js';
import { Modal } from '../components/common/Modal.jsx';
import { AmbientParticles } from '../components/animations/AmbientParticles.jsx';
import { FloatingCoins } from '../components/animations/FloatingCoins.jsx';
import authShowcaseImg from '../assets/auth-showcase.jpg';

export const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '', rememberMe: true });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetStep, setResetStep] = useState('request');
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);

  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Email and password are required.');
      return;
    }
    setSubmitting(true);
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      });
      showToast('Logged in successfully');
      navigate('/dashboard');
    } catch (err) {
      setError(extractApiError(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetSubmitting(true);
    try {
      const res = await authApi.forgotPassword({ email: resetEmail.trim() });
      showToast(res.message || 'If that email exists, reset instructions have been prepared.');
      setResetStep('confirm');
    } catch (err) {
      showToast(extractApiError(err, 'Could not process password reset request'), 'error');
    } finally {
      setResetSubmitting(false);
    }
  };

  const handleResetConfirm = async (e) => {
    e.preventDefault();
    if (newResetPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    setResetSubmitting(true);
    try {
      const res = await authApi.resetPassword({
        token: resetToken.trim(),
        newPassword: newResetPassword,
      });
      showToast(res.message || 'Password reset successfully. Please sign in.');
      setForgotOpen(false);
      setResetStep('request');
      setResetEmail('');
      setResetToken('');
      setNewResetPassword('');
    } catch (err) {
      showToast(extractApiError(err, 'Invalid or expired reset token'), 'error');
    } finally {
      setResetSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#F2EFF4] px-4 py-8 dark:bg-[#101B20]">
      <AmbientParticles />

      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="glass-surface fixed right-4 top-4 z-20 rounded-xl p-2.5 text-[#332B39] hover:bg-[#E2D9E8] dark:text-[#C5A477] dark:hover:bg-[#304248]"
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <div className="card animate-fade-up grid w-full max-w-5xl overflow-hidden p-0 lg:grid-cols-12">
        {/* Visual Showcase Side */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#E2D9E8]/60 p-8 dark:bg-[#101B20]/90 lg:col-span-6 lg:flex">
          <FloatingCoins variant="auth" />
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#76647F] text-white dark:bg-[#397C78] dark:text-[#F2EDE4]">
                <Wallet className="h-4.5 w-4.5" />
              </div>
              <span className="text-lg font-bold text-[#332B39] dark:text-[#F2EDE4]">SmartSpend</span>
            </Link>
          </div>

          <div className="relative z-10 my-6 overflow-hidden rounded-2xl border border-white/60 shadow-lg dark:border-[#304248]">
            {!imgFailed ? (
              <img
                src={authShowcaseImg}
                alt="Frosted glass finance cards and metallic coins illustration"
                onError={() => setImgFailed(true)}
                className="h-64 w-full object-cover"
              />
            ) : (
              <div className="flex h-64 items-center justify-center bg-[#E2D9E8] dark:bg-[#1C2B30]">
                <ShieldCheck className="h-14 w-14 text-[#76647F] dark:text-[#78AFA3]" />
              </div>
            )}
          </div>

          <div className="relative z-10">
            <p className="text-lg font-bold text-[#332B39] dark:text-[#F2EDE4]">
              Calm clarity over every rupee & dollar.
            </p>
            <p className="mt-1.5 text-sm text-[#766E79] dark:text-[#A9B8B6]">
              Sign in to inspect your monthly cash flow, category budget limits, and savings goals.
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="p-7 sm:p-10 lg:col-span-6">
          <Link to="/" className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#76647F] text-white dark:bg-[#397C78] dark:text-[#F2EDE4]">
              <Wallet className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-[#332B39] dark:text-[#F2EDE4]">SmartSpend</span>
          </Link>

          <h1 className="text-2xl font-bold text-[#332B39] dark:text-[#F2EDE4]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Sign in to access your budgets, transactions, and analytics
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-[#B85462]/30 bg-[#B85462]/10 px-4 py-3 text-sm text-[#B85462] dark:border-[#D97C84]/40 dark:bg-[#D97C84]/15 dark:text-[#E59AA2]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-text">Email</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="input-field pr-10"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-2.5 text-[#766E79] hover:text-[#76647F] dark:text-[#A9B8B6] dark:hover:text-[#78AFA3]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-[#766E79] dark:text-[#A9B8B6]">
                <input
                  type="checkbox"
                  checked={form.rememberMe}
                  onChange={(e) => setForm({ ...form, rememberMe: e.target.checked })}
                  className="h-4 w-4 rounded border-[#E3DDE7] accent-[#76647F] dark:accent-[#397C78]"
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]"
              >
                Forgot Password?
              </button>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => {
          setForgotOpen(false);
          setResetStep('request');
        }}
        title={resetStep === 'request' ? 'Reset Your Password' : 'Complete Password Reset'}
        maxWidth="max-w-md"
      >
        {resetStep === 'request' ? (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
              Enter your registered email address to request a password reset token.
            </p>
            <div>
              <label className="label-text">Account Email</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@example.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setResetStep('confirm')}
                className="text-xs font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]"
              >
                Already have a reset token?
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={resetSubmitting} className="btn-primary">
                  {resetSubmitting ? 'Sending...' : 'Request Reset'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetConfirm} className="space-y-4">
            <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
              Paste your password reset token and choose a new password.
            </p>
            <div>
              <label className="label-text">Reset Token</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="Paste reset token"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
              />
            </div>
            <div>
              <label className="label-text">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                className="input-field"
                placeholder="Minimum 6 characters"
                value={newResetPassword}
                onChange={(e) => setNewResetPassword(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setResetStep('request')}
                className="text-xs font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]"
              >
                Back
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setForgotOpen(false);
                    setResetStep('request');
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={resetSubmitting} className="btn-primary">
                  {resetSubmitting ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

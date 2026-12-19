import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, Eye, EyeOff, UserPlus, CheckCircle2, Sun, Moon, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { extractApiError } from '../api/axiosInstance.js';
import { AmbientParticles } from '../components/animations/AmbientParticles.jsx';
import { FloatingCoins } from '../components/animations/FloatingCoins.jsx';
import authShowcaseImg from '../assets/auth-showcase.jpg';

export const SignupPage = () => {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const { register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    if (form.fullName.trim().length < 2) {
      return 'Full Name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (form.password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setSuccessMsg('Account created successfully! Redirecting to your dashboard...');
      showToast('Welcome to SmartSpend!');
      setTimeout(() => navigate('/dashboard'), 900);
    } catch (err) {
      setError(extractApiError(err, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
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
              Start organizing budgets and savings goals today.
            </p>
            <p className="mt-1.5 text-sm text-[#766E79] dark:text-[#A9B8B6]">
              Your transactions, budgets, and goals stay protected with BCrypt & JWT authentication.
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
            Create your account
          </h1>
          <p className="mt-1 text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Take Control of Your Money, Track Every Expense.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-[#B85462]/30 bg-[#B85462]/10 px-4 py-3 text-sm text-[#B85462] dark:border-[#D97C84]/40 dark:bg-[#D97C84]/15 dark:text-[#E59AA2]">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#3D7A68]/30 bg-[#3D7A68]/10 px-4 py-3 text-sm text-[#332B39] dark:border-[#78AFA3]/40 dark:bg-[#397C78]/20 dark:text-[#F2EDE4]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3D7A68] dark:text-[#78AFA3]" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="Aarav Sharma"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>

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
                  placeholder="Minimum 6 characters"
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

            <div>
              <label className="label-text">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  className="input-field pr-10"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-3 top-2.5 text-[#766E79] hover:text-[#76647F] dark:text-[#A9B8B6] dark:hover:text-[#78AFA3]"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowRight,
  BarChart3,
  PiggyBank,
  Target,
  ShieldCheck,
  CheckCircle2,
  Sun,
  Moon,
  TrendingUp,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { AmbientParticles } from '../components/animations/AmbientParticles.jsx';
import { FloatingCoins } from '../components/animations/FloatingCoins.jsx';
import heroWorkspaceImg from '../assets/hero-workspace.jpg';

const FEATURES = [
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    desc: 'Interactive Chart.js visualizations for weekly, monthly, and yearly cash flow patterns.',
  },
  {
    icon: PiggyBank,
    title: 'Smart Budget Limits',
    desc: 'Set category-wise monthly caps with automatic alerts at 80% and 100% utilization.',
  },
  {
    icon: Target,
    title: 'Savings Goal Tracker',
    desc: 'Define target amounts, log contributions, and monitor remaining milestones effortlessly.',
  },
  {
    icon: ShieldCheck,
    title: 'Bank-Grade Auth',
    desc: 'Spring Security, BCrypt hashing, and stateless JWT keep every financial record private.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create Your Account',
    desc: 'Sign up in seconds with your email and choose your preferred currency.',
  },
  {
    step: '02',
    title: 'Log Income & Expenses',
    desc: 'Categorize daily transactions and set monthly limits across spending categories.',
  },
  {
    step: '03',
    title: 'Track Insights & Save',
    desc: 'Inspect cash flow trends, catch overspending early, and reach milestones smoothly.',
  },
];

const BENEFITS = [
  'Instant clarity into monthly cash flow, savings rate, and top spending categories',
  'Proactive 80% & 100% budget alerts before overspending happens',
  'One-click CSV export for filtered transactions and monthly reports',
  'Lavender Plum Light & Midnight Mineral Dark themes built for calm financial focus',
];

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F2EFF4] text-[#332B39] dark:bg-[#101B20] dark:text-[#F2EDE4]">
      <AmbientParticles />

      {/* Glass Floating Navigation Bar */}
      <div className="sticky top-0 z-30 px-4 pt-4 sm:px-6">
        <header className="glass-surface mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#76647F] text-white shadow-sm dark:bg-[#397C78] dark:text-[#F2EDE4]">
              <Wallet className="h-4.5 w-4.5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#332B39] dark:text-[#F2EDE4]">
              SmartSpend
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#766E79] dark:text-[#A9B8B6] md:flex">
            <a href="#features" className="transition hover:text-[#76647F] dark:hover:text-[#78AFA3]">
              Features
            </a>
            <a href="#preview" className="transition hover:text-[#76647F] dark:hover:text-[#78AFA3]">
              Preview
            </a>
            <a href="#how-it-works" className="transition hover:text-[#76647F] dark:hover:text-[#78AFA3]">
              How It Works
            </a>
            <a href="#benefits" className="transition hover:text-[#76647F] dark:hover:text-[#78AFA3]">
              Benefits
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-[#E3DDE7] bg-[#E2D9E8]/60 p-2 text-[#332B39] transition hover:bg-[#E2D9E8] active:scale-[0.98] dark:border-[#304248] dark:bg-[#101B20]/80 dark:text-[#C5A477] dark:hover:bg-[#304248]"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary">
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary hidden sm:inline-flex">
                  Login
                </Link>
                <Link to="/signup" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </header>
      </div>

      {/* Animated Hero Section */}
      <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-12 md:pb-24 md:pt-20">
        <FloatingCoins variant="hero" />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          <div className="animate-fade-up text-center lg:col-span-6 lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E3DDE7] bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#76647F] shadow-sm backdrop-blur-sm dark:border-[#304248] dark:bg-[#1C2B30]/85 dark:text-[#C5A477]">
              <TrendingUp className="h-3.5 w-3.5" />
              Personal Budget Management System
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#332B39] dark:text-[#F2EDE4] sm:text-5xl lg:leading-[1.12]">
              Take Control of Your Money, Track Every Expense.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#766E79] dark:text-[#A9B8B6] lg:mx-0 sm:text-lg">
              SmartSpend brings Copilot-grade clarity to your finances—monitor monthly cash flow,
              enforce category budgets, and build savings goals inside a calm glass workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
              <Link to={isAuthenticated ? '/dashboard' : '/signup'} className="btn-primary px-6 py-3 text-base">
                {isAuthenticated ? 'Open Dashboard' : 'Get Started Free'} <ArrowRight className="h-4 w-4" />
              </Link>
              {!isAuthenticated && (
                <Link to="/login" className="btn-secondary px-6 py-3 text-base">
                  Sign In to Account
                </Link>
              )}
            </div>
          </div>

          {/* Hero Visual Composition */}
          <div className="animate-fade-up relative lg:col-span-6" style={{ animationDelay: '100ms' }}>
            <div className="card relative overflow-hidden p-3">
              <div className="relative h-72 w-full overflow-hidden rounded-xl bg-[#E2D9E8]/60 dark:bg-[#101B20] sm:h-80">
                {!heroImgFailed ? (
                  <img
                    src={heroWorkspaceImg}
                    alt="Minimalist sunlit financial planning workspace with analytical charts"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E2D9E8] to-[#B3A3BC]/40 dark:from-[#1C2B30] dark:to-[#397C78]/30">
                    <Wallet className="h-14 w-14 text-[#76647F] dark:text-[#78AFA3]" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#332B39]/55 via-transparent to-transparent dark:from-[#101B20]/70" />

                {/* Floating Glass Product Highlight */}
                <div className="glass-surface absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#76647F]/15 text-[#76647F] dark:bg-[#397C78]/25 dark:text-[#78AFA3]">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#332B39] dark:text-[#F2EDE4]">
                        Live Budget Intelligence
                      </p>
                      <p className="text-[11px] text-[#766E79] dark:text-[#A9B8B6]">
                        80% & 100% category alerts • CSV reports
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#E2D9E8] px-2.5 py-1 text-[11px] font-semibold text-[#604D6A] dark:bg-[#397C78]/25 dark:text-[#78AFA3]">
                    MySQL Synced
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Workspace Architecture Preview */}
      <section id="preview" className="mx-auto max-w-7xl px-6 py-10">
        <div className="card overflow-hidden p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#76647F] dark:text-[#C5A477]">
                <Layers className="h-3.5 w-3.5" /> Workspace Overview
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#332B39] dark:text-[#F2EDE4]">
                Designed for Calm Everyday Clarity
              </h2>
            </div>
            <Link to={isAuthenticated ? '/dashboard' : '/signup'} className="btn-secondary">
              Explore Workspace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[#E3DDE7] bg-[#F2EFF4]/75 p-4 dark:border-[#304248] dark:bg-[#101B20]/75">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#766E79] dark:text-[#A9B8B6]">
                Cash Flow & Trends
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#332B39] dark:text-[#F2EDE4]">
                4 Synchronized Visualizations
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#766E79] dark:text-[#A9B8B6]">
                Monthly income vs. expense curves, net cash flow bars, category doughnut, and budget utilization.
              </p>
            </div>
            <div className="rounded-xl border border-[#E3DDE7] bg-[#F2EFF4]/75 p-4 dark:border-[#304248] dark:bg-[#101B20]/75">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#766E79] dark:text-[#A9B8B6]">
                Smart Safeguards
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#332B39] dark:text-[#F2EDE4]">
                Proactive Threshold Alerts
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#766E79] dark:text-[#A9B8B6]">
                Visual 80% warning and 100% exceeded indicators keep every spending category accountable.
              </p>
            </div>
            <div className="rounded-xl border border-[#E3DDE7] bg-[#F2EFF4]/75 p-4 dark:border-[#304248] dark:bg-[#101B20]/75">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#766E79] dark:text-[#A9B8B6]">
                Private & Portable
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#332B39] dark:text-[#F2EDE4]">
                JWT Isolation & CSV Reports
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#766E79] dark:text-[#A9B8B6]">
                Per-user Spring Security ownership checks with formula-safe downloadable CSV statements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-[#332B39] dark:text-[#F2EDE4]">
            Built for Financial Clarity
          </h2>
          <p className="mt-2 text-[#766E79] dark:text-[#A9B8B6]">
            Every tool you need to organize income, budgets, and goals with confidence.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, desc }, idx) => (
            <div
              key={title}
              style={{ animationDelay: `${idx * 60}ms` }}
              className="card animate-fade-up hover:-translate-y-0.5 hover:border-[#B3A3BC] dark:hover:border-[#78AFA3]"
            >
              <div className="mb-4 inline-flex rounded-xl bg-[#E2D9E8] p-3 text-[#76647F] dark:bg-[#304248] dark:text-[#78AFA3]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#766E79] dark:text-[#A9B8B6]">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-[#E3DDE7] bg-white/65 py-16 backdrop-blur-sm dark:border-[#304248] dark:bg-[#1C2B30]/55"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-[#332B39] dark:text-[#F2EDE4]">How It Works</h2>
            <p className="mt-2 text-[#766E79] dark:text-[#A9B8B6]">
              Start managing your finances in three focused steps.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-xl border border-[#E3DDE7] bg-[#F2EFF4]/80 p-6 dark:border-[#304248] dark:bg-[#101B20]/80"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-[#76647F] dark:text-[#C5A477]">
                  Step {s.step}
                </span>
                <h3 className="mt-2 text-lg font-bold text-[#332B39] dark:text-[#F2EDE4]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-[#766E79] dark:text-[#A9B8B6]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="mx-auto max-w-5xl px-6 py-16">
        <div className="card grid items-center gap-8 p-8 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-[#332B39] dark:text-[#F2EDE4]">
              Why Choose SmartSpend?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#766E79] dark:text-[#A9B8B6]">
              Stop guessing where your paycheck went. SmartSpend combines real-time MySQL budget
              tracking, visual cash flow insights, and clean account isolation.
            </p>
            <Link to={isAuthenticated ? '/dashboard' : '/signup'} className="btn-primary mt-6">
              {isAuthenticated ? 'Go to Dashboard' : 'Start Tracking Free'} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="space-y-3.5">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#3D7A68] dark:text-[#78AFA3]" />
                <span className="text-[#332B39] dark:text-[#F2EDE4]">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E3DDE7] bg-white/75 py-8 backdrop-blur-sm dark:border-[#304248] dark:bg-[#1C2B30]/75">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-sm text-[#766E79] dark:text-[#A9B8B6]">
          <div className="flex items-center gap-2 font-semibold text-[#332B39] dark:text-[#F2EDE4]">
            <Wallet className="h-4 w-4 text-[#76647F] dark:text-[#78AFA3]" />
            <span>SmartSpend</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <a href="#features" className="hover:text-[#76647F] dark:hover:text-[#78AFA3]">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#76647F] dark:hover:text-[#78AFA3]">
              How It Works
            </a>
            <Link to="/login" className="hover:text-[#76647F] dark:hover:text-[#78AFA3]">
              Login
            </Link>
            <Link to="/signup" className="hover:text-[#76647F] dark:hover:text-[#78AFA3]">
              Sign Up
            </Link>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} SmartSpend. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

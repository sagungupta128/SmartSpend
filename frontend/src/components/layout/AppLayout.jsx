import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  BarChart3,
  Target,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Wallet,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { AmbientParticles } from '../animations/AmbientParticles.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/goals', label: 'Savings Goals', icon: Target },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

export const AppLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('smartspend_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('smartspend_sidebar_collapsed', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `group relative flex items-center ${
      collapsed ? 'lg:justify-center lg:px-2.5' : 'gap-3 px-3.5'
    } gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#76647F] text-white shadow-sm dark:bg-[#397C78] dark:text-[#F2EDE4]'
        : 'text-[#766E79] hover:bg-[#E2D9E8]/75 hover:text-[#332B39] dark:text-[#A9B8B6] dark:hover:bg-[#304248]/70 dark:hover:text-[#F2EDE4]'
    }`;

  const SidebarBody = ({ isMobile = false }) => {
    const isRail = collapsed && !isMobile;
    return (
      <div className="flex h-full flex-col justify-between p-3.5">
        <div>
          <div
            className={`mb-7 flex items-center ${
              isRail ? 'justify-center' : 'justify-between px-1.5'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#76647F] text-white shadow-sm dark:bg-[#397C78] dark:text-[#F2EDE4]">
                <Wallet className="h-4.5 w-4.5" />
              </div>
              {!isRail && (
                <div>
                  <span className="text-base font-bold tracking-tight text-[#332B39] dark:text-[#F2EDE4]">
                    SmartSpend
                  </span>
                  <p className="text-[11px] font-medium text-[#766E79] dark:text-[#A9B8B6]">
                    Glass Finance
                  </p>
                </div>
              )}
            </div>

            {!isMobile && !isRail && (
              <button
                type="button"
                onClick={toggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="hidden rounded-lg p-1.5 text-[#766E79] transition hover:bg-[#E2D9E8]/80 hover:text-[#332B39] dark:text-[#A9B8B6] dark:hover:bg-[#304248] dark:hover:text-[#F2EDE4] lg:inline-flex"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}
          </div>

          {!isMobile && isRail && (
            <button
              type="button"
              onClick={toggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="mb-4 flex w-full items-center justify-center rounded-lg py-1.5 text-[#766E79] transition hover:bg-[#E2D9E8]/80 hover:text-[#332B39] dark:text-[#A9B8B6] dark:hover:bg-[#304248] dark:hover:text-[#F2EDE4]"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}

          <nav className="space-y-1.5" aria-label="Main Navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                title={isRail ? label : undefined}
                className={linkClass}
                onClick={() => setDrawerOpen(false)}
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className={isRail ? 'lg:hidden' : ''}>{label}</span>
                    {isActive && !isRail && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/90 dark:bg-[#C5A477]" />
                    )}
                    {isRail && (
                      <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-lg border border-[#E3DDE7] bg-[#332B39] px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 dark:border-[#304248] dark:bg-[#1C2B30] dark:text-[#F2EDE4] lg:block">
                        {label}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#E3DDE7] pt-3.5 dark:border-[#304248]">
          <div
            className={`flex items-center ${
              isRail ? 'justify-center px-1.5 py-2' : 'gap-2.5 px-2.5 py-2'
            } rounded-xl bg-[#E2D9E8]/55 dark:bg-[#101B20]/70`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#76647F] text-xs font-bold text-white dark:bg-[#C5A477] dark:text-[#101B20]">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            {!isRail && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#332B39] dark:text-[#F2EDE4]">
                  {user?.fullName || 'SmartSpend User'}
                </p>
                <p className="truncate text-[11px] text-[#766E79] dark:text-[#A9B8B6]">
                  {user?.currency || 'INR'}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title={isRail ? 'Logout' : undefined}
            className={`flex w-full items-center ${
              isRail ? 'justify-center px-2' : 'gap-3 px-3.5'
            } rounded-xl py-2 text-sm font-medium text-[#766E79] transition hover:bg-[#B85462]/10 hover:text-[#B85462] dark:text-[#A9B8B6] dark:hover:bg-[#C2616D]/15 dark:hover:text-[#E59AA2]`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isRail && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex min-h-screen bg-[#F2EFF4] dark:bg-[#101B20]">
      <AmbientParticles />

      {/* Desktop Minimal Floating Sidebar */}
      <aside
        className={`hidden shrink-0 p-4 pr-0 transition-all duration-300 lg:block ${
          collapsed ? 'w-[5.75rem]' : 'w-64'
        }`}
      >
        <div className="glass-surface sticky top-4 h-[calc(100vh-2rem)] rounded-2xl">
          <SidebarBody />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#101B20]/55 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="glass-surface relative z-10 m-3 w-64 rounded-2xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-[#766E79] hover:bg-[#E2D9E8] dark:text-[#A9B8B6] dark:hover:bg-[#304248]"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarBody isMobile />
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 px-4 pt-4 sm:px-6">
          <header className="glass-surface mx-auto flex h-14 max-w-7xl items-center justify-between rounded-2xl px-4 sm:px-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="rounded-lg p-2 text-[#332B39] hover:bg-[#E2D9E8] dark:text-[#F2EDE4] dark:hover:bg-[#304248] lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
                Welcome back,{' '}
                <strong className="font-semibold text-[#332B39] dark:text-[#F2EDE4]">
                  {user?.fullName || 'User'}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E3DDE7] bg-[#E2D9E8]/60 px-3 py-1.5 text-xs font-semibold text-[#332B39] transition hover:bg-[#E2D9E8] active:scale-[0.98] dark:border-[#304248] dark:bg-[#101B20]/80 dark:text-[#C5A477] dark:hover:bg-[#304248]"
                aria-label="Toggle dark mode"
              >
                {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </header>
        </div>

        <main key={location.pathname} className="animate-page-fade mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

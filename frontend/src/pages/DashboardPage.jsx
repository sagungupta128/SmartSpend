import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Plus,
  Target,
  BarChart3,
  AlertTriangle,
  Sparkles,
  X,
} from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi.js';
import { transactionApi } from '../api/transactionApi.js';
import { extractApiError } from '../api/axiosInstance.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';
import { StatCard } from '../components/common/StatCard.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { AnimatedNumber } from '../components/common/AnimatedNumber.jsx';
import { DashboardAccentVisual } from '../components/common/FinanceIllustrations.jsx';
import { IncomeVsExpenseChart } from '../components/charts/IncomeVsExpenseChart.jsx';
import { CashFlowChart } from '../components/charts/CashFlowChart.jsx';
import { CategoryExpenseChart } from '../components/charts/CategoryExpenseChart.jsx';
import { BudgetUtilizationChart } from '../components/charts/BudgetUtilizationChart.jsx';
import { TransactionModal } from '../components/transactions/TransactionModal.jsx';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency || 'INR';

  const now = new Date();
  const month = now.getUTCMonth() + 1;
  const year = now.getUTCFullYear();

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [dismissedKeys, setDismissedKeys] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('smartspend_dismissed_alerts') || '[]');
    } catch {
      return [];
    }
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await dashboardApi.getSummary(month, year);
      setSummary(data);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load dashboard summary'), 'error');
    } finally {
      setLoading(false);
    }
  }, [month, year, showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateTransaction = async (payload) => {
    try {
      await transactionApi.create(payload);
      showToast('Transaction added');
      loadDashboard();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to save transaction'), 'error');
      throw err;
    }
  };

  if (loading) {
    return <Spinner size="lg" label="Loading dashboard metrics..." />;
  }

  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpenses = summary?.totalExpenses ?? 0;
  const remainingBalance = summary?.remainingBalance ?? 0;
  const totalSavings = summary?.totalSavings ?? 0;

  const budgets = summary?.budgetOverview ?? [];
  const goals = summary?.savingsProgress ?? [];
  const recentTransactions = summary?.recentTransactions ?? [];
  const alerts = budgets.filter(
    (b) =>
      (b.alertStatus === 'WARNING_80' || b.alertStatus === 'EXCEEDED_100') &&
      !dismissedKeys.includes(`${b.id}:${b.alertStatus}`)
  );

  const dismissAlerts = () => {
    const next = Array.from(
      new Set([...dismissedKeys, ...alerts.map((a) => `${a.id}:${a.alertStatus}`)])
    );
    setDismissedKeys(next);
    sessionStorage.setItem('smartspend_dismissed_alerts', JSON.stringify(next));
  };

  const formatDelta = (val) => {
    if (val === null || val === undefined) return undefined;
    return `${val >= 0 ? '+' : ''}${val}% vs last month`;
  };

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <DashboardAccentVisual className="hidden h-14 w-14 shrink-0 sm:block" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#332B39] dark:text-[#F2EDE4]">
              Financial Overview
            </h1>
            <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
              Real-time cash flow, budgets, and savings progress for this month
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => setTxModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Transaction
          </button>
          <Link to="/budgets" className="btn-secondary">
            <PiggyBank className="h-4 w-4" /> Create Budget
          </Link>
          <Link to="/goals" className="btn-secondary">
            <Target className="h-4 w-4" /> Add Goal
          </Link>
          <Link to="/analytics" className="btn-secondary">
            <BarChart3 className="h-4 w-4" /> Analytics
          </Link>
        </div>
      </div>

      {/* Budget Alert Banner */}
      {alerts.length > 0 && (
        <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B58443]/40 bg-[#B58443]/10 px-4 py-3 text-sm text-[#7F5926] backdrop-blur-sm dark:border-[#C5A477]/45 dark:bg-[#C5A477]/15 dark:text-[#E5C99F]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 text-[#B58443] dark:text-[#C5A477]" />
            <span>
              <strong>Budget Alert:</strong> {alerts.length} budget
              {alerts.length > 1 ? 's have' : ' has'} reached 80% or 100% of the monthly limit.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/budgets" className="font-semibold underline">
              Inspect Budgets
            </Link>
            <button
              type="button"
              onClick={dismissAlerts}
              className="rounded-lg p-1 hover:bg-[#B58443]/20 dark:hover:bg-[#C5A477]/20"
              aria-label="Dismiss alerts"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Four Main KPI Cards with Count-Up */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          delayMs={0}
          title="Remaining Balance"
          value={<AnimatedNumber value={remainingBalance} formatter={(v) => formatCurrency(v, currency)} />}
          subtitle={
            summary?.overallBudgetUtilizationPercent > 0
              ? `${summary.overallBudgetUtilizationPercent}% budget utilized`
              : undefined
          }
          icon={Wallet}
          iconColorClass="bg-[#E2D9E8] text-[#76647F] dark:bg-[#304248] dark:text-[#C5A477]"
        />
        <StatCard
          delayMs={60}
          title="Total Income"
          value={<AnimatedNumber value={totalIncome} formatter={(v) => formatCurrency(v, currency)} />}
          subtitle={formatDelta(summary?.incomeChangePercent)}
          icon={TrendingUp}
          iconColorClass="bg-[#3D7A68]/15 text-[#3D7A68] dark:bg-[#397C78]/25 dark:text-[#78AFA3]"
        />
        <StatCard
          delayMs={120}
          title="Total Expenses"
          value={<AnimatedNumber value={totalExpenses} formatter={(v) => formatCurrency(v, currency)} />}
          subtitle={formatDelta(summary?.expenseChangePercent)}
          icon={TrendingDown}
          iconColorClass="bg-[#B85462]/15 text-[#B85462] dark:bg-[#D97C84]/20 dark:text-[#E59AA2]"
        />
        <StatCard
          delayMs={180}
          title="Savings"
          value={<AnimatedNumber value={totalSavings} formatter={(v) => formatCurrency(v, currency)} />}
          subtitle={summary?.savingsRate !== undefined ? `${summary.savingsRate}% savings rate` : undefined}
          icon={PiggyBank}
          iconColorClass="bg-[#E2D9E8] text-[#604D6A] dark:bg-[#397C78]/25 dark:text-[#78AFA3]"
        />
      </div>

      {/* Spending Insights */}
      {summary?.insights?.length > 0 && (
        <div className="card animate-fade-up">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#76647F] dark:text-[#C5A477]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#332B39] dark:text-[#F2EDE4]">
              Smart Spending Insights
            </h2>
          </div>
          <ul className="grid gap-2.5 text-sm text-[#332B39] dark:text-[#F2EDE4] sm:grid-cols-2">
            {summary.insights.map((tip, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-[#E3DDE7] bg-[#F2EFF4]/75 px-3.5 py-2.5 dark:border-[#304248] dark:bg-[#101B20]/70"
              >
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Four Interactive Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card animate-fade-up">
          <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
            Monthly Income vs Expense
          </h2>
          <IncomeVsExpenseChart data={summary?.incomeVsExpenseTrend ?? []} currency={currency} />
        </div>

        <div className="card animate-fade-up">
          <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
            Monthly Cash Flow
          </h2>
          <CashFlowChart data={summary?.incomeVsExpenseTrend ?? []} currency={currency} />
        </div>

        <div className="card animate-fade-up">
          <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
            Spending Categories
          </h2>
          <CategoryExpenseChart data={summary?.categoryBreakdown ?? []} currency={currency} />
        </div>

        <div className="card animate-fade-up">
          <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
            Budget Utilization
          </h2>
          <BudgetUtilizationChart budgets={budgets} currency={currency} />
        </div>
      </div>

      {/* Bottom Overview Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Transactions */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
              Recent Transactions
            </h2>
            <Link
              to="/transactions"
              className="text-xs font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]"
            >
              View All
            </Link>
          </div>
          {recentTransactions.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
              No transactions recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E3DDE7] dark:divide-[#304248]">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-sm font-semibold text-[#332B39] dark:text-[#F2EDE4]">
                      {tx.title}
                    </p>
                    <p className="text-xs text-[#766E79] dark:text-[#A9B8B6]">
                      {tx.category} • {formatDate(tx.transactionDate)}
                    </p>
                  </div>
                  <span
                    className={`num-tabular shrink-0 text-sm font-bold ${
                      tx.type === 'INCOME'
                        ? 'text-[#3D7A68] dark:text-[#78AFA3]'
                        : 'text-[#B85462] dark:text-[#E59AA2]'
                    }`}
                  >
                    {tx.type === 'INCOME' ? '+' : '-'}
                    {formatCurrency(tx.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Budget Overview */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
              Budget Overview
            </h2>
            <Link
              to="/budgets"
              className="text-xs font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]"
            >
              Manage
            </Link>
          </div>
          {budgets.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
              No budgets configured for this month.
            </p>
          ) : (
            <div className="space-y-4">
              {budgets.slice(0, 4).map((b) => {
                const width = Math.min(100, b.percentageUsed);
                const barColor =
                  b.alertStatus === 'EXCEEDED_100'
                    ? 'bg-[#B85462] dark:bg-[#D97C84]'
                    : b.alertStatus === 'WARNING_80'
                    ? 'bg-[#B58443] dark:bg-[#C5A477]'
                    : 'bg-[#76647F] dark:bg-[#397C78]';
                return (
                  <div key={b.id}>
                    <div className="mb-1.5 flex justify-between text-xs font-medium">
                      <span className="text-[#332B39] dark:text-[#F2EDE4]">
                        {b.category === 'OVERALL' ? 'Overall Monthly' : b.category}
                      </span>
                      <span className="num-tabular text-[#766E79] dark:text-[#A9B8B6]">
                        {b.percentageUsed}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2D9E8] dark:bg-[#304248]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-700 ease-out ${barColor}`}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Savings Progress */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
              Savings Progress
            </h2>
            <Link
              to="/goals"
              className="text-xs font-semibold text-[#76647F] hover:underline dark:text-[#78AFA3]"
            >
              All Goals
            </Link>
          </div>
          {goals.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
              No savings goals created yet.
            </p>
          ) : (
            <div className="space-y-4">
              {goals.slice(0, 4).map((g) => (
                <div key={g.id}>
                  <div className="mb-1.5 flex justify-between text-xs font-medium">
                    <span className="truncate pr-2 text-[#332B39] dark:text-[#F2EDE4]">{g.title}</span>
                    <span className="num-tabular shrink-0 font-semibold text-[#76647F] dark:text-[#78AFA3]">
                      {g.progressPercentage}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2D9E8] dark:bg-[#304248]">
                    <div
                      className="h-full rounded-full bg-[#3D7A68] transition-[width] duration-700 ease-out dark:bg-[#78AFA3]"
                      style={{ width: `${Math.min(100, g.progressPercentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        onSubmit={handleCreateTransaction}
      />
    </div>
  );
};

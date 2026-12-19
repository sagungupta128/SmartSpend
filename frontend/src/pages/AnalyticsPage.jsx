import { useCallback, useEffect, useState } from 'react';
import { Award, TrendingUp, TrendingDown, Wallet, Download } from 'lucide-react';
import { analyticsApi } from '../api/analyticsApi.js';
import { transactionApi } from '../api/transactionApi.js';
import { extractApiError } from '../api/axiosInstance.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { StatCard } from '../components/common/StatCard.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { AnimatedNumber } from '../components/common/AnimatedNumber.jsx';
import { MonthlySpendingChart } from '../components/charts/MonthlySpendingChart.jsx';
import { IncomeVsExpenseChart } from '../components/charts/IncomeVsExpenseChart.jsx';
import { CategoryExpenseChart } from '../components/charts/CategoryExpenseChart.jsx';
import { SavingsGrowthChart } from '../components/charts/SavingsGrowthChart.jsx';

export const AnalyticsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency || 'INR';

  const now = new Date();
  const [month, setMonth] = useState(now.getUTCMonth() + 1);
  const [year, setYear] = useState(now.getUTCFullYear());
  const [timeframe, setTimeframe] = useState('monthly'); // 'weekly' | 'monthly' | 'yearly'
  const [loading, setLoading] = useState(true);

  const [weeklyReport, setWeeklyReport] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState([]);
  const [yearlyReport, setYearlyReport] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [insights, setInsights] = useState(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const startDate = new Date(Date.UTC(year, month - 1, 1)).toISOString().split('T')[0];
      const endDate = new Date(Date.UTC(year, month, 0)).toISOString().split('T')[0];

      const [weekly, monthly, yearly, categories, insightData] = await Promise.all([
        analyticsApi.weekly(),
        analyticsApi.monthly(year),
        analyticsApi.yearly(),
        analyticsApi.categoryBreakdown({ startDate, endDate }),
        analyticsApi.insights(month, year),
      ]);

      setWeeklyReport(weekly || []);
      setMonthlyReport(monthly || []);
      setYearlyReport(yearly || []);
      setCategoryData(categories || []);
      setInsights(insightData || null);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load analytics'), 'error');
    } finally {
      setLoading(false);
    }
  }, [month, year, showToast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const highest = insights?.highestSpendingCategory;

  const handleMonthlyReportDownload = async () => {
    try {
      const blob = await transactionApi.exportMonthlyCsv(month, year);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `smartspend-report-${year}-${String(month).padStart(2, '0')}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast('Monthly transaction report downloaded');
    } catch (err) {
      showToast(extractApiError(err, 'Could not download monthly report'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#332B39] dark:text-[#F2EDE4]">Analytics</h1>
          <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Weekly, monthly, and yearly reports with cumulative savings growth
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E3DDE7] bg-white/80 p-1 dark:border-[#304248] dark:bg-[#1C2B30]/80">
            {[
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'yearly', label: 'Yearly' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTimeframe(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  timeframe === tab.id
                    ? 'bg-[#76647F] text-white dark:bg-[#397C78] dark:text-[#F2EDE4]'
                    : 'text-[#766E79] hover:text-[#332B39] dark:text-[#A9B8B6] dark:hover:text-[#F2EDE4]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            className="input-field w-auto"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(Date.UTC(2026, m - 1, 1)).toLocaleString('en-US', {
                  month: 'long',
                  timeZone: 'UTC',
                })}
              </option>
            ))}
          </select>
          <input
            type="number"
            className="input-field w-24"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          />
          <button onClick={handleMonthlyReportDownload} className="btn-secondary">
            <Download className="h-4 w-4" /> Monthly Report CSV
          </button>
        </div>
      </div>

      {loading ? (
        <Spinner size="lg" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Highest Spending Category"
              value={highest ? highest.category : 'None'}
              subtitle={
                highest
                  ? `${formatCurrency(highest.totalAmount, currency)} (${highest.percentage}% of spend)`
                  : 'No expenses recorded'
              }
              icon={Award}
              iconColorClass="bg-[#E2D9E8] text-[#76647F] dark:bg-[#304248] dark:text-[#C5A477]"
            />
            <StatCard
              delayMs={50}
              title="Period Income"
              value={
                <AnimatedNumber
                  value={insights?.totalIncome ?? 0}
                  formatter={(v) => formatCurrency(v, currency)}
                />
              }
              icon={TrendingUp}
              iconColorClass="bg-[#3D7A68]/15 text-[#3D7A68] dark:bg-[#397C78]/25 dark:text-[#78AFA3]"
            />
            <StatCard
              delayMs={100}
              title="Period Expenses"
              value={
                <AnimatedNumber
                  value={insights?.totalExpenses ?? 0}
                  formatter={(v) => formatCurrency(v, currency)}
                />
              }
              icon={TrendingDown}
              iconColorClass="bg-[#B85462]/15 text-[#B85462] dark:bg-[#D97C84]/20 dark:text-[#E59AA2]"
            />
            <StatCard
              delayMs={150}
              title="Net Savings"
              value={
                <AnimatedNumber
                  value={insights?.netSavings ?? 0}
                  formatter={(v) => formatCurrency(v, currency)}
                />
              }
              subtitle={insights?.summaryNote}
              icon={Wallet}
              iconColorClass="bg-[#E2D9E8] text-[#604D6A] dark:bg-[#397C78]/25 dark:text-[#78AFA3]"
            />
          </div>

          {/* Focused Timeframe Report + Income vs Expense */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card animate-fade-up">
              <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
                {timeframe === 'weekly'
                  ? 'Weekly Expense Report (Last 7 Days)'
                  : timeframe === 'yearly'
                  ? 'Yearly Expense Trend'
                  : `Monthly Spending Trend (${year})`}
              </h2>
              <MonthlySpendingChart
                data={
                  timeframe === 'weekly'
                    ? weeklyReport
                    : timeframe === 'yearly'
                    ? yearlyReport
                    : monthlyReport
                }
                currency={currency}
                label={
                  timeframe === 'weekly'
                    ? 'Daily Expenses'
                    : timeframe === 'yearly'
                    ? 'Annual Expenses'
                    : 'Monthly Expenses'
                }
              />
            </div>

            <div className="card animate-fade-up">
              <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
                Monthly Income vs. Expense ({year})
              </h2>
              <IncomeVsExpenseChart data={monthlyReport} currency={currency} />
            </div>

            <div className="card animate-fade-up">
              <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
                Cumulative Savings Growth ({year})
              </h2>
              <SavingsGrowthChart monthlyData={monthlyReport} currency={currency} />
            </div>

            <div className="card animate-fade-up">
              <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
                Category-Wise Spending
              </h2>
              <CategoryExpenseChart data={categoryData} currency={currency} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

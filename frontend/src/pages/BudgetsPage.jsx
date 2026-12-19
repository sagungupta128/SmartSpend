import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, PiggyBank, AlertTriangle, X, Shield, Wallet, Activity } from 'lucide-react';
import { budgetApi } from '../api/budgetApi.js';
import { extractApiError } from '../api/axiosInstance.js';
import { EXPENSE_CATEGORIES } from '../constants/categories.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { getMonthLabel } from '../utils/formatDate.js';
import { Modal } from '../components/common/Modal.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { StatCard } from '../components/common/StatCard.jsx';
import { AnimatedNumber } from '../components/common/AnimatedNumber.jsx';
import { BudgetUtilizationChart } from '../components/charts/BudgetUtilizationChart.jsx';

export const BudgetsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency || 'INR';

  const now = new Date();
  const [month, setMonth] = useState(now.getUTCMonth() + 1);
  const [year, setYear] = useState(now.getUTCFullYear());
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ category: 'OVERALL', limitAmount: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dismissedKeys, setDismissedKeys] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('smartspend_dismissed_alerts') || '[]');
    } catch {
      return [];
    }
  });

  const loadBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await budgetApi.list(month, year);
      setBudgets(data || []);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load budgets'), 'error');
    } finally {
      setLoading(false);
    }
  }, [month, year, showToast]);

  useEffect(() => {
    loadBudgets();
  }, [loadBudgets]);

  const summary = useMemo(() => {
    const overall = budgets.find((b) => b.category === 'OVERALL');
    if (overall) {
      return {
        totalLimit: Number(overall.limitAmount || 0),
        totalSpent: Number(overall.spentAmount || 0),
        totalRemaining: Number(overall.remainingAmount || 0),
      };
    }
    const totalLimit = budgets.reduce((acc, b) => acc + Number(b.limitAmount || 0), 0);
    const totalSpent = budgets.reduce((acc, b) => acc + Number(b.spentAmount || 0), 0);
    return { totalLimit, totalSpent, totalRemaining: totalLimit - totalSpent };
  }, [budgets]);

  const openCreate = () => {
    setEditing(null);
    setForm({ category: 'OVERALL', limitAmount: '' });
    setModalOpen(true);
  };

  const openEdit = (budget) => {
    setEditing(budget);
    setForm({ category: budget.category, limitAmount: String(budget.limitAmount) });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await budgetApi.update(editing.id, {
          category: form.category,
          month,
          year,
          limitAmount: Number(form.limitAmount),
        });
        showToast('Budget updated');
      } else {
        await budgetApi.create({
          category: form.category,
          month,
          year,
          limitAmount: Number(form.limitAmount),
        });
        showToast('Budget created');
      }
      setModalOpen(false);
      loadBudgets();
    } catch (err) {
      showToast(extractApiError(err, 'Could not save budget'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await budgetApi.remove(deleteTarget.id);
      showToast('Budget deleted');
      setDeleteTarget(null);
      loadBudgets();
    } catch (err) {
      showToast(extractApiError(err, 'Could not delete budget'), 'error');
    }
  };

  const warningBudgets = budgets.filter(
    (b) =>
      (b.alertStatus === 'WARNING_80' || b.alertStatus === 'EXCEEDED_100') &&
      !dismissedKeys.includes(`${b.id}:${b.alertStatus}`)
  );

  const dismissAlert = (b) => {
    const key = `${b.id}:${b.alertStatus}`;
    const next = Array.from(new Set([...dismissedKeys, key]));
    setDismissedKeys(next);
    sessionStorage.setItem('smartspend_dismissed_alerts', JSON.stringify(next));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#332B39] dark:text-[#F2EDE4]">
            Budget Management — {getMonthLabel(month, year)}
          </h1>
          <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Configure monthly spending limits and track 80% & 100% alerts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            min={2020}
            max={2050}
            onChange={(e) => setYear(Number(e.target.value))}
          />
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Create Budget
          </button>
        </div>
      </div>

      {warningBudgets.length > 0 && (
        <div className="space-y-2">
          {warningBudgets.map((b) => (
            <div
              key={b.id}
              className={`animate-fade-up flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm backdrop-blur-sm ${
                b.alertStatus === 'EXCEEDED_100'
                  ? 'border-[#B85462]/40 bg-[#B85462]/10 text-[#8F3542] dark:border-[#D97C84]/45 dark:bg-[#D97C84]/15 dark:text-[#E59AA2]'
                  : 'border-[#B58443]/40 bg-[#B58443]/10 text-[#7F5926] dark:border-[#C5A477]/45 dark:bg-[#C5A477]/15 dark:text-[#E5C99F]'
              }`}
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  <strong>{b.category === 'OVERALL' ? 'Overall Monthly Budget' : b.category}</strong>{' '}
                  is at <strong>{b.percentageUsed}%</strong> ({formatCurrency(b.spentAmount, currency)}{' '}
                  of {formatCurrency(b.limitAmount, currency)}).
                </span>
              </div>
              <button
                type="button"
                onClick={() => dismissAlert(b)}
                className="rounded p-1 opacity-70 hover:opacity-100"
                aria-label="Dismiss alert"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="No budgets for this month"
          description="Set an overall monthly budget or category-specific limits to track spending."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Budget Cap"
              value={<AnimatedNumber value={summary.totalLimit} formatter={(v) => formatCurrency(v, currency)} />}
              icon={Shield}
              iconColorClass="bg-[#E2D9E8] text-[#76647F] dark:bg-[#304248] dark:text-[#C5A477]"
            />
            <StatCard
              title="Tracked Spend"
              value={<AnimatedNumber value={summary.totalSpent} formatter={(v) => formatCurrency(v, currency)} />}
              icon={Activity}
              iconColorClass="bg-[#B85462]/15 text-[#B85462] dark:bg-[#D97C84]/20 dark:text-[#E59AA2]"
            />
            <StatCard
              title="Remaining Budget"
              value={<AnimatedNumber value={summary.totalRemaining} formatter={(v) => formatCurrency(v, currency)} />}
              icon={Wallet}
              iconColorClass="bg-[#3D7A68]/15 text-[#3D7A68] dark:bg-[#397C78]/25 dark:text-[#78AFA3]"
            />
          </div>

          <div className="card animate-fade-up">
            <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
              Category Utilization Breakdown
            </h2>
            <BudgetUtilizationChart budgets={budgets} currency={currency} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {budgets.map((b, idx) => {
              const pct = Math.min(100, b.percentageUsed);
              const barClass =
                b.alertStatus === 'EXCEEDED_100'
                  ? 'bg-[#B85462] dark:bg-[#D97C84]'
                  : b.alertStatus === 'WARNING_80'
                  ? 'bg-[#B58443] dark:bg-[#C5A477]'
                  : 'bg-[#76647F] dark:bg-[#397C78]';
              const badgeClass =
                b.alertStatus === 'EXCEEDED_100'
                  ? 'bg-[#B85462]/15 text-[#B85462] dark:bg-[#D97C84]/20 dark:text-[#E59AA2]'
                  : b.alertStatus === 'WARNING_80'
                  ? 'bg-[#B58443]/15 text-[#8A6128] dark:bg-[#C5A477]/20 dark:text-[#E5C99F]'
                  : 'bg-[#E2D9E8] text-[#604D6A] dark:bg-[#397C78]/25 dark:text-[#78AFA3]';

              return (
                <div
                  key={b.id}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  className="card animate-fade-up space-y-3 hover:-translate-y-0.5 hover:border-[#B3A3BC] dark:hover:border-[#78AFA3]"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-[#332B39] dark:text-[#F2EDE4]">
                        {b.category === 'OVERALL' ? 'Overall Monthly Budget' : b.category}
                      </h3>
                      <span
                        className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                      >
                        {b.alertStatus === 'EXCEEDED_100'
                          ? 'Exceeded (100%+)'
                          : b.alertStatus === 'WARNING_80'
                          ? 'Warning (80%+)'
                          : 'On Track'}{' '}
                        • {b.percentageUsed}%
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(b)}
                        className="rounded-lg p-1.5 text-[#766E79] hover:bg-[#E2D9E8] hover:text-[#76647F] dark:text-[#A9B8B6] dark:hover:bg-[#304248] dark:hover:text-[#78AFA3]"
                        aria-label="Edit budget"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(b)}
                        className="rounded-lg p-1.5 text-[#766E79] hover:bg-[#B85462]/15 hover:text-[#B85462] dark:text-[#A9B8B6] dark:hover:bg-[#D97C84]/20 dark:hover:text-[#E59AA2]"
                        aria-label="Delete budget"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2D9E8] dark:bg-[#304248]">
                    <div
                      className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="num-tabular flex justify-between text-xs text-[#766E79] dark:text-[#A9B8B6]">
                    <span>Spent: {formatCurrency(b.spentAmount, currency)}</span>
                    <span>Limit: {formatCurrency(b.limitAmount, currency)}</span>
                  </div>

                  <p className="num-tabular text-xs font-semibold text-[#332B39] dark:text-[#78AFA3]">
                    {b.remainingAmount >= 0
                      ? `Remaining: ${formatCurrency(b.remainingAmount, currency)}`
                      : `Over limit by ${formatCurrency(Math.abs(b.remainingAmount), currency)}`}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Monthly Budget' : 'Create Monthly Budget'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Category Scope</label>
            <select
              className="input-field"
              value={form.category}
              disabled={Boolean(editing)}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="OVERALL">Overall Monthly Budget</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Monthly Limit Amount</label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              className="input-field"
              placeholder="15000"
              value={form.limitAmount}
              onChange={(e) => setForm({ ...form, limitAmount: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editing ? 'Save Changes' : 'Create Budget'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Budget"
        message={`Are you sure you want to delete the budget for "${deleteTarget?.category}"?`}
      />
    </div>
  );
};

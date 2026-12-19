import { useState, useEffect } from 'react';
import { Plus, Target, Pencil, Trash2, Coins } from 'lucide-react';
import { savingsGoalApi } from '../api/savingsGoalApi.js';
import { extractApiError } from '../api/axiosInstance.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate, toInputDate } from '../utils/formatDate.js';
import { getGoalCover } from '../assets/goalCovers.js';
import { Modal } from '../components/common/Modal.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { GoalComparisonChart } from '../components/charts/GoalComparisonChart.jsx';

export const SavingsGoalsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency || 'INR';

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failedImages, setFailedImages] = useState({});

  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState({
    title: '',
    targetAmount: '',
    savedAmount: '0',
    targetDate: '',
  });

  const [addTarget, setAddTarget] = useState(null);
  const [addAmount, setAddAmount] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadGoals = async () => {
    setLoading(true);
    try {
      const data = await savingsGoalApi.list();
      setGoals(data || []);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load savings goals'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const openCreate = () => {
    setEditingGoal(null);
    setForm({ title: '', targetAmount: '', savedAmount: '0', targetDate: '' });
    setFormOpen(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title,
      targetAmount: String(goal.targetAmount),
      savedAmount: String(goal.savedAmount),
      targetDate: goal.targetDate ? toInputDate(goal.targetDate) : '',
    });
    setFormOpen(true);
  };

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: form.title.trim(),
        targetAmount: Number(form.targetAmount),
        savedAmount: Number(form.savedAmount || 0),
        targetDate: form.targetDate || null,
      };
      if (editingGoal) {
        await savingsGoalApi.update(editingGoal.id, payload);
        showToast('Savings goal updated');
      } else {
        await savingsGoalApi.create(payload);
        showToast('Savings goal created');
      }
      setFormOpen(false);
      loadGoals();
    } catch (err) {
      showToast(extractApiError(err, 'Could not save goal'), 'error');
    }
  };

  const handleAddSavings = async (e) => {
    e.preventDefault();
    try {
      await savingsGoalApi.addSavings(addTarget.id, Number(addAmount));
      showToast('Savings contribution recorded');
      setAddTarget(null);
      setAddAmount('');
      loadGoals();
    } catch (err) {
      showToast(extractApiError(err, 'Could not add savings'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await savingsGoalApi.remove(deleteTarget.id);
      showToast('Savings goal deleted');
      setDeleteTarget(null);
      loadGoals();
    } catch (err) {
      showToast(extractApiError(err, 'Could not delete goal'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#332B39] dark:text-[#F2EDE4]">Savings Goals</h1>
          <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Create financial milestones, visualize progress, and log contributions
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Create Goal
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No savings goals yet"
          description="Set a target amount and start building toward your milestones."
        />
      ) : (
        <>
          <div className="card animate-fade-up">
            <h2 className="mb-4 text-base font-bold text-[#332B39] dark:text-[#F2EDE4]">
              Saved Amount vs. Target Amount
            </h2>
            <GoalComparisonChart goals={goals} currency={currency} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {goals.map((g, idx) => {
              const remaining = Math.max(0, g.remainingAmount ?? g.targetAmount - g.savedAmount);
              const pct = Math.min(100, g.progressPercentage ?? 0);
              const completed = Boolean(g.completed ?? pct >= 100);
              const cover = getGoalCover(g.title);

              return (
                <div
                  key={g.id}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className="card animate-fade-up flex flex-col justify-between overflow-hidden p-0 hover:-translate-y-0.5 hover:border-[#B3A3BC] dark:hover:border-[#78AFA3]"
                >
                  {/* Goal Cover Photograph Banner */}
                  <div className="relative h-36 w-full overflow-hidden bg-[#E2D9E8] dark:bg-[#101B20]">
                    {!failedImages[g.id] ? (
                      <img
                        src={cover.image}
                        alt={cover.label}
                        onError={() => setFailedImages((prev) => ({ ...prev, [g.id]: true }))}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E2D9E8] to-[#B3A3BC]/40 dark:from-[#1C2B30] dark:to-[#397C78]/30">
                        <Target className="h-8 w-8 text-[#76647F] dark:text-[#78AFA3]" />
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#332B39]/75 via-[#332B39]/20 to-transparent dark:from-[#101B20]/85" />

                    <span
                      className={`absolute left-3.5 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold backdrop-blur-md ${
                        completed
                          ? 'bg-[#3D7A68]/90 text-white dark:bg-[#397C78]/90 dark:text-[#F2EDE4]'
                          : 'bg-white/85 text-[#332B39] dark:bg-[#1C2B30]/85 dark:text-[#F2EDE4]'
                      }`}
                    >
                      {completed ? 'Completed' : 'In Progress'} • {pct}%
                    </span>

                    <div className="absolute right-2.5 top-2.5 flex gap-1">
                      <button
                        onClick={() => openEdit(g)}
                        aria-label="Edit savings goal"
                        className="rounded-lg bg-white/85 p-1.5 text-[#332B39] backdrop-blur-md transition hover:bg-white dark:bg-[#1C2B30]/85 dark:text-[#F2EDE4] dark:hover:bg-[#304248]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(g)}
                        aria-label="Delete savings goal"
                        className="rounded-lg bg-white/85 p-1.5 text-[#B85462] backdrop-blur-md transition hover:bg-white dark:bg-[#1C2B30]/85 dark:text-[#E59AA2] dark:hover:bg-[#304248]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="absolute bottom-2.5 left-3.5 right-3.5">
                      <h3 className="truncate text-lg font-bold text-white">{g.title}</h3>
                      {g.targetDate && (
                        <p className="text-[11px] text-white/85">
                          Target date: {formatDate(g.targetDate)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Financial Progress Details */}
                  <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                    <div className="space-y-2">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2D9E8] dark:bg-[#304248]">
                        <div
                          className="h-full rounded-full bg-[#3D7A68] transition-[width] duration-700 ease-out dark:bg-[#78AFA3]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="num-tabular flex justify-between text-xs text-[#766E79] dark:text-[#A9B8B6]">
                        <span>Saved: {formatCurrency(g.savedAmount, currency)}</span>
                        <span>Target: {formatCurrency(g.targetAmount, currency)}</span>
                      </div>
                      <p className="num-tabular text-xs font-semibold text-[#332B39] dark:text-[#F2EDE4]">
                        Remaining: {formatCurrency(remaining, currency)}
                      </p>
                      {g.progressSummary && (
                        <p className="text-xs text-[#76647F] dark:text-[#C5A477]">
                          {g.progressSummary}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setAddTarget(g);
                        setAddAmount('');
                      }}
                      className="btn-secondary w-full"
                    >
                      <Coins className="h-4 w-4 text-[#76647F] dark:text-[#C5A477]" /> Add Savings
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <div>
            <label className="label-text">Goal Title</label>
            <input
              type="text"
              required
              maxLength={100}
              className="input-field"
              placeholder="e.g., Europe Travel Fund or Home Downpayment"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Target Amount</label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                className="input-field"
                value={form.targetAmount}
                onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Saved Amount</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input-field"
                value={form.savedAmount}
                onChange={(e) => setForm({ ...form, savedAmount: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label-text">Target Date (Optional)</label>
            <input
              type="date"
              className="input-field"
              value={form.targetDate}
              onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingGoal ? 'Save Changes' : 'Create Goal'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(addTarget)}
        onClose={() => setAddTarget(null)}
        title={`Add Savings to ${addTarget?.title || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddSavings} className="space-y-4">
          <div>
            <label className="label-text">Amount to Add</label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              className="input-field"
              placeholder="1000"
              value={addAmount}
              onChange={(e) => setAddAmount(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Savings
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Savings Goal"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
};

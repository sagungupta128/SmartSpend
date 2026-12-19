import { useEffect, useState } from 'react';
import { Modal } from '../common/Modal.jsx';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/categories.js';
import { toInputDate } from '../../utils/formatDate.js';

export const TransactionModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'EXPENSE',
    category: EXPENSE_CATEGORIES[0],
    transactionDate: toInputDate(),
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        title: initialData.title || '',
        amount: String(initialData.amount ?? ''),
        type: initialData.type || 'EXPENSE',
        category: initialData.category || EXPENSE_CATEGORIES[0],
        transactionDate: toInputDate(initialData.transactionDate),
        description: initialData.description || '',
      });
    } else {
      setForm({
        title: '',
        amount: '',
        type: 'EXPENSE',
        category: EXPENSE_CATEGORIES[0],
        transactionDate: toInputDate(),
        description: '',
      });
    }
  }, [isOpen, initialData]);

  const categories = form.type === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType) => {
    const nextCats = nextType === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextCats.includes(prev.category) ? prev.category : nextCats[0],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        amount: Number(form.amount),
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Transaction' : 'Add Transaction'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#E2D9E8]/70 p-1 dark:bg-[#101B20]">
          {['EXPENSE', 'INCOME'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleTypeSwitch(type)}
              className={`rounded-md py-2 text-sm font-semibold transition ${
                form.type === type
                  ? type === 'EXPENSE'
                    ? 'bg-[#B85462] text-white dark:bg-[#C2616D]'
                    : 'bg-[#3D7A68] text-white dark:bg-[#397C78] dark:text-[#F2EDE4]'
                  : 'text-[#766E79] hover:text-[#332B39] dark:text-[#A9B8B6] dark:hover:text-[#F2EDE4]'
              }`}
            >
              {type === 'EXPENSE' ? 'Expense' : 'Income'}
            </button>
          ))}
        </div>

        <div>
          <label className="label-text">Transaction Title</label>
          <input
            type="text"
            required
            maxLength={120}
            className="input-field"
            placeholder="e.g., Grocery Shopping or Monthly Salary"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Amount</label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              className="input-field"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>

          <div>
            <label className="label-text">Date</label>
            <input
              type="date"
              required
              className="input-field"
              value={form.transactionDate}
              onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="label-text">Category</label>
          <select
            className="input-field"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-text">Description</label>
          <textarea
            rows={2}
            maxLength={500}
            className="input-field resize-none"
            placeholder="Optional notes about this transaction..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting
              ? 'Saving...'
              : initialData
              ? 'Update Transaction'
              : 'Save Transaction'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

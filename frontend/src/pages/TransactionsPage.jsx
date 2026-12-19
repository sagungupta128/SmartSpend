import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Download,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';
import { transactionApi } from '../api/transactionApi.js';
import { extractApiError } from '../api/axiosInstance.js';
import { ALL_CATEGORIES } from '../constants/categories.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';
import { TransactionModal } from '../components/transactions/TransactionModal.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { Spinner } from '../components/common/Spinner.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';

export const TransactionsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency || 'INR';

  const [transactions, setTransactions] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 1, totalElements: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [filters, setFilters] = useState({
    category: '',
    type: '',
    startDate: '',
    endDate: '',
  });
  const [sortBy, setSortBy] = useState({ field: 'transactionDate', dir: 'desc' });
  const [page, setPage] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await transactionApi.list({
        page,
        size: 10,
        search: debouncedSearch || undefined,
        category: filters.category || undefined,
        type: filters.type || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
      });
      setTransactions(res.content || res.items || []);
      setPageInfo({
        page: res.number ?? 0,
        totalPages: Math.max(1, res.totalPages ?? 1),
        totalElements: res.totalElements ?? 0,
      });
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load transactions'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, filters, showToast]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const sortedTransactions = useMemo(() => {
    const items = [...transactions];
    items.sort((a, b) => {
      let cmp = 0;
      if (sortBy.field === 'amount') {
        cmp = Number(a.amount ?? 0) - Number(b.amount ?? 0);
      } else if (sortBy.field === 'title') {
        cmp = String(a.title || '').localeCompare(String(b.title || ''));
      } else if (sortBy.field === 'category') {
        cmp = String(a.category || '').localeCompare(String(b.category || ''));
      } else {
        cmp = String(a.transactionDate || '').localeCompare(String(b.transactionDate || ''));
      }
      return sortBy.dir === 'asc' ? cmp : -cmp;
    });
    return items;
  }, [transactions, sortBy]);

  const toggleSort = (field) => {
    setSortBy((prev) =>
      prev.field === field
        ? { field, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { field, dir: field === 'amount' || field === 'transactionDate' ? 'desc' : 'asc' }
    );
  };

  const updateFilter = (key, value) => {
    setPage(0);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (payload) => {
    try {
      if (editingTx) {
        await transactionApi.update(editingTx.id, payload);
        showToast('Transaction updated');
      } else {
        await transactionApi.create(payload);
        showToast('Transaction added');
      }
      loadTransactions();
    } catch (err) {
      showToast(extractApiError(err, 'Could not save transaction'), 'error');
      throw err;
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await transactionApi.remove(deleteTarget.id);
      showToast('Transaction deleted');
      setDeleteTarget(null);
      loadTransactions();
    } catch (err) {
      showToast(extractApiError(err, 'Could not delete transaction'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadCsv = async () => {
    try {
      const blob = await transactionApi.exportCsv({
        search: debouncedSearch || undefined,
        category: filters.category || undefined,
        type: filters.type || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'smartspend-transactions.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast('Transaction report downloaded');
    } catch (err) {
      showToast(extractApiError(err, 'CSV export failed'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#332B39] dark:text-[#F2EDE4]">Transactions</h1>
          <p className="text-sm text-[#766E79] dark:text-[#A9B8B6]">
            Search, filter, sort, and export your income and expense ledger
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={handleDownloadCsv} className="btn-secondary">
            <Download className="h-4 w-4" /> Download CSV
          </button>
          <button
            onClick={() => {
              setEditingTx(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> Add Transaction
          </button>
        </div>
      </div>

      {/* Filters + Page Sort */}
      <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#76647F] dark:text-[#A9B8B6]" />
          <input
            type="text"
            className="input-field pl-9"
            placeholder="Search title or description..."
            value={search}
            onChange={(e) => {
              setPage(0);
              setSearch(e.target.value);
            }}
          />
        </div>

        <select
          className="input-field"
          value={filters.type}
          onChange={(e) => updateFilter('type', e.target.value)}
        >
          <option value="">All Types</option>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </select>

        <select
          className="input-field"
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="input-field"
          value={filters.startDate}
          onChange={(e) => updateFilter('startDate', e.target.value)}
          aria-label="Start date"
        />

        <input
          type="date"
          className="input-field"
          value={filters.endDate}
          onChange={(e) => updateFilter('endDate', e.target.value)}
          aria-label="End date"
        />

        <select
          aria-label="Sort current page"
          className="input-field"
          value={`${sortBy.field}:${sortBy.dir}`}
          onChange={(e) => {
            const [field, dir] = e.target.value.split(':');
            setSortBy({ field, dir });
          }}
        >
          <option value="transactionDate:desc">Newest First</option>
          <option value="transactionDate:asc">Oldest First</option>
          <option value="amount:desc">Highest Amount</option>
          <option value="amount:asc">Lowest Amount</option>
          <option value="title:asc">Title (A–Z)</option>
        </select>
      </div>

      {/* Table / Mobile Card List */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <Spinner />
        ) : sortedTransactions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ArrowLeftRight}
              title="No transactions found"
              description="Record a new transaction or adjust your filters to see matching records."
            />
          </div>
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E3DDE7] bg-[#E2D9E8]/45 text-xs uppercase text-[#766E79] dark:border-[#304248] dark:bg-[#101B20]/70 dark:text-[#A9B8B6]">
                  <tr>
                    <th className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('title')}
                        className="inline-flex items-center gap-1 font-semibold hover:text-[#332B39] dark:hover:text-[#F2EDE4]"
                      >
                        Title & Description <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('category')}
                        className="inline-flex items-center gap-1 font-semibold hover:text-[#332B39] dark:hover:text-[#F2EDE4]"
                      >
                        Category <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('transactionDate')}
                        className="inline-flex items-center gap-1 font-semibold hover:text-[#332B39] dark:hover:text-[#F2EDE4]"
                      >
                        Date <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('amount')}
                        className="inline-flex items-center gap-1 font-semibold hover:text-[#332B39] dark:hover:text-[#F2EDE4]"
                      >
                        Amount <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DDE7] dark:divide-[#304248]">
                  {sortedTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition hover:bg-[#F2EFF4]/75 dark:hover:bg-[#304248]/35"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#332B39] dark:text-[#F2EDE4]">{tx.title}</p>
                        {tx.description && (
                          <p className="max-w-xs truncate text-xs text-[#766E79] dark:text-[#A9B8B6]">
                            {tx.description}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[#766E79] dark:text-[#A9B8B6]">
                        {tx.category}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            tx.type === 'INCOME'
                              ? 'bg-[#3D7A68]/15 text-[#3D7A68] dark:bg-[#397C78]/25 dark:text-[#78AFA3]'
                              : 'bg-[#B85462]/15 text-[#B85462] dark:bg-[#D97C84]/20 dark:text-[#E59AA2]'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[#766E79] dark:text-[#A9B8B6]">
                        {formatDate(tx.transactionDate)}
                      </td>
                      <td
                        className={`num-tabular px-5 py-3.5 text-right font-bold ${
                          tx.type === 'INCOME'
                            ? 'text-[#3D7A68] dark:text-[#78AFA3]'
                            : 'text-[#B85462] dark:text-[#E59AA2]'
                        }`}
                      >
                        {tx.type === 'INCOME' ? '+' : '-'}
                        {formatCurrency(tx.amount, currency)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            onClick={() => {
                              setEditingTx(tx);
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-[#766E79] hover:bg-[#E2D9E8] hover:text-[#76647F] dark:text-[#A9B8B6] dark:hover:bg-[#304248] dark:hover:text-[#78AFA3]"
                            title="Edit transaction"
                            aria-label="Edit transaction"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(tx)}
                            className="rounded-lg p-1.5 text-[#766E79] hover:bg-[#B85462]/15 hover:text-[#B85462] dark:text-[#A9B8B6] dark:hover:bg-[#D97C84]/20 dark:hover:text-[#E59AA2]"
                            title="Delete transaction"
                            aria-label="Delete transaction"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-[#E3DDE7] dark:divide-[#304248] md:hidden">
              {sortedTransactions.map((tx) => (
                <div key={tx.id} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#332B39] dark:text-[#F2EDE4]">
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
                  {tx.description && (
                    <p className="text-xs text-[#766E79] dark:text-[#A9B8B6]">{tx.description}</p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        tx.type === 'INCOME'
                          ? 'bg-[#3D7A68]/15 text-[#3D7A68] dark:bg-[#397C78]/25 dark:text-[#78AFA3]'
                          : 'bg-[#B85462]/15 text-[#B85462] dark:bg-[#D97C84]/20 dark:text-[#E59AA2]'
                      }`}
                    >
                      {tx.type}
                    </span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditingTx(tx);
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-[#766E79] hover:bg-[#E2D9E8] dark:text-[#A9B8B6] dark:hover:bg-[#304248]"
                        aria-label="Edit transaction"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(tx)}
                        className="rounded-lg p-1.5 text-[#766E79] hover:bg-[#B85462]/15 hover:text-[#B85462] dark:text-[#A9B8B6]"
                        aria-label="Delete transaction"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {pageInfo.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#E3DDE7] px-5 py-3 text-sm dark:border-[#304248]">
            <span className="text-[#766E79] dark:text-[#A9B8B6]">
              Page {pageInfo.page + 1} of {pageInfo.totalPages} ({pageInfo.totalElements} records)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 0}
                onClick={() => setPage((p) => p - 1)}
                className="btn-secondary px-3 py-1.5 disabled:opacity-50"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={page + 1 >= pageInfo.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3 py-1.5 disabled:opacity-50"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        initialData={editingTx}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
      />
    </div>
  );
};

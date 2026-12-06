'use client';

import { useState, useEffect, useCallback } from 'react';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  date: string;
  category_id: string;
  category_name: string;
  category_icon: string;
  category_color: string;
  payment_method: string;
  is_recurring: boolean;
  recurring_frequency: string;
  notes: string;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: string;
}

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash 💵' },
  { value: 'upi', label: 'UPI / QR 📱' },
  { value: 'credit_card', label: 'Credit Card 💳' },
  { value: 'debit_card', label: 'Debit Card 💳' },
  { value: 'bank_transfer', label: 'Bank Transfer / NEFT 🏦' },
  { value: 'wallet', label: 'Digital Wallet 👛' },
];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState({ type: '', category: '', search: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    category_id: '',
    payment_method: 'upi',
    is_recurring: false,
    recurring_frequency: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '15' });
    if (filter.type) params.set('type', filter.type);
    if (filter.category) params.set('category', filter.category);
    if (filter.search) params.set('search', filter.search);

    try {
      const res = await fetch(`/api/transactions?${params}`);
      const data = await res.json();
      setTransactions(data.transactions || []);
      setTotalPages(data.totalPages || 1);
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }),
      });
      if (res.ok) {
        setShowForm(false);
        setForm({
          type: 'expense',
          amount: '',
          description: '',
          date: new Date().toISOString().split('T')[0],
          category_id: '',
          payment_method: 'upi',
          is_recurring: false,
          recurring_frequency: '',
          notes: '',
        });
        fetchTransactions();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently remove this transaction entry?')) return;
    await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    fetchTransactions();
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(n);

  const filteredCategories = categories.filter((c) => c.type === form.type);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Module 1: Normalized Ledger
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            💳 Smart Transaction Capture &amp; Tagging
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Record, auto-classify, filter and audit all cash flows with payment instrument tracing
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-emerald text-xs sm:text-sm py-2 px-4 rounded-xl flex items-center gap-2 cursor-pointer shadow-lg self-start sm:self-auto"
        >
          <span>{showForm ? '✕ Close Form' : '+ Record Transaction'}</span>
        </button>
      </div>

      {/* Add Transaction Drawer */}
      {showForm && (
        <div className="obsidian-card p-6 border-emerald-500/30 bg-slate-950/90 shadow-2xl space-y-5">
          <h2 className="text-sm font-bold text-white tracking-wide">
            Record New Ledger Entry
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type selector toggle */}
            <div className="flex gap-2 max-w-sm">
              <button
                type="button"
                onClick={() => setForm({ ...form, type: 'expense', category_id: '' })}
                className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                  form.type === 'expense'
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 shadow-sm'
                    : 'bg-slate-900/60 text-slate-400 border-white/[0.06] hover:bg-slate-900'
                }`}
              >
                📉 Expense Outflow
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, type: 'income', category_id: '' })}
                className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                  form.type === 'income'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm'
                    : 'bg-slate-900/60 text-slate-400 border-white/[0.06] hover:bg-slate-900'
                }`}
              >
                📈 Income Inflow
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="modern-input"
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Category</label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="modern-input"
                  required
                >
                  <option value="">Select category</option>
                  {filteredCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.icon} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="modern-input"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Payment Instrument</label>
                <select
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  className="modern-input"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description / Vendor</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="modern-input"
                  placeholder="e.g. Swiggy, Amazon Prime, Metro Card Recharge"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Audit Notes (Optional)</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="modern-input"
                  placeholder="Invoice #, business expense, etc."
                />
              </div>
            </div>

            {/* Recurring Subscription Toggle */}
            <div className="flex items-center gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 font-medium">
                <input
                  type="checkbox"
                  checked={form.is_recurring}
                  onChange={(e) => setForm({ ...form, is_recurring: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-0 w-4 h-4"
                />
                <span>Recurring Subscription or Fixed Commitment</span>
              </label>

              {form.is_recurring && (
                <select
                  value={form.recurring_frequency}
                  onChange={(e) => setForm({ ...form, recurring_frequency: e.target.value })}
                  className="modern-input max-w-xs py-1 text-xs"
                >
                  <option value="monthly">Monthly frequency</option>
                  <option value="weekly">Weekly frequency</option>
                  <option value="yearly">Yearly frequency</option>
                  <option value="daily">Daily frequency</option>
                </select>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-ghost-glow text-xs py-2 px-3.5 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-emerald text-xs py-2 px-4 rounded-xl cursor-pointer disabled:opacity-50"
              >
                <span>{submitting ? 'Writing to DB...' : 'Save to Ledger →'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Matrix */}
      <div className="obsidian-card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <input
              type="text"
              placeholder="🔍 Search vendor, remarks, or notes..."
              value={filter.search}
              onChange={(e) => {
                setFilter({ ...filter, search: e.target.value });
                setPage(1);
              }}
              className="modern-input text-xs"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={filter.type}
              onChange={(e) => {
                setFilter({ ...filter, type: e.target.value });
                setPage(1);
              }}
              className="modern-input text-xs"
            >
              <option value="">All Cash Flows</option>
              <option value="income">📈 Inflow Only</option>
              <option value="expense">📉 Outflow Only</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={filter.category}
              onChange={(e) => {
                setFilter({ ...filter, category: e.target.value });
                setPage(1);
              }}
              className="modern-input text-xs"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Transactions Ledger Table */}
      <div className="obsidian-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 loading-shimmer rounded-xl" />
            ))}
          </div>
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider border-b border-white/[0.08]">
                <tr>
                  <th className="py-3.5 px-4">Transaction / Vendor</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Instrument</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{t.description || 'Transaction'}</div>
                      {t.notes && <div className="text-[11px] text-slate-400 mt-0.5">{t.notes}</div>}
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-white/[0.08] font-semibold text-slate-300">
                        <span>{t.category_icon || '📁'}</span>
                        <span>{t.category_name}</span>
                      </span>
                    </td>

                    <td className="py-3 px-4 text-slate-400">
                      {new Date(t.date).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>

                    <td className="py-3 px-4">
                      <div className="text-slate-300 capitalize">{t.payment_method.replace('_', ' ')}</div>
                      {t.is_recurring && (
                        <span className="text-[10px] text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded-full border border-cyan-800/60 mt-0.5 inline-block font-semibold">
                          🔄 {t.recurring_frequency}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-black text-sm">
                      <span className={t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}>
                        {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 transition-colors rounded-lg hover:bg-slate-900"
                        title="Delete record"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-500 text-xs">
            No transactions match the selected filter criteria.
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-ghost-glow text-xs py-1.5 px-3 rounded-lg disabled:opacity-40"
          >
            ← Previous
          </button>
          <span className="text-xs text-slate-400 px-3 font-medium">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="btn-ghost-glow text-xs py-1.5 px-3 rounded-lg disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

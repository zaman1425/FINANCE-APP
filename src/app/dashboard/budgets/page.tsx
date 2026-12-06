'use client';

import { useState, useEffect, useCallback } from 'react';

interface Budget {
  id: string;
  category_id: string;
  category_name: string;
  category_icon: string;
  category_color: string;
  amount: number;
  spent: number;
  month: number;
  year: number;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: string;
}

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [form, setForm] = useState({ category_id: '', amount: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/budgets?month=${month}&year=${year}`);
      const data = await res.json();
      setBudgets(data.budgets || []);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => setCategories((d.categories || []).filter((c: Category) => c.type === 'expense')));
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category_id: form.category_id,
          amount: parseFloat(form.amount),
          month,
          year,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setForm({ category_id: '', amount: '' });
        fetchBudgets();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this category ceiling?')) return;
    await fetch(`/api/budgets/${id}`, { method: 'DELETE' });
    fetchBudgets();
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(n);

  const totalBudget = budgets.reduce((sum, b) => sum + parseFloat(String(b.amount)), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + parseFloat(String(b.spent)), 0);
  const overallPct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Module 3: Adaptive Ceiling Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            🎯 Adaptive Budget Allocations
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Configure dynamic category limits with proactive 80% and 100% threshold enforcement
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            className="modern-input max-w-xs py-2 text-xs"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(2024, m - 1, 1).toLocaleString('en-IN', { month: 'long' })}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="modern-input w-28 py-2 text-xs"
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-emerald text-xs py-2 px-4 rounded-xl cursor-pointer shadow-lg"
          >
            <span>{showForm ? '✕ Close' : '+ Configure Ceiling'}</span>
          </button>
        </div>
      </div>

      {/* Aggregate Ceiling Status Capsule */}
      <div className="obsidian-card p-6 border-white/[0.1]">
        <div className="grid md:grid-cols-3 gap-6 items-center">
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Monthly Budget Allocation</p>
            <p className="text-3xl font-black text-white mt-1 tracking-tight">
              {fmt(totalBudget)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Current Month Outflow Used</p>
            <p className={`text-3xl font-black mt-1 tracking-tight ${overallPct >= 100 ? 'text-rose-400' : 'text-slate-100'}`}>
              {fmt(totalSpent)}
            </p>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="text-slate-400 font-medium">Aggregate Utilization</span>
              <span className={`font-bold ${overallPct >= 100 ? 'text-rose-400' : overallPct >= 80 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {overallPct.toFixed(1)}%
              </span>
            </div>
            <div className="fin-progress-track">
              <div
                className="fin-progress-bar"
                style={{
                  width: `${Math.min(100, overallPct)}%`,
                  background: overallPct >= 100
                    ? 'linear-gradient(90deg, #f43f5e, #e11d48)'
                    : overallPct >= 80
                    ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                    : 'linear-gradient(90deg, #10b981, #059669)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Set Budget Ceiling Drawer */}
      {showForm && (
        <div className="obsidian-card p-6 border-emerald-500/30 bg-slate-950/90 shadow-2xl space-y-4">
          <h2 className="text-sm font-bold text-white tracking-wide">
            Configure Category Budget Limit
          </h2>

          <form onSubmit={handleSubmit} className="grid md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Expense Vertical</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="modern-input text-xs"
                required
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Monthly Ceiling (₹)</label>
              <input
                type="number"
                min="100"
                step="100"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="modern-input text-xs"
                placeholder="e.g. 8000"
                required
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="btn-emerald text-xs py-2.5 px-4 rounded-xl cursor-pointer disabled:opacity-50"
            >
              <span>{submitting ? 'Applying Limit...' : 'Enforce Budget Ceiling →'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Budgets Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="obsidian-card p-6 h-48 loading-shimmer" />
          ))}
        </div>
      ) : budgets.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.map((b) => {
            const amount = parseFloat(String(b.amount));
            const spent = parseFloat(String(b.spent));
            const pct = amount > 0 ? (spent / amount) * 100 : 0;
            const remaining = amount - spent;
            const isWarning = pct >= 80 && pct < 100;
            const isExceeded = pct >= 100;

            return (
              <div key={b.id} className="obsidian-card p-6 relative group flex flex-col justify-between space-y-4">
                <button
                  onClick={() => handleDelete(b.id)}
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1.5 transition-all rounded-lg hover:bg-slate-900"
                  title="Remove limit"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                      style={{ background: `${b.category_color || '#10b981'}20`, border: `1px solid ${b.category_color || '#10b981'}40` }}
                    >
                      {b.category_icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-white">{b.category_name}</h3>
                      <p className="text-xs text-slate-400">Ceiling: {fmt(amount)}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Current Spend: <strong className="text-white">{fmt(spent)}</strong></span>
                      <span
                        className={`font-bold ${
                          isExceeded ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {pct.toFixed(0)}%
                      </span>
                    </div>

                    <div className="fin-progress-track">
                      <div
                        className="fin-progress-bar"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          background: isExceeded
                            ? 'linear-gradient(90deg, #f43f5e, #e11d48)'
                            : isWarning
                            ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                            : 'linear-gradient(90deg, #10b981, #059669)',
                        }}
                      />
                    </div>

                    <p className={`text-[11px] font-medium pt-1 ${remaining < 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                      {remaining >= 0
                        ? `${fmt(remaining)} surplus cushion remaining`
                        : `Over budget ceiling by ${fmt(Math.abs(remaining))}`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="obsidian-card text-center py-16 text-slate-500">
          <span className="text-4xl block mb-3">🎯</span>
          <p className="text-sm font-semibold text-slate-300">No category limits set for this billing cycle.</p>
          <p className="text-xs text-slate-400 mt-1">Click &quot;+ Configure Ceiling&quot; to establish spending limits.</p>
        </div>
      )}
    </div>
  );
}

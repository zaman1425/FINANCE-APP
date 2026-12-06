'use client';

import { useState, useEffect, useCallback } from 'react';

interface Goal {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string;
  icon: string;
  color: string;
  status: string;
}

const GOAL_ICONS = ['🎯', '🛡️', '💻', '🏖️', '🏠', '🚗', '🎓', '💍', '📱', '🚀'];
const GOAL_COLORS = ['#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'];

export default function SavingsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', target_amount: '', target_date: '', icon: '🎯', color: '#10b981' });
  const [submitting, setSubmitting] = useState(false);
  const [depositModal, setDepositModal] = useState<{ id: string; name: string } | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/goals');
      const data = await res.json();
      setGoals(data.goals || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          target_amount: parseFloat(form.target_amount),
          target_date: form.target_date || null,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setForm({ name: '', target_amount: '', target_date: '', icon: '🎯', color: '#10b981' });
        fetchGoals();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositModal || !depositAmount) return;
    await fetch(`/api/goals/${depositModal.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ add_amount: parseFloat(depositAmount) }),
    });
    setDepositModal(null);
    setDepositAmount('');
    fetchGoals();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently remove this savings milestone?')) return;
    await fetch(`/api/goals/${id}`, { method: 'DELETE' });
    fetchGoals();
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(n);

  const totalSaved = goals.reduce((s, g) => s + parseFloat(String(g.current_amount)), 0);
  const totalTarget = goals.reduce((s, g) => s + parseFloat(String(g.target_amount)), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Module 3: Milestone Savings Accumulation
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            💰 Targeted Savings Milestones
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Set capital accumulation targets, monitor progress velocity, and record contributions
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-emerald text-xs sm:text-sm py-2 px-4 rounded-xl cursor-pointer shadow-lg self-start sm:self-auto"
        >
          <span>{showForm ? '✕ Close' : '+ New Savings Goal'}</span>
        </button>
      </div>

      {/* Aggregate Savings Status Capsule */}
      <div className="obsidian-card p-6 border-emerald-500/30 bg-emerald-950/20">
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Capital Accumulated</p>
            <p className="text-3xl font-black text-emerald-400 mt-1 tracking-tight">
              {fmt(totalSaved)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Combined Milestone Target</p>
            <p className="text-3xl font-black text-white mt-1 tracking-tight">
              {fmt(totalTarget)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Active Milestones</p>
            <p className="text-3xl font-black text-cyan-400 mt-1 tracking-tight">
              {goals.filter((g) => g.status === 'active').length} / {goals.length} Goals
            </p>
          </div>
        </div>
      </div>

      {/* New Goal Form Drawer */}
      {showForm && (
        <div className="obsidian-card p-6 border-emerald-500/30 bg-slate-950/90 shadow-2xl space-y-4">
          <h2 className="text-sm font-bold text-white tracking-wide">
            Create Savings Milestone Target
          </h2>

          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Milestone Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="modern-input text-xs"
                placeholder="e.g. Emergency Contingency Fund, Real Estate Deposit"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Capital (₹)</label>
              <input
                type="number"
                min="100"
                value={form.target_amount}
                onChange={(e) => setForm({ ...form, target_amount: e.target.value })}
                className="modern-input text-xs"
                placeholder="100000"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Completion Date (Optional)</label>
              <input
                type="date"
                value={form.target_date}
                onChange={(e) => setForm({ ...form, target_date: e.target.value })}
                className="modern-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Icon &amp; Visual Accent</label>
              <div className="flex flex-wrap gap-2 items-center">
                {GOAL_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setForm({ ...form, icon })}
                    className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition-all ${
                      form.icon === icon
                        ? 'bg-emerald-500/30 border border-emerald-400 scale-105'
                        : 'bg-slate-900 border border-white/[0.08] hover:bg-slate-800'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
                <div className="flex gap-1.5 ml-auto">
                  {GOAL_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm({ ...form, color })}
                      className={`w-5 h-5 rounded-full transition-transform ${
                        form.color === color ? 'scale-125 ring-2 ring-white' : ''
                      }`}
                      style={{ background: color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-2 flex justify-end gap-2.5 pt-2 border-t border-white/[0.08]">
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
                <span>{submitting ? 'Creating Milestone...' : 'Initiate Savings Target →'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Deposit Modal */}
      {depositModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="obsidian-card p-6 max-w-md w-full border-emerald-500/40 bg-slate-950 shadow-2xl space-y-4">
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Deposit Capital to {depositModal.name}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Record a contribution toward your wealth goal.
              </p>
            </div>

            <form onSubmit={handleDeposit} className="space-y-4">
              <input
                type="number"
                min="10"
                step="10"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="modern-input text-sm"
                placeholder="Amount in ₹"
                autoFocus
                required
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDepositModal(null)}
                  className="btn-ghost-glow text-xs py-2 px-3.5 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-emerald text-xs py-2 px-4 rounded-xl cursor-pointer"
                >
                  <span>Deposit Funds →</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Goals Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="obsidian-card p-6 h-52 loading-shimmer" />
          ))}
        </div>
      ) : goals.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map((g) => {
            const current = parseFloat(String(g.current_amount));
            const target = parseFloat(String(g.target_amount));
            const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
            const isCompleted = g.status === 'completed' || pct >= 100;

            return (
              <div key={g.id} className="obsidian-card p-6 relative group flex flex-col justify-between space-y-5">
                <button
                  onClick={() => handleDelete(g.id)}
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1.5 transition-all rounded-lg hover:bg-slate-900"
                  title="Remove goal"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                      style={{ background: `${g.color}20`, border: `1px solid ${g.color}40` }}
                    >
                      {g.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-white flex items-center gap-2">
                        {g.name}
                        {isCompleted && (
                          <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">
                            ✓ Reached
                          </span>
                        )}
                      </h3>
                      {g.target_date && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Target: {new Date(g.target_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-white">{fmt(current)}</span>
                      <span className="text-slate-400">Target: {fmt(target)}</span>
                    </div>

                    <div className="fin-progress-track">
                      <div
                        className="fin-progress-bar"
                        style={{
                          width: `${pct}%`,
                          background: `linear-gradient(90deg, ${g.color}88, ${g.color})`,
                        }}
                      />
                    </div>

                    <p className="text-[11px] text-slate-400 font-medium pt-0.5">{pct.toFixed(1)}% accumulated</p>
                  </div>
                </div>

                {!isCompleted && (
                  <button
                    onClick={() => setDepositModal({ id: g.id, name: g.name })}
                    className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-900 border border-white/[0.08] hover:border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/30 transition-all cursor-pointer shadow-sm"
                  >
                    + Add Contribution
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="obsidian-card text-center py-16 text-slate-500">
          <span className="text-4xl block mb-3">💰</span>
          <p className="text-sm font-semibold text-slate-300">No targeted savings goals initialized yet.</p>
          <p className="text-xs text-slate-400 mt-1">Click &quot;+ New Savings Goal&quot; to configure your first wealth target.</p>
        </div>
      )}
    </div>
  );
}

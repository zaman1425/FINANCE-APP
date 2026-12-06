'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface DashboardData {
  summary: {
    totalIncome: number;
    totalExpense: number;
    netSavings: number;
    savingsRate: number;
  };
  categoryExpenses: Array<{ name: string; icon: string; color: string; total: number }>;
  recentTransactions: Array<{
    id: string;
    type: string;
    amount: number;
    description: string;
    date: string;
    category_name: string;
    category_icon: string;
    category_color: string;
    payment_method: string;
  }>;
  goals: { total_goals: number; active_goals: number; total_saved: number; total_target: number };
  unreadAlerts: number;
  recurringTotal: number;
  budgetUsage: Array<{ category_name: string; icon: string; color: string; budget_amount: number; spent: number }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(n);

  if (loading) {
    return (
      <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="loading-shimmer" style={{ height: '110px', borderRadius: '12px' }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
          <div className="loading-shimmer" style={{ height: '320px', borderRadius: '14px' }} />
          <div className="loading-shimmer" style={{ height: '320px', borderRadius: '14px' }} />
        </div>
      </div>
    );
  }

  const isBlank = !data || (data.summary.totalIncome === 0 && data.summary.totalExpense === 0);

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Cockpit Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#10b981' }}>
              Live Financial Telemetry
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', margin: 0 }}>
            Financial Health &amp; Inflow Surveillance
          </h1>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px', margin: 0 }}>
            Real-time cash flow analytics, adaptive budget tracking, and predictive intelligence
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link href="/dashboard/predictions" className="btn-ghost-glow" style={{ textDecoration: 'none' }}>
            <span>🔮 AI Spending Forecast</span>
          </Link>
          <Link href="/dashboard/transactions" className="btn-emerald" style={{ textDecoration: 'none' }}>
            <span>+ Record Transaction</span>
          </Link>
        </div>
      </div>

      {/* Empty State Banner */}
      {isBlank && (
        <div
          style={{
            backgroundColor: '#0c1a2e',
            border: '1px solid #16365c',
            borderRadius: '12px',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#38bdf8' }}>Evaluating this platform? Seed demonstration data!</div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
              Populate 25+ realistic categorized transactions, active budget allocations, and savings targets.
            </div>
          </div>
          <button
            onClick={() => {
              fetch('/api/seed-demo', { method: 'POST' }).then(() => window.location.reload());
            }}
            className="btn-emerald"
          >
            ⚡ Populate 3-Month Dataset
          </button>
        </div>
      )}

      {/* 4 Core Financial KPI Metric Pillars (Explicit Responsive Grid) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {/* Total Inflow */}
        <div className="metric-box" style={{ borderLeft: '3px solid #10b981' }}>
          <div className="metric-label">
            <span>Verified Period Inflow</span>
            <span style={{ fontSize: '16px' }}>📈</span>
          </div>
          <div className="metric-value" style={{ color: '#10b981' }}>
            {fmt(data?.summary.totalIncome || 0)}
          </div>
          <div className="metric-sub">Active verified salary &amp; consulting</div>
        </div>

        {/* Total Outflow */}
        <div className="metric-box" style={{ borderLeft: '3px solid #f43f5e' }}>
          <div className="metric-label">
            <span>Living &amp; Discretionary Outflow</span>
            <span style={{ fontSize: '16px' }}>📉</span>
          </div>
          <div className="metric-value" style={{ color: '#f43f5e' }}>
            {fmt(data?.summary.totalExpense || 0)}
          </div>
          <div className="metric-sub">
            Recurring commitments: <strong style={{ color: '#cbd5e1' }}>{fmt(data?.recurringTotal || 0)}</strong>
          </div>
        </div>

        {/* Net Savings */}
        <div className="metric-box" style={{ borderLeft: '3px solid #06b6d4' }}>
          <div className="metric-label">
            <span>Retained Net Savings</span>
            <span style={{ fontSize: '16px' }}>💰</span>
          </div>
          <div className="metric-value" style={{ color: (data?.summary.netSavings || 0) >= 0 ? '#06b6d4' : '#f43f5e' }}>
            {fmt(data?.summary.netSavings || 0)}
          </div>
          <div className="metric-sub">Net surplus available for investment pool</div>
        </div>

        {/* Savings Rate */}
        <div className="metric-box" style={{ borderLeft: '3px solid #8b5cf6' }}>
          <div className="metric-label">
            <span>Savings Discipline Ratio</span>
            <span style={{ fontSize: '16px' }}>🎯</span>
          </div>
          <div className="metric-value" style={{ color: '#a78bfa' }}>
            {(data?.summary.savingsRate || 0).toFixed(1)}%
          </div>
          <div className="metric-sub">Target accumulation &gt; 25% healthy</div>
        </div>
      </div>

      {/* Main Grid: Category Matrix (Left) & Adaptive Ceilings (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        {/* Category Breakdown Matrix */}
        <div className="obsidian-card" style={{ gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1a2742', paddingBottom: '12px' }}>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                Expense Distribution Matrix
              </h2>
              <p style={{ fontSize: '11px', color: '#64748b', margin: 0, marginTop: '2px' }}>
                Normalized spending classification across living verticals
              </p>
            </div>
            <Link href="/dashboard/transactions" style={{ fontSize: '12px', color: '#10b981', fontWeight: 600, textDecoration: 'none' }}>
              Ledger View →
            </Link>
          </div>

          {data?.categoryExpenses && data.categoryExpenses.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {data.categoryExpenses.map((cat, i) => {
                const max = data.categoryExpenses[0]?.total || 1;
                const pct = (cat.total / max) * 100;
                return (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{cat.icon}</span>
                        <span style={{ fontWeight: 600, color: '#e2e8f0' }}>{cat.name}</span>
                      </div>
                      <span style={{ fontWeight: 700, color: '#ffffff' }}>{fmt(cat.total)}</span>
                    </div>

                    <div className="fin-progress-track">
                      <div
                        className="fin-progress-bar"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: cat.color || '#10b981',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', fontSize: '12px', color: '#64748b' }}>
              No expenses recorded for this billing cycle.
            </div>
          )}
        </div>

        {/* Right Column: Adaptive Ceilings & Savings Milestones */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Module 3: Adaptive Category Limits */}
          <div className="obsidian-card" style={{ gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1a2742', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                  Adaptive Budget Ceilings
                </h3>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, marginTop: '2px' }}>
                  Live spending surveillance vs category limits
                </p>
              </div>
              <Link href="/dashboard/budgets" style={{ fontSize: '12px', color: '#10b981', fontWeight: 600, textDecoration: 'none' }}>
                Adjust Limits →
              </Link>
            </div>

            {data?.budgetUsage && data.budgetUsage.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {data.budgetUsage.slice(0, 4).map((b, i) => {
                  const spent = parseFloat(String(b.spent));
                  const budget = parseFloat(String(b.budget_amount));
                  const pct = budget > 0 ? (spent / budget) * 100 : 0;
                  const isExceeded = pct >= 100;
                  const isWarning = pct >= 80 && pct < 100;

                  return (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>{b.icon}</span>
                          <span style={{ fontWeight: 600, color: '#cbd5e1' }}>{b.category_name}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: '#64748b', fontSize: '11px' }}>{fmt(spent)} / {fmt(budget)}</span>
                          <span
                            style={{
                              fontWeight: 700,
                              color: isExceeded ? '#f43f5e' : isWarning ? '#f59e0b' : '#10b981',
                            }}
                          >
                            {pct.toFixed(0)}%
                          </span>
                        </div>
                      </div>

                      <div className="fin-progress-track">
                        <div
                          className="fin-progress-bar"
                          style={{
                            width: `${Math.min(100, pct)}%`,
                            backgroundColor: isExceeded ? '#f43f5e' : isWarning ? '#f59e0b' : '#10b981',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px 0', fontSize: '12px', color: '#64748b' }}>
                No active category limits set.
              </div>
            )}
          </div>

          {/* Savings Milestone Pool */}
          <div className="obsidian-card" style={{ gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1a2742', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                  Targeted Savings Milestones
                </h3>
                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, marginTop: '2px' }}>
                  Capital accumulation goals
                </p>
              </div>
              <Link href="/dashboard/savings" style={{ fontSize: '12px', color: '#10b981', fontWeight: 600, textDecoration: 'none' }}>
                Manage Goals →
              </Link>
            </div>

            {data?.goals && parseFloat(String(data.goals.total_target)) > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#94a3b8' }}>Total Saved Across Targets:</span>
                  <span style={{ fontWeight: 800, color: '#10b981' }}>{fmt(parseFloat(String(data.goals.total_saved)))}</span>
                </div>

                <div className="fin-progress-track">
                  <div
                    className="fin-progress-bar"
                    style={{
                      width: `${Math.min(
                        100,
                        (parseFloat(String(data.goals.total_saved)) / parseFloat(String(data.goals.total_target))) * 100
                      )}%`,
                      backgroundColor: '#10b981',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  <span>Target: {fmt(parseFloat(String(data.goals.total_target)))}</span>
                  <span style={{ color: '#38bdf8', fontWeight: 600 }}>{data.goals.active_goals} Active Goals</span>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0', fontSize: '12px', color: '#64748b' }}>
                No savings goals initiated yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Ledger Records */}
      <div className="obsidian-card" style={{ gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1a2742', paddingBottom: '12px' }}>
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Recent Ledger Records
            </h2>
            <p style={{ fontSize: '11px', color: '#64748b', margin: 0, marginTop: '2px' }}>
              PostgreSQL verified transaction audit trail
            </p>
          </div>
          <Link href="/dashboard/transactions" style={{ fontSize: '12px', color: '#10b981', fontWeight: 600, textDecoration: 'none' }}>
            Open Transactions Ledger →
          </Link>
        </div>

        {data?.recentTransactions && data.recentTransactions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {data.recentTransactions.map((t, idx) => (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 8px',
                  borderBottom: idx !== data.recentTransactions.length - 1 ? '1px solid #16223b' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      backgroundColor: '#0a101f',
                      border: '1px solid #1a2742',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px',
                      flexShrink: 0,
                    }}
                  >
                    {t.category_icon || (t.type === 'income' ? '📈' : '📉')}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                      {t.description || t.category_name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      {new Date(t.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })} · {t.category_name} · <span style={{ textTransform: 'capitalize' }}>{t.payment_method.replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 800,
                    color: t.type === 'income' ? '#10b981' : '#f43f5e',
                  }}
                >
                  {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '30px 0', fontSize: '12px', color: '#64748b' }}>
            No ledger entries recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}

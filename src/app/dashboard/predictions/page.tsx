'use client';

import { useState, useEffect } from 'react';

interface Prediction {
  category: string;
  icon: string;
  color: string;
  predicted_amount: number;
  average_amount: number;
  trend_percentage: number;
  trend_direction: 'up' | 'down' | 'stable';
}

interface BudgetWarning {
  category: string;
  icon: string;
  budget: number;
  predicted: number;
  overspend: number;
}

interface PredictionData {
  predictions: Prediction[];
  totalPredicted: number;
  avgIncome: number;
  predictedSavings: number;
  budgetWarnings: BudgetWarning[];
  month: number;
  year: number;
}

export default function PredictionsPage() {
  const [data, setData] = useState<PredictionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/predictions')
      .then((r) => r.json())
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
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <div key={i} className="obsidian-card p-6 h-32 loading-shimmer" />)}
        </div>
        <div className="obsidian-card p-6 h-96 loading-shimmer" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">
            Module 2: AI Predictive Modeling
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          🔮 Predictive Expense Intelligence
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Machine-calculated upcoming commitments based on multi-month velocity and spending frequency patterns
        </p>
      </div>

      {/* Top 3 Forecast Metric Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="obsidian-card p-6 border-emerald-500/20">
          <p className="text-xs text-slate-400 font-semibold mb-1">Rolling Avg Monthly Inflow</p>
          <p className="text-3xl font-black text-emerald-400 tracking-tight">
            {fmt(data?.avgIncome || 0)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5">Based on 3-month verified income streams</p>
        </div>

        <div className="obsidian-card p-6 border-cyan-500/30">
          <p className="text-xs text-slate-400 font-semibold mb-1">Forecasted Next Period Outflow</p>
          <p className="text-3xl font-black cyan-violet-gradient tracking-tight">
            {fmt(data?.totalPredicted || 0)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5">Trend-adjusted category commitment estimate</p>
        </div>

        <div className="obsidian-card p-6 border-violet-500/20">
          <p className="text-xs text-slate-400 font-semibold mb-1">Projected Net Retained Wealth</p>
          <p
            className={`text-3xl font-black tracking-tight ${
              (data?.predictedSavings || 0) >= 0 ? 'text-cyan-400' : 'text-rose-400'
            }`}
          >
            {fmt(data?.predictedSavings || 0)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5">Projected surplus after satisfying upcoming expenses</p>
        </div>
      </div>

      {/* Budget Overrun Warnings */}
      {data?.budgetWarnings && data.budgetWarnings.length > 0 && (
        <div className="obsidian-card p-6 border-amber-500/40 bg-amber-950/20 space-y-4">
          <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
            <span>⚠️</span> Early Warning: Predicted Category Ceiling Breaches
          </h2>
          <div className="grid md:grid-cols-2 gap-3.5">
            {data.budgetWarnings.map((w, i) => (
              <div key={i} className="bg-slate-900/90 rounded-xl p-4 border border-amber-500/20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{w.icon}</span>
                  <div>
                    <p className="font-bold text-xs text-white">{w.category}</p>
                    <p className="text-[11px] text-slate-400">
                      Ceiling: {fmt(w.budget)} · Predicted: <strong className="text-slate-200">{fmt(w.predicted)}</strong>
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold bg-rose-500/20 text-rose-400 px-3 py-1 rounded-full border border-rose-500/30">
                  +{fmt(w.overspend)} overrun
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category-Level Predictions List */}
      <div className="obsidian-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              Category-Level Velocity Forecasts
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Historical rolling statistics compared to next-period estimates</p>
          </div>
          <span className="text-[10px] font-bold text-slate-300 bg-slate-900 px-3 py-1 rounded-full border border-white/[0.08]">
            3-Month Moving Window
          </span>
        </div>

        {data?.predictions && data.predictions.length > 0 ? (
          <div className="space-y-3">
            {data.predictions.map((p, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-900/70 border border-white/[0.06] hover:border-cyan-500/40 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{ background: `${p.color}20`, border: `1px solid ${p.color}40` }}
                    >
                      {p.icon}
                    </div>
                    <div>
                      <p className="font-bold text-xs text-white">{p.category}</p>
                      <p className="text-[11px] text-slate-400">3-month baseline average: {fmt(p.average_amount)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        p.trend_direction === 'up'
                          ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                          : p.trend_direction === 'down'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-white/[0.06]'
                      }`}
                    >
                      {p.trend_direction === 'up' ? '↑ Rising' : p.trend_direction === 'down' ? '↓ Easing' : '→ Stable'} ({Math.abs(p.trend_percentage)}%)
                    </span>

                    <div className="text-right min-w-28">
                      <p className="text-[10px] text-slate-400 font-medium">Predicted Demand</p>
                      <p className="text-base font-black text-white" style={{ color: p.color }}>
                        {fmt(p.predicted_amount)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-slate-500 text-xs">
            Insufficient historical transactions. Re-seed demo data to activate full multi-month predictions.
          </div>
        )}
      </div>
    </div>
  );
}

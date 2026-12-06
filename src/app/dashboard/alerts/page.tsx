'use client';

import { useState, useEffect, useCallback } from 'react';

interface Alert {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      setAlerts(data.alerts || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const markRead = async (alertId?: string) => {
    await fetch('/api/alerts', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(alertId ? { alert_id: alertId } : { mark_all_read: true }),
    });
    fetchAlerts();
  };

  const getAlertStyle = (type: string) => {
    switch (type) {
      case 'budget_exceeded':
        return { icon: '🚨', border: 'border-rose-500/40', bg: 'bg-rose-950/20', text: 'text-rose-400' };
      case 'budget_warning':
        return { icon: '⚠️', border: 'border-amber-500/40', bg: 'bg-amber-950/20', text: 'text-amber-400' };
      case 'goal_milestone':
        return { icon: '🎉', border: 'border-emerald-500/40', bg: 'bg-emerald-950/20', text: 'text-emerald-400' };
      default:
        return { icon: '🔔', border: 'border-cyan-500/40', bg: 'bg-cyan-950/20', text: 'text-cyan-400' };
    }
  };

  const unreadCount = alerts.filter((a) => !a.is_read).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Module 4: Real-time Surveillance &amp; Insights
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            🔔 Smart Surveillance Alerts
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Automated alerts triggered on 80% and 100% budget utilization, goal milestones, and predictive trend anomalies
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={() => markRead()}
            className="btn-ghost-glow text-xs py-2 px-3.5 rounded-xl cursor-pointer self-start sm:self-auto"
          >
            ✓ Mark all read ({unreadCount})
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="obsidian-card p-5 h-24 loading-shimmer" />
          ))}
        </div>
      ) : alerts.length > 0 ? (
        <div className="space-y-3.5">
          {alerts.map((alert) => {
            const style = getAlertStyle(alert.type);
            return (
              <div
                key={alert.id}
                className={`obsidian-card p-5 transition-all ${style.border} ${
                  !alert.is_read ? style.bg : 'opacity-70 bg-slate-950/50'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="text-2xl mt-0.5 shrink-0">{style.icon}</span>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-bold text-xs ${style.text}`}>{alert.title}</h3>
                        {!alert.is_read && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{alert.message}</p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(alert.created_at).toLocaleString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  {!alert.is_read && (
                    <button
                      onClick={() => markRead(alert.id)}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="obsidian-card text-center py-16 text-slate-500">
          <span className="text-4xl block mb-3">✨</span>
          <p className="text-sm font-semibold text-slate-300">All alerts cleared and up to date.</p>
          <p className="text-xs text-slate-400 mt-1">Notifications appear when spending reaches budget ceilings or targets are hit.</p>
        </div>
      )}
    </div>
  );
}

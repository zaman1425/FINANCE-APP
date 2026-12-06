'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LandingPage() {
  const router = useRouter();
  const [seeding, setSeeding] = useState(false);
  const [savingsInput, setSavingsInput] = useState(25000);

  const estimatedGrowth = Math.round(savingsInput * 12 * 1.085);

  const handleLaunchDemo = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/seed-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create_demo_user' }),
      });
      if (res.ok) {
        setTimeout(() => {
          router.push('/dashboard');
        }, 500);
      } else {
        router.push('/auth/login');
      }
    } catch {
      router.push('/auth/login');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#070b14', color: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      {/* Top Telemetry Notification Banner */}
      <div style={{ backgroundColor: '#0a101f', borderBottom: '1px solid #16223b', padding: '8px 24px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', overflowX: 'auto' }}>
            <span style={{ color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
              LIVE TELEMETRY
            </span>
            <span>AVG SAVINGS RATE: <strong style={{ color: '#10b981' }}>+34.8%</strong></span>
            <span>PREDICTION ACCURACY: <strong style={{ color: '#38bdf8' }}>96.2%</strong></span>
            <span>POSTGRESQL REFRESH: <strong style={{ color: '#a78bfa' }}>&lt; 14ms</strong></span>
          </div>

          <div style={{ display: 'none' }}>CURRENCY ENGINE: INR (₹)</div>
        </div>
      </div>

      {/* Main Navbar */}
      <header style={{ borderBottom: '1px solid #16223b', backgroundColor: 'rgba(10, 16, 31, 0.85)', position: 'sticky', top: 0, zIndex: 40, backdropFilter: 'blur(10px)' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px', height: '68px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
              💎
            </div>
            <div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1 }}>
                Finance<span style={{ color: '#10b981' }}>IQ</span>
              </div>
              <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: '3px' }}>
                Intelligent Wealth Cockpit
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link href="/auth/login" className="btn-ghost-glow" style={{ textDecoration: 'none' }}>
              Sign In
            </Link>
            <button
              onClick={handleLaunchDemo}
              disabled={seeding}
              className="btn-emerald"
            >
              {seeding ? '⚡ Initializing...' : '⚡ Explore Interactive Sandbox'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main style={{ maxWidth: '1240px', margin: '0 auto', padding: '48px 24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {/* Top Tag */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '999px', backgroundColor: '#0d1629', border: '1px solid #1a2742', fontSize: '12px', width: 'fit-content', marginBottom: '24px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
          <span style={{ color: '#34d399', fontWeight: 600 }}>Next-Gen Predictive Expense AI</span>
          <span style={{ color: '#475569' }}>/</span>
          <span style={{ color: '#94a3b8' }}>PostgreSQL Engine</span>
        </div>

        {/* 2-Column Responsive Layout with clear gaps */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '40px', alignItems: 'center', marginBottom: '48px' }}>
          {/* Left Column: Headline and Interactive Projector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h1 style={{ fontSize: '42px', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#ffffff', margin: 0 }}>
              Master Your Money with{' '}
              <span style={{ color: '#10b981' }}>Predictive Intelligence</span>.
            </h1>

            <p style={{ fontSize: '15px', color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
              Move beyond passive budgeting. FinanceIQ uses multi-month historical trends to
              <strong style={{ color: '#34d399', fontWeight: 700 }}> forecast upcoming commitments</strong>, prevent budget overruns before they occur, and automate disciplined savings accumulation.
            </p>

            {/* Interactive Savings Projector Box */}
            <div className="obsidian-card" style={{ gap: '14px', backgroundColor: '#0a1122' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #16223b', paddingBottom: '10px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  📈 Interactive Savings Projector
                </span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Compounding Simulator</span>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                  <span style={{ color: '#94a3b8' }}>Monthly Contribution Target:</span>
                  <span style={{ fontWeight: 800, color: '#ffffff' }}>₹{savingsInput.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min="5000"
                  max="100000"
                  step="2500"
                  value={savingsInput}
                  onChange={(e) => setSavingsInput(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#10b981', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', backgroundColor: '#070b14', border: '1px solid #16223b' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Projected 12-Month Net Growth</div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#10b981' }}>
                    ₹{estimatedGrowth.toLocaleString('en-IN')}
                  </div>
                </div>

                <button
                  onClick={handleLaunchDemo}
                  disabled={seeding}
                  className="btn-emerald"
                  style={{ fontSize: '12px', padding: '8px 14px' }}
                >
                  Launch Live Demo →
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Telemetry Preview Card */}
          <div className="obsidian-card" style={{ gap: '18px', backgroundColor: '#0b1326' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1a2742', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>Live Financial Telemetry</span>
              </div>
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#10b981', backgroundColor: 'rgba(16,185,129,0.12)', padding: '3px 8px', borderRadius: '999px', border: '1px solid rgba(16,185,129,0.3)' }}>
                POSTGRESQL SYNCED
              </span>
            </div>

            {/* Inflow vs Outflow Dual Pillars */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#070b14', border: '1px solid #16223b' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Monthly Inflow</div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#10b981', marginTop: '2px' }}>₹1,07,000</div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>Salary + Consulting</div>
              </div>

              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#070b14', border: '1px solid #16223b' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Total Expense Outflow</div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#f43f5e', marginTop: '2px' }}>₹44,300</div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>11 Categorized Items</div>
              </div>
            </div>

            {/* Prediction Card */}
            <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#081726', border: '1px solid #0e375c' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#38bdf8' }}>🔮 Predicted Next-Month Spend</span>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#ffffff' }}>₹51,450</span>
              </div>
              <div style={{ fontSize: '11px', color: '#64748b', lineHeight: 1.4 }}>
                Based on rolling velocity. Estimated net savings: <strong style={{ color: '#10b981' }}>₹55,550</strong>.
              </div>
            </div>

            {/* Progress Trackers */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#cbd5e1', marginBottom: '4px' }}>
                  <span>🛡️ Emergency Contingency Fund</span>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>₹85,000 / ₹1,50,000 (56%)</span>
                </div>
                <div className="fin-progress-track">
                  <div className="fin-progress-bar" style={{ width: '56%', backgroundColor: '#10b981' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#cbd5e1', marginBottom: '4px' }}>
                  <span>🛍️ Shopping Category Ceiling</span>
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}>90% Used (₹4,500 / ₹5,000)</span>
                </div>
                <div className="fin-progress-track">
                  <div className="fin-progress-bar" style={{ width: '90%', backgroundColor: '#f59e0b' }} />
                </div>
              </div>
            </div>

            {/* Sandbox Button */}
            <button
              onClick={handleLaunchDemo}
              disabled={seeding}
              className="btn-emerald"
              style={{ width: '100%', padding: '10px 0', fontSize: '13px' }}
            >
              Enter Full App With Preloaded Dataset →
            </button>
          </div>
        </div>

        {/* 4 Core Modules Section */}
        <div style={{ borderTop: '1px solid #16223b', paddingTop: '36px' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#ffffff', margin: 0 }}>
              Core System Architecture
            </h2>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px', margin: 0 }}>
              Engineered together as a unified financial operating system
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div className="obsidian-card" style={{ gap: '8px' }}>
              <div style={{ fontSize: '20px' }}>💳</div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', margin: 0 }}>Smart Capture &amp; Tagging</h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                Automatic multi-channel classification, payment instrument tagging, and recurring cost surveillance.
              </p>
            </div>

            <div className="obsidian-card" style={{ gap: '8px' }}>
              <div style={{ fontSize: '20px' }}>🔮</div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', margin: 0 }}>Predictive Intelligence</h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                Multi-month velocity modeling estimating next period commitments and highlighting shortfall risks.
              </p>
            </div>

            <div className="obsidian-card" style={{ gap: '8px' }}>
              <div style={{ fontSize: '20px' }}>🎯</div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', margin: 0 }}>Adaptive Budgets &amp; Goals</h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                Dynamic category ceilings, progress tracking toward capital milestones, and contribution logs.
              </p>
            </div>

            <div className="obsidian-card" style={{ gap: '8px' }}>
              <div style={{ fontSize: '20px' }}>🔔</div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', margin: 0 }}>Surveillance &amp; Alerts</h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                Proactive notifications at 80% and 100% budget thresholds, celebration milestones, and insights.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Footer */}
      <footer style={{ borderTop: '1px solid #16223b', backgroundColor: '#0a101f', padding: '18px 24px', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
        FinanceIQ · Intelligent Personal Finance, Expense Prediction &amp; Savings Management System
      </footer>
    </div>
  );
}

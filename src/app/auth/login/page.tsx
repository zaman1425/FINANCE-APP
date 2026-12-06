'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CurrencyCanvas from '@/components/CurrencyCanvas';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async () => {
    setSeeding(true);
    setError('');
    try {
      const res = await fetch('/api/seed-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create_demo_user' }),
      });
      if (res.ok) {
        router.push('/dashboard');
      } else {
        setError('Could not initialize demo profile.');
      }
    } catch {
      setError('Connection error initializing demo profile.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#070b14',
        color: '#f8fafc',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CurrencyCanvas />

      {/* Top Navigation */}
      <header
        style={{
          position: 'relative',
          zIndex: 20,
          borderBottom: '1px solid #16223b',
          backgroundColor: 'rgba(10, 16, 31, 0.85)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '0 28px',
            height: '68px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
              }}
            >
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
          </Link>

          <Link href="/" className="btn-ghost-glow" style={{ textDecoration: 'none', fontSize: '13px', padding: '8px 16px' }}>
            ← Back to Overview
          </Link>
        </div>
      </header>

      {/* Main Split-Screen Auth Container */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          padding: '48px 28px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '48px',
          alignItems: 'center',
        }}
      >
        {/* Left Column: Spacious Product Highlights & Instant Demo */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '999px',
              backgroundColor: '#0d1629',
              border: '1px solid #1a2742',
              fontSize: '12px',
              width: 'fit-content',
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
            <span style={{ color: '#34d399', fontWeight: 600 }}>Encrypted PostgreSQL Session</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h1 style={{ fontSize: '42px', fontWeight: 900, lineHeight: 1.12, letterSpacing: '-0.03em', color: '#ffffff', margin: 0 }}>
              Welcome Back to{' '}
              <span style={{ color: '#10b981' }}>Financial Clarity</span>.
            </h1>
            <p style={{ fontSize: '15px', color: '#94a3b8', lineHeight: 1.65, maxWidth: '520px', margin: 0 }}>
              Sign in to access your real-time transaction ledger, 3-month predictive expense engine, adaptive category budgets, and goal milestone surveillance.
            </p>
          </div>

          {/* 3 Feature Pills */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
            <div className="obsidian-card" style={{ padding: '16px', gap: '6px' }}>
              <div style={{ fontSize: '20px' }}>🔮</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>Expense Forecast</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>3-month trend velocity</div>
            </div>
            <div className="obsidian-card" style={{ padding: '16px', gap: '6px' }}>
              <div style={{ fontSize: '20px' }}>🎯</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>Budget Limits</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>80% &amp; 100% smart alerts</div>
            </div>
            <div className="obsidian-card" style={{ padding: '16px', gap: '6px' }}>
              <div style={{ fontSize: '20px' }}>💰</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>Savings Goals</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Milestone tracking</div>
            </div>
          </div>

          {/* Spacious 1-Click Demo Banner */}
          <div
            className="obsidian-card"
            style={{
              backgroundColor: '#0b1824',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              padding: '22px 24px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div style={{ flex: 1, minWidth: '220px' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                ⚡ Instant Demo Access
              </div>
              <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px', lineHeight: 1.5 }}>
                Skip typing credentials and launch directly with 28 pre-loaded transactions, budgets, and predictions.
              </div>
            </div>
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              disabled={seeding}
              className="btn-emerald"
              style={{ padding: '12px 20px', fontSize: '13px', whiteSpace: 'nowrap' }}
            >
              {seeding ? '⚡ Loading Dataset...' : '⚡ Quick Demo Login →'}
            </button>
          </div>
        </div>

        {/* Right Column: Large, Well-Proportioned Login Card */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div
            className="obsidian-card"
            style={{
              width: '100%',
              maxWidth: '480px',
              padding: '36px',
              backgroundColor: '#0c1426',
              border: '1px solid #1e2d4d',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
              gap: '24px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#ffffff', margin: 0, letterSpacing: '-0.02em' }}>
                Sign In
              </h2>
              <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '6px', marginBottom: 0 }}>
                Enter your credentials to access your FinanceIQ workspace
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {error && (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(244, 63, 94, 0.12)',
                    border: '1px solid rgba(244, 63, 94, 0.35)',
                    color: '#fda4af',
                    fontSize: '13px',
                  }}
                >
                  {error}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="modern-input"
                  style={{ padding: '13px 16px', fontSize: '14px' }}
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#cbd5e1' }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#38bdf8',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="modern-input"
                  style={{ padding: '13px 16px', fontSize: '14px' }}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-emerald"
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  fontSize: '15px',
                  marginTop: '6px',
                  opacity: loading ? 0.6 : 1,
                }}
              >
                {loading ? 'Authenticating...' : 'Sign In to Dashboard →'}
              </button>
            </form>

            <div
              style={{
                borderTop: '1px solid #1a2742',
                paddingTop: '20px',
                textAlign: 'center',
                fontSize: '13px',
                color: '#94a3b8',
              }}
            >
              Don&apos;t have an account yet?{' '}
              <Link href="/auth/signup" style={{ color: '#10b981', fontWeight: 700, textDecoration: 'none' }}>
                Create a free account
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

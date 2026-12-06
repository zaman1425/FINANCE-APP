'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CurrencyCanvas from '@/components/CurrencyCanvas';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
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
        {/* Left Column: Onboarding Highlights */}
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
            <span style={{ color: '#34d399', fontWeight: 600 }}>Auto-Provisioned Categories Included</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h1 style={{ fontSize: '42px', fontWeight: 900, lineHeight: 1.12, letterSpacing: '-0.03em', color: '#ffffff', margin: 0 }}>
              Build Smarter{' '}
              <span style={{ color: '#10b981' }}>Financial Habits</span>.
            </h1>
            <p style={{ fontSize: '15px', color: '#94a3b8', lineHeight: 1.65, maxWidth: '520px', margin: 0 }}>
              Create your personal finance workspace in seconds. Your account comes ready with 16 income &amp; expense categories, adaptive budget tracking, and predictive spending analytics.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
            <div className="obsidian-card" style={{ padding: '16px', gap: '6px' }}>
              <div style={{ fontSize: '20px' }}>💳</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>16 Categories</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Auto-created on signup</div>
            </div>
            <div className="obsidian-card" style={{ padding: '16px', gap: '6px' }}>
              <div style={{ fontSize: '20px' }}>🔒</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>Isolated Data</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>JWT + bcrypt security</div>
            </div>
            <div className="obsidian-card" style={{ padding: '16px', gap: '6px' }}>
              <div style={{ fontSize: '20px' }}>⚡</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>Instant Demo</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Seed sample data anytime</div>
            </div>
          </div>
        </div>

        {/* Right Column: Spacious Signup Card */}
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
                Create Account
              </h2>
              <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '6px', marginBottom: 0 }}>
                Start organizing your income, budgets, and expense predictions
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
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
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="modern-input"
                  style={{ padding: '13px 16px', fontSize: '14px' }}
                  placeholder="Alex Morgan"
                  required
                />
              </div>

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
                  placeholder="alex@example.com"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="modern-input"
                    style={{ padding: '13px 16px', fontSize: '14px' }}
                    placeholder="Min 6 chars"
                    required
                    minLength={6}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                    Confirm
                  </label>
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    className="modern-input"
                    style={{ padding: '13px 16px', fontSize: '14px' }}
                    placeholder="Repeat"
                    required
                  />
                </div>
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
                {loading ? 'Configuring Account...' : 'Create Wealth Account →'}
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
              Already registered?{' '}
              <Link href="/auth/login" style={{ color: '#10b981', fontWeight: 700, textDecoration: 'none' }}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

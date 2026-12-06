'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
  currency: string;
}

const NAV_ITEMS = [
  { href: '/dashboard', icon: '📊', label: 'Executive Overview', badge: 'Live' },
  { href: '/dashboard/transactions', icon: '💳', label: 'Transactions Ledger', badge: '' },
  { href: '/dashboard/budgets', icon: '🎯', label: 'Adaptive Budgets', badge: 'Active' },
  { href: '/dashboard/savings', icon: '💰', label: 'Savings Goals', badge: '' },
  { href: '/dashboard/predictions', icon: '🔮', label: 'Expense AI Predictions', badge: 'AI' },
  { href: '/dashboard/alerts', icon: '🔔', label: 'Surveillance Alerts', badge: '' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState('');

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (!res.ok || !data.user) {
        router.push('/auth/login');
        return;
      }
      setUser(data.user);
    } catch {
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const handleSeedDemoData = async () => {
    setSeeding(true);
    setSeedNotice('');
    try {
      const res = await fetch('/api/seed-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (res.ok) {
        setSeedNotice('✅ 25+ Transactions Loaded!');
        setTimeout(() => {
          window.location.reload();
        }, 600);
      } else {
        setSeedNotice(`⚠️ ${data.error || 'Failed'}`);
      }
    } catch {
      setSeedNotice('⚠️ Network error');
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#070b14' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>💎</div>
          <div style={{ fontSize: '13px', color: '#94a3b8' }}>Loading Financial Cockpit...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#070b14', color: '#f8fafc' }}>
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 40 }}
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        style={{
          width: '260px',
          minWidth: '260px',
          maxWidth: '260px',
          backgroundColor: '#0a101f',
          borderRight: '1px solid #16223b',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 50,
        }}
      >
        <div>
          {/* Logo & App Title */}
          <div style={{ padding: '20px', borderBottom: '1px solid #16223b' }}>
            <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                💎
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  Finance<span style={{ color: '#10b981' }}>IQ</span>
                </div>
                <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px' }}>
                  Wealth System
                </div>
              </div>
            </Link>
          </div>

          {/* Navigation links */}
          <div style={{ padding: '16px 12px' }}>
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 8px', marginBottom: '8px' }}>
              System Modules
            </div>

            <nav>
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-item-link ${isActive ? 'nav-item-active' : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '16px' }}>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        style={{
                          fontSize: '9px',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '999px',
                          backgroundColor: item.badge === 'AI' ? '#083344' : isActive ? 'rgba(16,185,129,0.2)' : '#1e293b',
                          color: item.badge === 'AI' ? '#38bdf8' : isActive ? '#10b981' : '#94a3b8',
                          border: `1px solid ${item.badge === 'AI' ? '#0284c7' : isActive ? 'rgba(16,185,129,0.3)' : '#334155'}`,
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer Controls */}
        <div style={{ padding: '16px', borderTop: '1px solid #16223b' }}>
          <button
            onClick={handleSeedDemoData}
            disabled={seeding}
            className="btn-emerald"
            style={{ width: '100%', marginBottom: '12px', padding: '8px 12px', fontSize: '12px' }}
          >
            {seeding ? '⚙️ Seeding...' : '⚡ Re-seed Telemetry Data'}
          </button>

          {seedNotice && (
            <div style={{ fontSize: '11px', textAlign: 'center', color: '#34d399', backgroundColor: 'rgba(16,185,129,0.1)', padding: '6px', borderRadius: '6px', marginBottom: '10px' }}>
              {seedNotice}
            </div>
          )}

          {/* User badge */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: '10px', backgroundColor: '#0d1629', border: '1px solid #1a2742' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#10b981', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '12px', flexShrink: 0 }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.name}
                </div>
                <div style={{ fontSize: '10px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.email}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
              title="Sign Out"
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowX: 'hidden' }}>
        {/* Top Header Bar */}
        <header
          style={{
            height: '60px',
            backgroundColor: '#0a101f',
            borderBottom: '1px solid #16223b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden"
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
              <span style={{ color: '#94a3b8' }}>Portfolio Cockpit:</span>
              <strong style={{ color: '#ffffff' }}>{user?.name}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link
              href="/dashboard/predictions"
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#38bdf8',
                backgroundColor: 'rgba(6,182,212,0.1)',
                border: '1px solid rgba(6,182,212,0.3)',
                padding: '5px 12px',
                borderRadius: '999px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>🔮</span>
              <span>Predictive AI Active</span>
            </Link>

            <Link
              href="/dashboard/alerts"
              style={{
                backgroundColor: '#111c34',
                border: '1px solid #1e2d4d',
                color: '#94a3b8',
                padding: '6px 10px',
                borderRadius: '8px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </Link>
          </div>
        </header>

        {/* Scrollable Page Container */}
        <main style={{ padding: '28px', flex: 1 }}>
          {children}
        </main>
      </div>
    </div>
  );
}

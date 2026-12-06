import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword, createToken, setAuthCookie, createDefaultCategories, getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    let targetUserId: string | null = null;
    const currentUser = await getCurrentUser();

    // If request contains action to create demo user
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (body.action === 'create_demo_user' || !currentUser) {
      // Create or locate the demo user
      const demoEmail = 'examiner@demo.edu';
      const existingUser = await query('SELECT id, name, email, currency FROM users WHERE email = $1', [demoEmail]);

      if (existingUser.rows.length > 0) {
        targetUserId = existingUser.rows[0].id;
      } else {
        const passwordHash = await hashPassword('demo1234');
        const userRes = await query(
          'INSERT INTO users (name, email, password_hash, currency) VALUES ($1, $2, $3, $4) RETURNING id',
          ['Dr. Examiner (Project Reviewer)', demoEmail, passwordHash, 'INR']
        );
        targetUserId = userRes.rows[0].id;
      }

      if (!targetUserId) {
        return NextResponse.json({ error: 'Failed to obtain user ID' }, { status: 500 });
      }

      await createDefaultCategories(targetUserId);

      // Log in as demo user
      const token = await createToken(targetUserId);
      await setAuthCookie(token);
    } else {
      targetUserId = currentUser.id;
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'No active user found to seed data' }, { status: 400 });
    }

    // 1. Wipe prior records for a clean demonstration
    await query('DELETE FROM transactions WHERE user_id = $1', [targetUserId]);
    await query('DELETE FROM budgets WHERE user_id = $1', [targetUserId]);
    await query('DELETE FROM savings_goals WHERE user_id = $1', [targetUserId]);
    await query('DELETE FROM alerts WHERE user_id = $1', [targetUserId]);

    // Ensure user has categories
    let cats = await query('SELECT id, name, type FROM categories WHERE user_id = $1', [targetUserId]);
    if (cats.rows.length === 0) {
      await createDefaultCategories(targetUserId);
      cats = await query('SELECT id, name, type FROM categories WHERE user_id = $1', [targetUserId]);
    }

    const catMap: Record<string, string> = {};
    cats.rows.forEach((r: any) => {
      catMap[r.name] = r.id;
    });

    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth() + 1;

    // Helper date formatter: YYYY-MM-DD
    const makeDate = (monthsAgo: number, day: number) => {
      const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(day, 28));
      return d.toISOString().split('T')[0];
    };

    // 2. Comprehensive 3-Month Realistic Dataset for Predictions & Analytics
    const transactionsData = [
      // Current Month (Month 0) - Active spending & income
      { type: 'income', name: 'Salary', amount: 85000, desc: 'Monthly Salary Credit - Tech Corp', date: makeDate(0, 1), method: 'bank_transfer', recur: true, freq: 'monthly', notes: 'Direct deposit' },
      { type: 'income', name: 'Freelance', amount: 22000, desc: 'Consulting Project Milestone 2', date: makeDate(0, 12), method: 'bank_transfer', recur: false, freq: '', notes: 'Web development client' },
      { type: 'expense', name: 'Rent', amount: 24000, desc: 'Apartment Monthly Rent', date: makeDate(0, 2), method: 'bank_transfer', recur: true, freq: 'monthly', notes: 'Fixed housing cost' },
      { type: 'expense', name: 'Food & Dining', amount: 3450, desc: 'Weekend Dinner & Bistro', date: makeDate(0, 4), method: 'credit_card', recur: false, freq: '', notes: 'Dining with friends' },
      { type: 'expense', name: 'Groceries', amount: 4800, desc: 'Monthly Supermarket Provisions', date: makeDate(0, 5), method: 'upi', recur: false, freq: '', notes: 'Household essentials' },
      { type: 'expense', name: 'Transportation', amount: 2100, desc: 'Fuel & Metro card refill', date: makeDate(0, 8), method: 'upi', recur: false, freq: '', notes: 'Daily commute' },
      { type: 'expense', name: 'Subscriptions', amount: 1499, desc: 'Netflix 4K & Spotify Family', date: makeDate(0, 9), method: 'credit_card', recur: true, freq: 'monthly', notes: 'Digital entertainment' },
      { type: 'expense', name: 'Bills & Utilities', amount: 3200, desc: 'Electricity & Broadband Bill', date: makeDate(0, 10), method: 'upi', recur: true, freq: 'monthly', notes: 'Fiber internet 300Mbps' },
      { type: 'expense', name: 'Food & Dining', amount: 1250, desc: 'Lunch at Cafe', date: makeDate(0, 14), method: 'upi', recur: false, freq: '', notes: 'Work day meal' },
      { type: 'expense', name: 'Shopping', amount: 4500, desc: 'Noise-Canceling Headphones', date: makeDate(0, 16), method: 'credit_card', recur: false, freq: '', notes: 'Office electronics' },
      { type: 'expense', name: 'Health & Fitness', amount: 2500, desc: 'Gym Membership Renewal', date: makeDate(0, 18), method: 'upi', recur: true, freq: 'monthly', notes: 'Fitness center' },

      // Month -1 (Last Month)
      { type: 'income', name: 'Salary', amount: 85000, desc: 'Monthly Salary Credit', date: makeDate(1, 1), method: 'bank_transfer', recur: true, freq: 'monthly', notes: '' },
      { type: 'income', name: 'Investments', amount: 8400, desc: 'Mutual Fund Dividend & Stock Return', date: makeDate(1, 15), method: 'bank_transfer', recur: false, freq: '', notes: '' },
      { type: 'expense', name: 'Rent', amount: 24000, desc: 'Apartment Monthly Rent', date: makeDate(1, 2), method: 'bank_transfer', recur: true, freq: 'monthly', notes: '' },
      { type: 'expense', name: 'Food & Dining', amount: 9800, desc: 'Dining & Food Deliveries Total', date: makeDate(1, 12), method: 'credit_card', recur: false, freq: '', notes: '' },
      { type: 'expense', name: 'Groceries', amount: 7200, desc: 'Supermarket & Fresh Groceries', date: makeDate(1, 8), method: 'upi', recur: false, freq: '', notes: '' },
      { type: 'expense', name: 'Transportation', amount: 3800, desc: 'Cab rides & Fuel', date: makeDate(1, 20), method: 'upi', recur: false, freq: '', notes: '' },
      { type: 'expense', name: 'Bills & Utilities', amount: 3600, desc: 'Electricity, Water & Wi-Fi', date: makeDate(1, 10), method: 'bank_transfer', recur: true, freq: 'monthly', notes: '' },
      { type: 'expense', name: 'Subscriptions', amount: 1499, desc: 'Media Subscriptions', date: makeDate(1, 9), method: 'credit_card', recur: true, freq: 'monthly', notes: '' },
      { type: 'expense', name: 'Shopping', amount: 6200, desc: 'Apparel & Footwear', date: makeDate(1, 22), method: 'credit_card', recur: false, freq: '', notes: '' },
      { type: 'expense', name: 'Travel', amount: 8500, desc: 'Interstate Weekend Trip Train & Hotel', date: makeDate(1, 26), method: 'credit_card', recur: false, freq: '', notes: '' },

      // Month -2 (Two Months Ago)
      { type: 'income', name: 'Salary', amount: 85000, desc: 'Monthly Salary Credit', date: makeDate(2, 1), method: 'bank_transfer', recur: true, freq: 'monthly', notes: '' },
      { type: 'expense', name: 'Rent', amount: 24000, desc: 'Apartment Monthly Rent', date: makeDate(2, 2), method: 'bank_transfer', recur: true, freq: 'monthly', notes: '' },
      { type: 'expense', name: 'Food & Dining', amount: 8900, desc: 'Restaurants & Weekend Brunches', date: makeDate(2, 11), method: 'upi', recur: false, freq: '', notes: '' },
      { type: 'expense', name: 'Groceries', amount: 6800, desc: 'Pantry Supplies', date: makeDate(2, 6), method: 'credit_card', recur: false, freq: '', notes: '' },
      { type: 'expense', name: 'Transportation', amount: 3400, desc: 'Commute Expenses', date: makeDate(2, 18), method: 'upi', recur: false, freq: '', notes: '' },
      { type: 'expense', name: 'Bills & Utilities', amount: 3100, desc: 'Utilities & Connectivity', date: makeDate(2, 10), method: 'upi', recur: true, freq: 'monthly', notes: '' },
      { type: 'expense', name: 'Education', amount: 4500, desc: 'Cloud Computing Certification Exam', date: makeDate(2, 24), method: 'credit_card', recur: false, freq: '', notes: '' }
    ];

    for (const item of transactionsData) {
      const cId = catMap[item.name] || null;
      await query(
        `INSERT INTO transactions (user_id, category_id, type, amount, description, date, payment_method, is_recurring, recurring_frequency, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [targetUserId, cId, item.type, item.amount, item.desc, item.date, item.method, item.recur, item.freq, item.notes]
      );
    }

    // 3. Set Monthly Adaptive Budgets for current month
    const budgetsToSet = [
      { name: 'Food & Dining', amount: 8000 },
      { name: 'Groceries', amount: 8000 },
      { name: 'Rent', amount: 24000 },
      { name: 'Bills & Utilities', amount: 4500 },
      { name: 'Transportation', amount: 4000 },
      { name: 'Shopping', amount: 5000 },
      { name: 'Subscriptions', amount: 2000 }
    ];

    for (const b of budgetsToSet) {
      const cId = catMap[b.name];
      if (cId) {
        await query(
          `INSERT INTO budgets (user_id, category_id, amount, month, year)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (user_id, category_id, month, year) DO UPDATE SET amount = $3`,
          [targetUserId, cId, b.amount, currMonth, currYear]
        );
      }
    }

    // 4. Create Milestone Savings Goals
    const savingsGoals = [
      { name: 'Emergency Contingency Fund', target: 150000, current: 85000, date: `${currYear}-12-31`, icon: '🛡️', color: '#10b981', status: 'active' },
      { name: 'Next-Gen Developer Rig', target: 120000, current: 92000, date: `${currYear}-08-15`, icon: '💻', color: '#3b82f6', status: 'active' },
      { name: 'Annual Vacation & Retreat', target: 45000, current: 45000, date: `${currYear}-06-30`, icon: '🏖️', color: '#8b5cf6', status: 'completed' }
    ];

    for (const g of savingsGoals) {
      await query(
        `INSERT INTO savings_goals (user_id, name, target_amount, current_amount, target_date, icon, color, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [targetUserId, g.name, g.target, g.current, g.date, g.icon, g.color, g.status]
      );
    }

    // 5. Intelligent Pre-Generated Alerts
    const alertsData = [
      {
        type: 'prediction_alert',
        title: 'Predictive Spend Forecast Ready',
        message: 'Based on 3-month velocity, your predicted next month expenses are ~₹51,450. Projected net savings rate: 39.5%.'
      },
      {
        type: 'budget_warning',
        title: 'Shopping Approaching Limit',
        message: 'Shopping has reached 90% (₹4,500 of ₹5,000) for this month. Slow down discretionary purchases.'
      },
      {
        type: 'goal_milestone',
        title: '🎉 Vacation Retreat Goal Completed!',
        message: 'You have reached 100% of your ₹45,000 target for Annual Vacation. Great financial discipline!'
      }
    ];

    for (const a of alertsData) {
      await query(
        `INSERT INTO alerts (user_id, type, title, message, is_read)
         VALUES ($1, $2, $3, $4, false)`,
        [targetUserId, a.type, a.title, a.message]
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Comprehensive demonstration dataset loaded successfully!',
      userEmail: 'examiner@demo.edu',
      transactionsCount: transactionsData.length,
      budgetsCount: budgetsToSet.length,
      goalsCount: savingsGoals.length
    });
  } catch (error: any) {
    console.error('Seed demo error:', error);
    return NextResponse.json({ error: error.message || 'Failed to seed demo data' }, { status: 500 });
  }
}

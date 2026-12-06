import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(request.url);
    const month = parseInt(url.searchParams.get('month') || String(new Date().getMonth() + 1));
    const year = parseInt(url.searchParams.get('year') || String(new Date().getFullYear()));

    // Total income & expense for current month
    const summaryResult = await query(
      `SELECT type, COALESCE(SUM(amount), 0) as total
       FROM transactions WHERE user_id = $1 AND EXTRACT(MONTH FROM date) = $2 AND EXTRACT(YEAR FROM date) = $3
       GROUP BY type`,
      [user.id, month, year]
    );

    let totalIncome = 0, totalExpense = 0;
    for (const row of summaryResult.rows) {
      if (row.type === 'income') totalIncome = parseFloat(row.total);
      if (row.type === 'expense') totalExpense = parseFloat(row.total);
    }

    // Category-wise expenses
    const categoryExpenses = await query(
      `SELECT c.name, c.icon, c.color, COALESCE(SUM(t.amount), 0) as total
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = $1 AND t.type = 'expense' AND EXTRACT(MONTH FROM t.date) = $2 AND EXTRACT(YEAR FROM t.date) = $3
       GROUP BY c.id, c.name, c.icon, c.color
       ORDER BY total DESC`,
      [user.id, month, year]
    );

    // Monthly trend (last 6 months)
    const trendResult = await query(
      `SELECT 
        EXTRACT(MONTH FROM date) as month,
        EXTRACT(YEAR FROM date) as year,
        type,
        COALESCE(SUM(amount), 0) as total
       FROM transactions
       WHERE user_id = $1 AND date >= (CURRENT_DATE - INTERVAL '6 months')
       GROUP BY EXTRACT(MONTH FROM date), EXTRACT(YEAR FROM date), type
       ORDER BY year, month`,
      [user.id]
    );

    // Recent transactions
    const recentTransactions = await query(
      `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = $1
       ORDER BY t.date DESC, t.created_at DESC
       LIMIT 5`,
      [user.id]
    );

    // Savings goals summary
    const goalsResult = await query(
      `SELECT COUNT(*) as total_goals,
              COUNT(CASE WHEN status = 'active' THEN 1 END) as active_goals,
              COALESCE(SUM(current_amount), 0) as total_saved,
              COALESCE(SUM(target_amount), 0) as total_target
       FROM savings_goals WHERE user_id = $1`,
      [user.id]
    );

    // Unread alerts count
    const alertsResult = await query(
      'SELECT COUNT(*) FROM alerts WHERE user_id = $1 AND is_read = FALSE',
      [user.id]
    );

    // Recurring expenses total
    const recurringResult = await query(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM transactions WHERE user_id = $1 AND is_recurring = TRUE AND type = 'expense'
       AND EXTRACT(MONTH FROM date) = $2 AND EXTRACT(YEAR FROM date) = $3`,
      [user.id, month, year]
    );

    // Budget usage
    const budgetUsage = await query(
      `SELECT b.id, b.amount as budget_amount, c.name as category_name, c.icon, c.color,
              COALESCE(SUM(t.amount), 0) as spent
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       LEFT JOIN transactions t ON t.category_id = b.category_id AND t.user_id = b.user_id
         AND t.type = 'expense' AND EXTRACT(MONTH FROM t.date) = b.month AND EXTRACT(YEAR FROM t.date) = b.year
       WHERE b.user_id = $1 AND b.month = $2 AND b.year = $3
       GROUP BY b.id, b.amount, c.name, c.icon, c.color
       ORDER BY spent DESC`,
      [user.id, month, year]
    );

    return NextResponse.json({
      summary: {
        totalIncome,
        totalExpense,
        netSavings: totalIncome - totalExpense,
        savingsRate: totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100) : 0,
      },
      categoryExpenses: categoryExpenses.rows,
      monthlyTrend: trendResult.rows,
      recentTransactions: recentTransactions.rows,
      goals: goalsResult.rows[0],
      unreadAlerts: parseInt(alertsResult.rows[0].count),
      recurringTotal: parseFloat(recurringResult.rows[0].total),
      budgetUsage: budgetUsage.rows,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

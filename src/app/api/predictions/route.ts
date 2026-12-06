import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // Get last 3 months of spending by category
    const historicalData = await query(
      `SELECT c.name as category_name, c.icon, c.color,
              EXTRACT(MONTH FROM t.date) as month,
              EXTRACT(YEAR FROM t.date) as year,
              COALESCE(SUM(t.amount), 0) as total
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = $1 AND t.type = 'expense' AND t.date >= (CURRENT_DATE - INTERVAL '3 months')
       GROUP BY c.id, c.name, c.icon, c.color, EXTRACT(MONTH FROM t.date), EXTRACT(YEAR FROM t.date)
       ORDER BY c.name, year, month`,
      [user.id]
    );

    // Calculate predictions based on average of last 3 months
    const categoryAvg: Record<string, { name: string; icon: string; color: string; total: number; count: number; months: { month: number; year: number; total: number }[] }> = {};

    for (const row of historicalData.rows) {
      const key = row.category_name;
      if (!categoryAvg[key]) {
        categoryAvg[key] = { name: row.category_name, icon: row.icon, color: row.color, total: 0, count: 0, months: [] };
      }
      categoryAvg[key].total += parseFloat(row.total);
      categoryAvg[key].count += 1;
      categoryAvg[key].months.push({
        month: parseInt(row.month),
        year: parseInt(row.year),
        total: parseFloat(row.total),
      });
    }

    const predictions = Object.values(categoryAvg).map((cat) => {
      const avg = cat.total / Math.max(cat.count, 1);
      const trend = cat.months.length >= 2
        ? ((cat.months[cat.months.length - 1].total - cat.months[0].total) / Math.max(cat.months[0].total, 1)) * 100
        : 0;

      return {
        category: cat.name,
        icon: cat.icon,
        color: cat.color,
        predicted_amount: Math.round(avg * (1 + trend / 300)), // slight trend adjustment
        average_amount: Math.round(avg),
        trend_percentage: Math.round(trend),
        trend_direction: trend > 5 ? 'up' : trend < -5 ? 'down' : 'stable',
        historical: cat.months,
      };
    }).sort((a, b) => b.predicted_amount - a.predicted_amount);

    // Total predicted expense
    const totalPredicted = predictions.reduce((sum, p) => sum + p.predicted_amount, 0);

    // Compare with income
    const incomeResult = await query(
      `SELECT COALESCE(AVG(monthly_total), 0) as avg_income FROM (
        SELECT SUM(amount) as monthly_total
        FROM transactions
        WHERE user_id = $1 AND type = 'income' AND date >= (CURRENT_DATE - INTERVAL '3 months')
        GROUP BY EXTRACT(MONTH FROM date), EXTRACT(YEAR FROM date)
      ) sub`,
      [user.id]
    );
    const avgIncome = parseFloat(incomeResult.rows[0].avg_income || '0');

    // Budget comparison
    const budgetComparison = await query(
      `SELECT b.amount as budget_amount, c.name as category_name, c.icon, c.color
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       WHERE b.user_id = $1 AND b.month = $2 AND b.year = $3`,
      [user.id, currentMonth, currentYear]
    );

    const budgetWarnings = [];
    for (const budget of budgetComparison.rows) {
      const prediction = predictions.find((p) => p.category === budget.category_name);
      if (prediction && prediction.predicted_amount > parseFloat(budget.budget_amount)) {
        budgetWarnings.push({
          category: budget.category_name,
          icon: budget.icon,
          budget: parseFloat(budget.budget_amount),
          predicted: prediction.predicted_amount,
          overspend: prediction.predicted_amount - parseFloat(budget.budget_amount),
        });
      }
    }

    return NextResponse.json({
      predictions,
      totalPredicted,
      avgIncome: Math.round(avgIncome),
      predictedSavings: Math.round(avgIncome - totalPredicted),
      budgetWarnings,
      month: currentMonth,
      year: currentYear,
    });
  } catch (error) {
    console.error('Predictions error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

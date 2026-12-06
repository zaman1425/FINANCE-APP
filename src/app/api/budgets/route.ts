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

    const result = await query(
      `SELECT b.*, c.name as category_name, c.icon as category_icon, c.color as category_color,
              COALESCE(SUM(t.amount), 0) as spent
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       LEFT JOIN transactions t ON t.category_id = b.category_id AND t.user_id = b.user_id
         AND t.type = 'expense' AND EXTRACT(MONTH FROM t.date) = b.month AND EXTRACT(YEAR FROM t.date) = b.year
       WHERE b.user_id = $1 AND b.month = $2 AND b.year = $3
       GROUP BY b.id, c.name, c.icon, c.color
       ORDER BY c.name`,
      [user.id, month, year]
    );

    return NextResponse.json({ budgets: result.rows });
  } catch (error) {
    console.error('Get budgets error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { category_id, amount, month, year } = await request.json();

    if (!category_id || !amount || !month || !year) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO budgets (user_id, category_id, amount, month, year)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, category_id, month, year)
       DO UPDATE SET amount = $3, updated_at = NOW()
       RETURNING *`,
      [user.id, category_id, amount, month, year]
    );

    return NextResponse.json({ budget: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Create budget error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

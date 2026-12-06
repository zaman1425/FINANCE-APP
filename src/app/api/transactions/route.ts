import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const type = url.searchParams.get('type'); // income | expense
    const category = url.searchParams.get('category');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    const search = url.searchParams.get('search');

    let whereClause = 'WHERE t.user_id = $1';
    const params: unknown[] = [user.id];
    let paramCount = 1;

    if (type) {
      paramCount++;
      whereClause += ` AND t.type = $${paramCount}`;
      params.push(type);
    }

    if (category) {
      paramCount++;
      whereClause += ` AND t.category_id = $${paramCount}`;
      params.push(category);
    }

    if (startDate) {
      paramCount++;
      whereClause += ` AND t.date >= $${paramCount}`;
      params.push(startDate);
    }

    if (endDate) {
      paramCount++;
      whereClause += ` AND t.date <= $${paramCount}`;
      params.push(endDate);
    }

    if (search) {
      paramCount++;
      whereClause += ` AND (t.description ILIKE $${paramCount} OR t.notes ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query(
      `SELECT COUNT(*) FROM transactions t ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // Get transactions with category info
    paramCount++;
    const limitParam = paramCount;
    paramCount++;
    const offsetParam = paramCount;
    params.push(limit, offset);

    const result = await query(
      `SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       ${whereClause}
       ORDER BY t.date DESC, t.created_at DESC
       LIMIT $${limitParam} OFFSET $${offsetParam}`,
      params
    );

    return NextResponse.json({
      transactions: result.rows,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { type, amount, description, date, category_id, payment_method, is_recurring, recurring_frequency, notes } = await request.json();

    if (!type || !amount || !date) {
      return NextResponse.json({ error: 'Type, amount, and date are required' }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO transactions (user_id, type, amount, description, date, category_id, payment_method, is_recurring, recurring_frequency, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [user.id, type, amount, description, date, category_id, payment_method || 'cash', is_recurring || false, recurring_frequency, notes]
    );

    // Check budget alerts
    if (type === 'expense' && category_id) {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      const budgetResult = await query(
        'SELECT amount FROM budgets WHERE user_id = $1 AND category_id = $2 AND month = $3 AND year = $4',
        [user.id, category_id, month, year]
      );

      if (budgetResult.rows.length > 0) {
        const budgetAmount = parseFloat(budgetResult.rows[0].amount);

        const spentResult = await query(
          `SELECT COALESCE(SUM(amount), 0) as total_spent FROM transactions 
           WHERE user_id = $1 AND category_id = $2 AND type = 'expense'
           AND EXTRACT(MONTH FROM date) = $3 AND EXTRACT(YEAR FROM date) = $4`,
          [user.id, category_id, month, year]
        );

        const totalSpent = parseFloat(spentResult.rows[0].total_spent);
        const percentage = (totalSpent / budgetAmount) * 100;

        const catResult = await query('SELECT name FROM categories WHERE id = $1', [category_id]);
        const categoryName = catResult.rows[0]?.name || 'Unknown';

        if (percentage >= 100) {
          await query(
            `INSERT INTO alerts (user_id, type, title, message, related_id)
             VALUES ($1, 'budget_exceeded', $2, $3, $4)`,
            [user.id, `Budget Exceeded: ${categoryName}`, `You've exceeded your ${categoryName} budget! Spent ₹${totalSpent.toFixed(0)} of ₹${budgetAmount.toFixed(0)}.`, category_id]
          );
        } else if (percentage >= 80) {
          await query(
            `INSERT INTO alerts (user_id, type, title, message, related_id)
             VALUES ($1, 'budget_warning', $2, $3, $4)`,
            [user.id, `Budget Warning: ${categoryName}`, `You've used ${percentage.toFixed(0)}% of your ${categoryName} budget (₹${totalSpent.toFixed(0)} of ₹${budgetAmount.toFixed(0)}).`, category_id]
          );
        }
      }
    }

    return NextResponse.json({ transaction: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Create transaction error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const result = await query(
      'SELECT * FROM savings_goals WHERE user_id = $1 ORDER BY created_at DESC',
      [user.id]
    );

    return NextResponse.json({ goals: result.rows });
  } catch (error) {
    console.error('Get goals error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { name, target_amount, target_date, icon, color } = await request.json();

    if (!name || !target_amount) {
      return NextResponse.json({ error: 'Name and target amount are required' }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO savings_goals (user_id, name, target_amount, target_date, icon, color)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [user.id, name, target_amount, target_date, icon || '🎯', color || '#10b981']
    );

    return NextResponse.json({ goal: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Create goal error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    await query('DELETE FROM transactions WHERE id = $1 AND user_id = $2', [id, user.id]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete transaction error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const { type, amount, description, date, category_id, payment_method, is_recurring, recurring_frequency, notes } = await request.json();

    const result = await query(
      `UPDATE transactions SET type = $1, amount = $2, description = $3, date = $4, category_id = $5, 
       payment_method = $6, is_recurring = $7, recurring_frequency = $8, notes = $9, updated_at = NOW()
       WHERE id = $10 AND user_id = $11 RETURNING *`,
      [type, amount, description, date, category_id, payment_method, is_recurring, recurring_frequency, notes, id, user.id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    return NextResponse.json({ transaction: result.rows[0] });
  } catch (error) {
    console.error('Update transaction error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

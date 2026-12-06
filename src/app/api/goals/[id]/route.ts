import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const body = await request.json();

    if (body.add_amount !== undefined) {
      // Add to savings
      const result = await query(
        `UPDATE savings_goals SET current_amount = current_amount + $1, updated_at = NOW()
         WHERE id = $2 AND user_id = $3 RETURNING *`,
        [body.add_amount, id, user.id]
      );

      if (result.rows.length === 0) {
        return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
      }

      const goal = result.rows[0];

      // Check if goal completed
      if (parseFloat(goal.current_amount) >= parseFloat(goal.target_amount)) {
        await query(
          `UPDATE savings_goals SET status = 'completed', updated_at = NOW() WHERE id = $1`,
          [id]
        );
        await query(
          `INSERT INTO alerts (user_id, type, title, message, related_id)
           VALUES ($1, 'goal_milestone', $2, $3, $4)`,
          [user.id, `🎉 Goal Achieved: ${goal.name}`, `Congratulations! You've reached your savings goal of ₹${parseFloat(goal.target_amount).toLocaleString()}.`, id]
        );
      } else if (parseFloat(goal.current_amount) >= parseFloat(goal.target_amount) * 0.75) {
        await query(
          `INSERT INTO alerts (user_id, type, title, message, related_id)
           VALUES ($1, 'goal_milestone', $2, $3, $4)`,
          [user.id, `Almost There: ${goal.name}`, `You're 75% of the way to your ${goal.name} goal!`, id]
        );
      }

      return NextResponse.json({ goal: result.rows[0] });
    }

    // Update goal fields
    const { name, target_amount, target_date, icon, color, status } = body;
    const result = await query(
      `UPDATE savings_goals SET name = COALESCE($1, name), target_amount = COALESCE($2, target_amount),
       target_date = COALESCE($3, target_date), icon = COALESCE($4, icon), color = COALESCE($5, color),
       status = COALESCE($6, status), updated_at = NOW()
       WHERE id = $7 AND user_id = $8 RETURNING *`,
      [name, target_amount, target_date, icon, color, status, id, user.id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
    }

    return NextResponse.json({ goal: result.rows[0] });
  } catch (error) {
    console.error('Update goal error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    await query('DELETE FROM savings_goals WHERE id = $1 AND user_id = $2', [id, user.id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete goal error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

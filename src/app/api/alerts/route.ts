import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const result = await query(
      'SELECT * FROM alerts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [user.id]
    );

    return NextResponse.json({ alerts: result.rows });
  } catch (error) {
    console.error('Get alerts error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { alert_id, mark_all_read } = await request.json();

    if (mark_all_read) {
      await query('UPDATE alerts SET is_read = TRUE WHERE user_id = $1', [user.id]);
    } else if (alert_id) {
      await query('UPDATE alerts SET is_read = TRUE WHERE id = $1 AND user_id = $2', [alert_id, user.id]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update alerts error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

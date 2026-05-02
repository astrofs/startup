import { NextResponse } from 'next/server';
import { getSupabaseRouteHandlerClient } from '@/lib/supabase-server';
import { assertEduUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { name } = body as { name?: string };

    const supabase = getSupabaseRouteHandlerClient();
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Authenticated user required.' }, { status: 401 });
    }

    assertEduUser(user);

    const fullName = name || user.user_metadata.full_name || null;

    const { error } = await supabase.from('users').upsert(
      {
        id: user.id,
        email: user.email,
        full_name: fullName
      },
      { onConflict: 'id' }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Invalid request.' },
      { status: 400 }
    );
  }
}

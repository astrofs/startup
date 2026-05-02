import { NextResponse } from 'next/server';
import { getSupabaseRouteHandlerClient } from '@/lib/supabase-server';
import { assertEduUser } from '@/lib/auth';

export async function POST(request: Request) {
  const supabase = getSupabaseRouteHandlerClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    assertEduUser(user);
    const body = await request.json();
    const joinCode = String(body.joinCode || '').trim().toUpperCase();

    if (!joinCode) {
      return NextResponse.json({ error: 'Join code is required.' }, { status: 400 });
    }

    const { data: foundClass, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('join_code', joinCode)
      .single();

    if (classError || !foundClass) {
      return NextResponse.json({ error: 'Class not found for this join code.' }, { status: 404 });
    }

    const { error: memberError } = await supabase.from('class_members').upsert(
      {
        class_id: foundClass.id,
        user_id: user.id
      },
      { onConflict: 'class_id,user_id' }
    );

    if (memberError) {
      return NextResponse.json({ error: memberError.message }, { status: 500 });
    }

    return NextResponse.json({ class: foundClass });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Invalid request.' },
      { status: 400 }
    );
  }
}

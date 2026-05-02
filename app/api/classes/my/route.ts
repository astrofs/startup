import { NextResponse } from 'next/server';
import { getSupabaseRouteHandlerClient } from '@/lib/supabase-server';
import { assertEduUser } from '@/lib/auth';

export async function GET() {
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
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('class_members')
    .select('classes(id, school, course_code, course_title, professor, join_code, created_by, created_at)')
    .eq('user_id', user.id)
    .order('created_at', { foreignTable: 'classes', ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const classes = (data ?? []).map((item) => item.classes).filter(Boolean);
  return NextResponse.json({ classes });
}

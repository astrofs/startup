import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import { getSupabaseRouteHandlerClient } from '@/lib/supabase-server';
import { assertEduUser } from '@/lib/auth';

function createJoinCode() {
  return randomBytes(4).toString('hex').toUpperCase();
}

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
    const { school, courseCode, courseTitle, professor } = body as {
      school?: string;
      courseCode?: string;
      courseTitle?: string;
      professor?: string;
    };

    if (!school || !courseCode || !courseTitle) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
    }

    const joinCode = createJoinCode();

    const { data: createdClass, error: classError } = await supabase
      .from('classes')
      .insert({
        school,
        course_code: courseCode,
        course_title: courseTitle,
        professor: professor || null,
        join_code: joinCode,
        created_by: user.id
      })
      .select('*')
      .single();

    if (classError || !createdClass) {
      return NextResponse.json({ error: classError?.message || 'Failed to create class.' }, { status: 500 });
    }

    const { error: memberError } = await supabase.from('class_members').insert({
      class_id: createdClass.id,
      user_id: user.id
    });

    if (memberError) {
      return NextResponse.json({ error: memberError.message }, { status: 500 });
    }

    return NextResponse.json({ class: createdClass }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Invalid request.' },
      { status: 400 }
    );
  }
}

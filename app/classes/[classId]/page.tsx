import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getSupabaseRouteHandlerClient } from '@/lib/supabase-server';

export default async function ClassPage({ params }: { params: { classId: string } }) {
  const supabase = getSupabaseRouteHandlerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect('/');

  const { data: membership } = await supabase
    .from('class_members')
    .select('class_id')
    .eq('user_id', user.id)
    .eq('class_id', params.classId)
    .maybeSingle();

  if (!membership) notFound();

  const { data: classItem } = await supabase
    .from('classes')
    .select('*')
    .eq('id', params.classId)
    .single();

  if (!classItem) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/dashboard" className="text-sm text-blue-700">← Back to dashboard</Link>
      <h1 className="mt-3 text-2xl font-semibold">{classItem.course_code}: {classItem.course_title}</h1>
      <p className="mt-2 text-slate-600">{classItem.school}{classItem.professor ? ` · ${classItem.professor}` : ''}</p>
      <p className="mt-1 text-sm text-slate-500">Join code: {classItem.join_code}</p>
      <div className="mt-6 rounded-md border bg-white p-4 text-sm text-slate-700">
        Step 2 complete: class pages are now routed and protected. Chat will be added next.
      </div>
    </main>
  );
}

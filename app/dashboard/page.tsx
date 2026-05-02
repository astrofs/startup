import { redirect } from 'next/navigation';
import { getSupabaseRouteHandlerClient } from '@/lib/supabase-server';
import DashboardClient from '@/components/DashboardClient';

export default async function DashboardPage() {
  const supabase = getSupabaseRouteHandlerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/');
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-semibold">ClassOS Dashboard</h1>
      <p className="mt-2 text-slate-600">Signed in as {user.email}</p>
      <div className="mt-6">
        <DashboardClient />
      </div>
    </main>
  );
}

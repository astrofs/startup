'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

type ClassItem = {
  id: string;
  school: string;
  course_code: string;
  course_title: string;
  professor: string | null;
  join_code: string;
  created_at: string;
};

export default function DashboardClient() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [school, setSchool] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [professor, setProfessor] = useState('');
  const [joinCode, setJoinCode] = useState('');

  async function loadClasses() {
    setLoading(true);
    setError(null);
    const response = await fetch('/api/classes/my');
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || 'Failed to load classes.');
      setLoading(false);
      return;
    }
    setClasses(payload.classes || []);
    setLoading(false);
  }

  useEffect(() => {
    void loadClasses();
  }, []);

  async function createClass(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/classes/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school, courseCode, courseTitle, professor })
    });

    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error || 'Failed to create class.');
      return;
    }

    setSchool('');
    setCourseCode('');
    setCourseTitle('');
    setProfessor('');
    await loadClasses();
  }

  async function joinClass(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/classes/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ joinCode })
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error || 'Failed to join class.');
      return;
    }

    setJoinCode('');
    await loadClasses();
  }

  return (
    <div className="space-y-6">
      {error && <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        <form className="rounded-lg border bg-white p-4" onSubmit={createClass}>
          <h2 className="mb-3 text-lg font-semibold">Create class</h2>
          <div className="space-y-2">
            <input className="w-full rounded border px-3 py-2" placeholder="School" value={school} onChange={(e) => setSchool(e.target.value)} required />
            <input className="w-full rounded border px-3 py-2" placeholder="Course code (e.g., BIOL 141)" value={courseCode} onChange={(e) => setCourseCode(e.target.value)} required />
            <input className="w-full rounded border px-3 py-2" placeholder="Course title" value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} required />
            <input className="w-full rounded border px-3 py-2" placeholder="Professor (optional)" value={professor} onChange={(e) => setProfessor(e.target.value)} />
            <button className="w-full rounded bg-slate-900 px-4 py-2 text-white">Create</button>
          </div>
        </form>

        <form className="rounded-lg border bg-white p-4" onSubmit={joinClass}>
          <h2 className="mb-3 text-lg font-semibold">Join class</h2>
          <div className="space-y-2">
            <input className="w-full rounded border px-3 py-2 uppercase" placeholder="Join code" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} required />
            <button className="w-full rounded bg-blue-700 px-4 py-2 text-white">Join</button>
          </div>
        </form>
      </div>

      <div className="rounded-lg border bg-white p-4">
        <h2 className="mb-3 text-lg font-semibold">Your classes</h2>
        {loading ? (
          <p className="text-sm text-slate-600">Loading classes...</p>
        ) : classes.length === 0 ? (
          <p className="text-sm text-slate-600">No classes yet. Create one or join with a code.</p>
        ) : (
          <ul className="space-y-2">
            {classes.map((item) => (
              <li key={item.id} className="rounded border p-3">
                <Link href={`/classes/${item.id}`} className="font-medium text-blue-700">
                  {item.course_code}: {item.course_title}
                </Link>
                <p className="text-sm text-slate-600">{item.school}{item.professor ? ` · ${item.professor}` : ''}</p>
                <p className="text-xs text-slate-500">Join code: {item.join_code}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

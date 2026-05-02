# ClassOS MVP (Steps 1-2)

This repository now includes:

- Step 1: Next.js + Tailwind + Supabase auth with `.edu` restriction
- Step 2: Class system (create class, join class by code, view joined classes)

## Auth flow reliability fix

`signUp` can return without a session when email confirmation is enabled.
To keep profile creation reliable:

1. A DB trigger auto-creates `public.users` rows when `auth.users` is inserted.
2. `POST /api/auth/register` remains as a safe profile sync endpoint after verified sign-in.

## Features currently implemented

- Sign up / sign in with `.edu` domain enforcement
- Protected dashboard
- Create class API
- Join class API
- Fetch current user's classes API
- Dashboard UI for create/join/list classes
- Class detail route: `/classes/[classId]`

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env file:
   ```bash
   cp .env.example .env.local
   ```
3. Add Supabase URL + anon key into `.env.local`.
4. Apply `db/schema.sql` in Supabase SQL editor.
5. Start dev server:
   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

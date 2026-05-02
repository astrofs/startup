-- ClassOS MVP schema (Steps 1-2)
create extension if not exists "uuid-ossp";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  created_at timestamptz not null default now(),
  constraint users_email_edu check (lower(email) like '%.edu')
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  school text not null,
  course_code text not null,
  course_title text not null,
  professor text,
  join_code text unique not null,
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint classes_join_code_format check (join_code = upper(join_code) and length(join_code) >= 6)
);

create table if not exists public.class_members (
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(new.email) not like '%.edu' then
    raise exception 'Only .edu email addresses are allowed';
  end if;

  insert into public.users (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', null))
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.users.full_name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

alter table public.users enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;

drop policy if exists "Users can read own profile" on public.users;
create policy "Users can read own profile"
  on public.users for select
  using (auth.uid() = id);

drop policy if exists "Users can write own profile" on public.users;
create policy "Users can write own profile"
  on public.users for insert
  with check (auth.uid() = id and lower(email) like '%.edu');

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id and lower(email) like '%.edu');

drop policy if exists "Members can view classes" on public.classes;
create policy "Members can view classes"
  on public.classes for select
  using (
    exists (
      select 1 from public.class_members cm
      where cm.class_id = classes.id and cm.user_id = auth.uid()
    )
  );

drop policy if exists "Edu users can create classes" on public.classes;
create policy "Edu users can create classes"
  on public.classes for insert
  with check (
    auth.uid() = created_by
    and exists (
      select 1 from public.users u
      where u.id = auth.uid() and lower(u.email) like '%.edu'
    )
  );

drop policy if exists "Members can view memberships" on public.class_members;
create policy "Members can view memberships"
  on public.class_members for select
  using (user_id = auth.uid());

drop policy if exists "Edu users can join classes" on public.class_members;
create policy "Edu users can join classes"
  on public.class_members for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.users u
      where u.id = auth.uid() and lower(u.email) like '%.edu'
    )
  );

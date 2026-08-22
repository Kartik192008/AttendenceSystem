-- Att Attendance Platform
-- Run this in the Supabase SQL editor when you are ready to enable shared sync.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  threshold numeric not null default 75 check (threshold >= 0 and threshold <= 100),
  semester_start date not null default '2026-08-17',
  semester_end date not null default '2026-12-20',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null,
  name text not null,
  faculty text not null default '',
  type text not null default 'Theory',
  credits integer not null default 0,
  color text not null default '#0f766e',
  created_at timestamptz not null default now(),
  unique (user_id, code)
);

create table if not exists public.lectures (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id text not null references public.subjects(id) on delete cascade,
  lecture_date date not null,
  start_time text not null,
  end_time text not null,
  status text not null check (status in ('present', 'absent', 'cancelled', 'upcoming')),
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.calendar_events (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_date date not null,
  label text not null,
  event_type text not null default 'holiday',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.lectures enable row level security;
alter table public.calendar_events enable row level security;

create policy "profiles are private" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "subjects are private" on public.subjects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "lectures are private" on public.lectures for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "calendar events are private" on public.calendar_events for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
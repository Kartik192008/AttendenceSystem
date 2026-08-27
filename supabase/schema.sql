create table if not exists public.profiles (
  id text primary key,
  name text not null,
  email text not null,
  threshold integer not null default 75,
  semester_start text not null,
  semester_end text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.subjects (
  id text primary key,
  code text not null,
  name text not null,
  faculty text not null,
  type text not null check (type in ('theory', 'lab', 'viva')),
  credits integer not null,
  color text not null,
  user_id text not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.lectures (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  lecture_date text not null,
  start_time text not null,
  end_time text not null,
  status text not null check (status in ('present', 'absent', 'cancelled', 'upcoming')),
  note text not null default '',
  user_id text not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.calendar_events (
  id text primary key,
  event_date text not null,
  label text not null,
  event_type text not null check (event_type in ('milestone', 'holiday', 'exam')),
  user_id text not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.lectures enable row level security;
alter table public.calendar_events enable row level security;

create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can upsert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users can view own subjects" on public.subjects for select using (auth.uid() = user_id);
create policy "Users can insert own subjects" on public.subjects for insert with check (auth.uid() = user_id);
create policy "Users can update own subjects" on public.subjects for update using (auth.uid() = user_id);
create policy "Users can delete own subjects" on public.subjects for delete using (auth.uid() = user_id);

create policy "Users can view own lectures" on public.lectures for select using (auth.uid() = user_id);
create policy "Users can insert own lectures" on public.lectures for insert with check (auth.uid() = user_id);
create policy "Users can update own lectures" on public.lectures for update using (auth.uid() = user_id);
create policy "Users can delete own lectures" on public.lectures for delete using (auth.uid() = user_id);

create policy "Users can view own events" on public.calendar_events for select using (auth.uid() = user_id);
create policy "Users can insert own events" on public.calendar_events for insert with check (auth.uid() = user_id);
create policy "Users can update own events" on public.calendar_events for update using (auth.uid() = user_id);
create policy "Users can delete own events" on public.calendar_events for delete using (auth.uid() = user_id);

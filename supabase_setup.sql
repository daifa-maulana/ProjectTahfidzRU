-- =========================================================
-- DATABASE SETUP: PONDOK PESANTREN ROUDHLATUL ULUM
-- Copy & Paste script ini ke SQL Editor di Supabase Anda.
-- =========================================================

-- 1. Create Custom Types
create type user_role as enum ('admin', 'wali');

-- 2. Profiles Table (Link to Supabase Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  role user_role default 'wali'::user_role,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Santri Table
create table public.santri (
  id uuid default uuid_generate_v4() primary key,
  nis text unique not null,
  name text not null,
  class text not null,
  type text check (type in ('Mukim', 'Non-Mukim')),
  status text default 'Aktif',
  guardian_id uuid references public.profiles(id), -- Link to Wali
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Absensi Table
create table public.absensi (
  id uuid default uuid_generate_v4() primary key,
  santri_id uuid references public.santri(id) on delete cascade not null,
  status text check (status in ('Hadir', 'Izin', 'Sakit', 'Alpa')) not null,
  date date default current_date not null,
  ustadz_id uuid references public.profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Tahfidz Logs Table
create table public.tahfidz_logs (
  id uuid default uuid_generate_v4() primary key,
  santri_id uuid references public.santri(id) on delete cascade not null,
  surah text not null,
  ayat text not null,
  score text, -- A+, A, B, etc.
  type text check (type in ('Ziyadah', 'Murojaah')),
  notes text,
  ustadz_id uuid references public.profiles(id),
  date date default current_date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Keuangan Table
create table public.keuangan (
  id uuid default uuid_generate_v4() primary key,
  santri_id uuid references public.santri(id) on delete cascade not null,
  label text not null,
  amount numeric not null,
  type text check (type in ('Bayar', 'Tarik', 'Topup')) not null,
  date date default current_date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Ijazah Table
create table public.ijazah (
  id uuid default uuid_generate_v4() primary key,
  santri_id uuid references public.santri(id) on delete cascade not null,
  title text not null,
  type text not null, -- Tahfidz, Formal, etc.
  file_url text, -- Link to storage file
  issue_date date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================
-- SECURITY POLICIES (RLS)
-- =========================================================

-- Enable RLS logic
alter table public.profiles enable row level security;
alter table public.santri enable row level security;
alter table public.absensi enable row level security;
alter table public.tahfidz_logs enable row level security;
alter table public.keuangan enable row level security;
alter table public.ijazah enable row level security;

-- Admin Policy: Can Do Everything
create policy "Admins have full access" on public.profiles for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Santri Access (Wali can only see their children)
create policy "Wali can view their children" on public.santri for select using (
  guardian_id = auth.uid() or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Log Data Access (Absensi, Tahfidz, Keuangan)
create policy "Wali can view logs of their children" on public.absensi for select using (
  santri_id in (select id from public.santri where guardian_id = auth.uid()) or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

create policy "Wali can view tahfidz of their children" on public.tahfidz_logs for select using (
  santri_id in (select id from public.santri where guardian_id = auth.uid()) or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

create policy "Wali can view finance of their children" on public.keuangan for select using (
  santri_id in (select id from public.santri where guardian_id = auth.uid()) or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Helper: Auto create profile on signup
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'wali');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

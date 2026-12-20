-- ThaiFlow Supabase Schema
-- Run this in your Supabase Dashboard -> SQL Editor (or via Supabase CLI).
-- All tables are protected by Row Level Security (RLS) so each user only accesses their own data.

-- 1. User preferences & adaptive level state
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_level text not null default 'script' check (current_level in ('script', 'core', 'reading', 'fluency')),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  show_tone_colors boolean not null default true,
  show_tone_markers boolean not null default true,
  show_phonetics boolean not null default true,
  show_ipa boolean not null default false,
  show_gloss boolean not null default true,
  audio_rate real not null default 1.0,
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

create policy "Users can view own profile"
  on public.user_profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own profile"
  on public.user_profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on public.user_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Personal Word Vault (saved words from Dictionary or Reading Assistant)
create table if not exists public.saved_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  thai text not null,
  english text not null default '',
  phonetic text not null default '',
  ipa text not null default '',
  tone text not null default 'mid',
  note text not null default '',
  category text not null default 'personal',
  mastery integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, thai)
);

alter table public.saved_words enable row level security;

create policy "Users can manage own saved words"
  on public.saved_words for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Completed micro-sessions (zero-guilt log — celebrates wins, never punishes misses)
create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  energy_mode text not null check (energy_mode in ('1m', '3m', 'deep')),
  level text not null default 'script',
  correct_count integer not null default 0,
  total_count integer not null default 0,
  duration_seconds integer not null default 0,
  completed_at timestamptz not null default now()
);

alter table public.practice_sessions enable row level security;

create policy "Users can manage own practice sessions"
  on public.practice_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Custom pasted Thai passages for the Reading Assistant
create table if not exists public.custom_texts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.custom_texts enable row level security;

create policy "Users can manage own custom texts"
  on public.custom_texts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Helpful indexes
create index if not exists idx_saved_words_user on public.saved_words(user_id);
create index if not exists idx_practice_sessions_user on public.practice_sessions(user_id, completed_at desc);
create index if not exists idx_custom_texts_user on public.custom_texts(user_id, created_at desc);

-- ByteFixer Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this in your Supabase SQL Editor.

-- 1. Comments table (nested 1-level via parent_id)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_slug text not null,
  name text not null,
  email text, 
  content text not null,
  parent_id uuid references public.comments(id) on delete cascade,
  approved boolean not null default false,
  is_admin_reply boolean not null default false,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists idx_comments_post_approved_created
  on public.comments (post_slug, approved, created_at asc);

create index if not exists idx_comments_ip_hash_created
  on public.comments (ip_hash, created_at desc);

alter table public.comments enable row level security;

-- Public can only read approved comments (server API uses service role for inserts & moderation)
drop policy if exists "Public can read approved comments" on public.comments;
create policy "Public can read approved comments"
  on public.comments
  for select
  to anon, authenticated
  using (approved = true);

-- 2. Helpful feedback counts per article
create table if not exists public.helpful_votes (
  post_slug text primary key,
  yes_count integer not null default 0,
  no_count integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.helpful_votes enable row level security;

drop policy if exists "Public can read helpful votes" on public.helpful_votes;
create policy "Public can read helpful votes"
  on public.helpful_votes
  for select
  to anon, authenticated
  using (true);

-- 3. Newsletter subscribers
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.subscribers enable row level security;

-- 4. Topic requests from users
create table if not exists public.topic_requests (
  id uuid primary key default gen_random_uuid(),
  name text,
  topic text not null,
  created_at timestamptz not null default now()
);

alter table public.topic_requests enable row level security;

-- 5. Blog posts (allows publishing/editing directly from live /admin)
create table if not exists public.posts (
  slug text primary key,
  title text not null,
  description text not null,
  tags text[] not null default '{}',
  date text not null,
  updated text not null,
  author text not null default 'ByteFixer Team',
  image text not null default '/images/posts/phone-storage-full.svg',
  image_alt text not null default '',
  quick_answer text not null default '',
  faq jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  draft boolean not null default false,
  content text not null,
  content_html text not null default '',
  headings jsonb not null default '[]'::jsonb,
  reading_time text not null default '2 min read',
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_draft_date
  on public.posts (draft, date desc);

alter table public.posts enable row level security;

drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
  on public.posts
  for select
  to anon, authenticated
  using (draft = false);

-- 6. Admin login brute-force protection (service role only)
create table if not exists public.admin_login_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_login_attempts_ip_created
  on public.admin_login_attempts (ip_hash, created_at desc);

alter table public.admin_login_attempts enable row level security;


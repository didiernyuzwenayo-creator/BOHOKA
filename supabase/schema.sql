-- BOHOKA initial schema. Apply only to a dedicated BOHOKA Supabase project.
create extension if not exists pgcrypto;
create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text not null check(char_length(display_name) between 1 and 80), birth_date date, created_at timestamptz not null default now());
create table if not exists public.stories (id uuid primary key default gen_random_uuid(), author_id uuid references auth.users(id) on delete set null, title text not null check(char_length(title) between 1 and 120), body text not null check(char_length(body) between 1 and 5000), anonymous boolean not null default false, status text not null default 'pending' check(status in ('pending','published','rejected')), created_at timestamptz not null default now());
create table if not exists public.advice_questions (id uuid primary key default gen_random_uuid(), author_id uuid not null references auth.users(id) on delete cascade, title text not null check(char_length(title) between 1 and 140), body text not null check(char_length(body) between 1 and 5000), status text not null default 'pending' check(status in ('pending','published','closed')), created_at timestamptz not null default now());
create table if not exists public.advice_replies (id uuid primary key default gen_random_uuid(), question_id uuid not null references public.advice_questions(id) on delete cascade, author_id uuid not null references auth.users(id) on delete cascade, body text not null check(char_length(body) between 1 and 3000), created_at timestamptz not null default now());
create table if not exists public.owner_contact_requests (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, message text not null check(char_length(message) between 1 and 2000), preferred_method text not null check(preferred_method in ('message','voice_call','meeting')), status text not null default 'pending' check(status in ('pending','accepted','declined','completed')), created_at timestamptz not null default now());
create table if not exists public.dating_profiles (user_id uuid primary key references auth.users(id) on delete cascade, display_name text not null check(char_length(display_name) between 1 and 80), bio text not null default '' check(char_length(bio)<=1000), region text, visible boolean not null default false, created_at timestamptz not null default now());
create table if not exists public.private_messages (id uuid primary key default gen_random_uuid(), sender_id uuid not null references auth.users(id) on delete cascade, recipient_id uuid not null references auth.users(id) on delete cascade, body text not null check(char_length(body) between 1 and 4000), created_at timestamptz not null default now(), check(sender_id<>recipient_id));
create table if not exists public.user_reports (id uuid primary key default gen_random_uuid(), reporter_id uuid not null references auth.users(id) on delete cascade, reported_user_id uuid references auth.users(id) on delete cascade, content_type text not null check(content_type in ('story','question','reply','message','profile')), content_id uuid, reason text not null check(char_length(reason) between 5 and 1000), created_at timestamptz not null default now());
alter table public.profiles enable row level security;
alter table public.stories enable row level security;
alter table public.advice_questions enable row level security;
alter table public.advice_replies enable row level security;
alter table public.owner_contact_requests enable row level security;
alter table public.dating_profiles enable row level security;
alter table public.private_messages enable row level security;
alter table public.user_reports enable row level security;
create policy "published stories public" on public.stories for select to anon,authenticated using(status='published');
create policy "authors see own stories" on public.stories for select to authenticated using(author_id=(select auth.uid()));
create policy "signed users submit stories" on public.stories for insert to authenticated with check(author_id=(select auth.uid()));
create policy "own profile read" on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy "own profile insert" on public.profiles for insert to authenticated with check(id=(select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy "published questions public" on public.advice_questions for select to anon,authenticated using(status='published');
create policy "authors see own questions" on public.advice_questions for select to authenticated using(author_id=(select auth.uid()));
create policy "users submit questions" on public.advice_questions for insert to authenticated with check(author_id=(select auth.uid()));
create policy "replies visible for published questions" on public.advice_replies for select to anon,authenticated using(exists(select 1 from public.advice_questions q where q.id=question_id and q.status='published'));
create policy "signed users reply" on public.advice_replies for insert to authenticated with check(author_id=(select auth.uid()) and exists(select 1 from public.advice_questions q where q.id=question_id and q.status='published'));
create policy "users read own contact requests" on public.owner_contact_requests for select to authenticated using(user_id=(select auth.uid()));
create policy "users create own contact requests" on public.owner_contact_requests for insert to authenticated with check(user_id=(select auth.uid()));
create policy "visible dating profiles" on public.dating_profiles for select to authenticated using(visible=true and user_id<>(select auth.uid()));
create policy "own dating profile read" on public.dating_profiles for select to authenticated using(user_id=(select auth.uid()));
create policy "own dating profile insert" on public.dating_profiles for insert to authenticated with check(user_id=(select auth.uid()));
create policy "own dating profile update" on public.dating_profiles for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy "participants read messages" on public.private_messages for select to authenticated using((select auth.uid()) in(sender_id,recipient_id));
create policy "sender inserts message" on public.private_messages for insert to authenticated with check(sender_id=(select auth.uid()));
create policy "users create reports" on public.user_reports for insert to authenticated with check(reporter_id=(select auth.uid()));
create policy "reporters read own reports" on public.user_reports for select to authenticated using(reporter_id=(select auth.uid()));
-- IMPORTANT: implement trusted server-side moderation/admin access and enforce dating age >=18 server-side before launch.

-- Explicit least-privilege Data API grants (required for new projects).
grant select on public.stories to anon;
grant select, insert on public.stories to authenticated;
grant select on public.advice_questions to anon;
grant select, insert on public.advice_questions to authenticated;
grant select on public.advice_replies to anon;
grant select, insert on public.advice_replies to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.owner_contact_requests to authenticated;
grant select, insert, update on public.dating_profiles to authenticated;
grant select, insert on public.private_messages to authenticated;
grant select, insert on public.user_reports to authenticated;

-- Dating profile access requires a birth date showing the user is at least 18.
drop policy if exists "users create own dating profile" on public.dating_profiles;
drop policy if exists "users update own dating profile" on public.dating_profiles;
create policy "adults create own dating profile" on public.dating_profiles
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.birth_date <= (current_date - interval '18 years')::date
  )
);
create policy "adults update own dating profile" on public.dating_profiles
for update to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.birth_date <= (current_date - interval '18 years')::date
  )
);

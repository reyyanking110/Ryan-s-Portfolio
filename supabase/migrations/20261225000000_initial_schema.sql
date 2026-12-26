-- Reyyan Graphix Portfolio — initial schema
-- Enums, tables, triggers, RLS policies, realtime, seed data.
--
-- Promote yourself to admin after signing up:
--   update public.profiles set role = 'admin' where email = 'you@example.com';

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('client', 'admin');
create type public.inquiry_status as enum (
  'new', 'in_discussion', 'quoted', 'in_progress', 'completed', 'cancelled'
);

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  role public.user_role not null default 'client',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text,
  description text,
  image_url text,
  image_alt text,
  link_url text,
  repo_url text,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text,
  email text,
  phone text,
  service text,
  budget text,
  message text not null,
  status public.inquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Guests must identify themselves; signed-in users are linked by user_id.
  constraint inquiries_guest_contact_check check (
    user_id is not null or (name is not null and email is not null)
  )
);

create table public.inquiry_status_history (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  changed_by uuid references public.profiles (id) on delete set null,
  from_status public.inquiry_status,
  to_status public.inquiry_status not null,
  note text,
  created_at timestamptz not null default now()
);

create table public.inquiry_notes (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);

create index inquiries_user_idx on public.inquiries (user_id);
create index inquiries_status_idx on public.inquiries (status);
create index inquiries_created_idx on public.inquiries (created_at desc);
create index status_history_inquiry_idx
  on public.inquiry_status_history (inquiry_id, created_at);
create index inquiry_notes_inquiry_idx on public.inquiry_notes (inquiry_id, created_at);
create index projects_order_idx on public.projects (sort_order) where published;

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name',
      split_part(coalesce(new.email, ''), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Clients can never escalate their own role.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only admins can change roles'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

-- Only admins move inquiries through the pipeline.
create or replace function public.guard_inquiry_status()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status and not public.is_admin() then
    raise exception 'Only admins can change inquiry status'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

-- Every status change is written to the audit history.
create or replace function public.log_status_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    insert into public.inquiry_status_history (inquiry_id, changed_by, from_status, to_status)
    values (old.id, auth.uid(), old.status, new.status);
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger guard_profile_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create trigger services_set_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

create trigger inquiries_set_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

create trigger guard_inquiry_status
  before update on public.inquiries
  for each row execute function public.guard_inquiry_status();

create trigger log_status_history
  after update on public.inquiries
  for each row execute function public.log_status_history();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.inquiries enable row level security;
alter table public.inquiry_status_history enable row level security;
alter table public.inquiry_notes enable row level security;

-- Privileges (RLS still restricts which rows each role can touch)
grant select, insert, update, delete
  on public.profiles, public.projects, public.services,
     public.inquiries, public.inquiry_status_history, public.inquiry_notes
  to authenticated;
grant select, insert on public.projects, public.services to anon;
grant select, insert on public.inquiries to anon;
grant all privileges on all tables in schema public to service_role;

-- profiles: own row (+ admins see/manage all); role changes blocked by trigger
create policy "profiles_select_own_or_admin"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

create policy "profiles_update_own_or_admin"
  on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "profiles_delete_admin"
  on public.profiles for delete to authenticated
  using (public.is_admin());

-- projects: public reads published rows; admins write
create policy "projects_select_published_or_admin"
  on public.projects for select to anon, authenticated
  using (published = true or public.is_admin());

create policy "projects_insert_admin"
  on public.projects for insert to authenticated
  with check (public.is_admin());

create policy "projects_update_admin"
  on public.projects for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "projects_delete_admin"
  on public.projects for delete to authenticated
  using (public.is_admin());

-- services: public reads active rows; admins write
create policy "services_select_active_or_admin"
  on public.services for select to anon, authenticated
  using (active = true or public.is_admin());

create policy "services_insert_admin"
  on public.services for insert to authenticated
  with check (public.is_admin());

create policy "services_update_admin"
  on public.services for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "services_delete_admin"
  on public.services for delete to authenticated
  using (public.is_admin());

-- inquiries: guests + owners can create (status locked to 'new');
-- owners read their own; admins manage everything
create policy "inquiries_insert_guest_or_own"
  on public.inquiries for insert to anon, authenticated
  with check (
    status = 'new'
    and (
      (auth.uid() is not null and user_id = auth.uid())
      or (user_id is null and name is not null and email is not null)
    )
  );

create policy "inquiries_select_own_or_admin"
  on public.inquiries for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "inquiries_update_admin"
  on public.inquiries for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "inquiries_delete_admin"
  on public.inquiries for delete to authenticated
  using (public.is_admin());

-- status history: admins and the inquiry owner can read; admins insert
-- (the log_status_history trigger inserts as definer regardless)
create policy "status_history_select_admin_or_owner"
  on public.inquiry_status_history for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.inquiries i
      where i.id = inquiry_id and i.user_id = auth.uid()
    )
  );

create policy "status_history_insert_admin"
  on public.inquiry_status_history for insert to authenticated
  with check (public.is_admin());

-- notes: admin-only workspace
create policy "inquiry_notes_admin_all"
  on public.inquiry_notes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Realtime (admin inbox + client dashboard live updates)
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.inquiries;
alter publication supabase_realtime add table public.inquiry_status_history;

-- ---------------------------------------------------------------------------
-- Seed: current portfolio projects & services
-- ---------------------------------------------------------------------------
insert into public.projects
  (slug, title, category, description, image_url, image_alt, link_url, repo_url, sort_order, published)
values
  (
    'flappy-club', 'Flappy Club', 'BROWSER GAME',
    'A browser-based Flappy Bird game with keyboard and touch controls, local high scores and a playful retro-inspired interface.',
    '/previews/flappy.webp', 'Flappy Club game screen with a yellow bird and local high scores',
    'https://ryangame.vercel.app', 'https://github.com/reyyanking110/Ryan-s-Game', 0, true
  ),
  (
    'flow-prompt-assistant', 'Flow Prompt Assistant', 'CREATOR TOOL',
    'A tool for turning spoken or written video ideas into ready-to-use prompts for Google Flow, with Urdu, Hindi and Hinglish input.',
    '/previews/flow.webp', 'Flow Prompt Assistant''s Urdu and Roman Urdu video idea input',
    'https://pmp4flow.vercel.app', 'https://github.com/reyyanking110/Video-prompt-gent', 1, true
  ),
  (
    'blinklens', 'BlinkLens', 'COMPUTER VISION',
    'A real-time browser tool that tracks eye blinks, head pose and facial expressions using a device''s camera and MediaPipe.',
    '/previews/blink.webp', 'BlinkLens interface showing inactive camera, blink count and expression metrics',
    'https://blink-catcher.vercel.app', 'https://github.com/reyyanking110/blink-eye-catcher', 2, true
  ),
  (
    'reyyan-graphix-designz', 'Reyyan Graphix Designz', 'PERSONAL PORTFOLIO',
    'My own portfolio, bringing development projects, services and contact information together in one place.',
    '/previews/portfolio.webp', 'The redesigned Reyyan Graphix portfolio homepage with its clean layout',
    'https://ryangraphix.vercel.app', 'https://github.com/reyyanking110/Ryan-s-Portfolio', 3, true
  );

insert into public.services (name, description, sort_order, active) values
  ('Web development', 'Responsive websites, landing pages and interactive web apps.', 0, true),
  ('Graphic & UI design', 'Logos, branding, business cards, thumbnails, social media graphics and clean digital interfaces.', 1, true),
  ('AI & automation', 'Practical tools and integrations that simplify content and repetitive digital tasks.', 2, true);

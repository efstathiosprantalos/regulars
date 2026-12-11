-- Up For core schema (spec section 8).
create extension if not exists postgis with schema extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- enums ----------
create type public.travel_mode as enum ('walk', 'ride', 'city');
create type public.slot_id as enum ('weekday_morning', 'weekday_lunch', 'weekday_evening', 'weekend_morning', 'weekend_afternoon', 'weekend_evening');
create type public.ask_status as enum ('submitted', 'understood', 'matching', 'proposed', 'filled', 'expired', 'cancelled');
create type public.plan_status as enum ('forming', 'confirmed', 'live', 'completed', 'cancelled');
create type public.invite_status as enum ('pending', 'accepted', 'declined', 'expired');
create type public.invite_source as enum ('requester', 'open_ask', 'opt_in');
create type public.member_status as enum ('going', 'here', 'late', 'no_show', 'left');
create type public.plan_rating as enum ('loved', 'fine', 'not_for_me');
create type public.spot_rating as enum ('great', 'okay', 'change');
create type public.report_subject as enum ('person', 'place', 'other');
create type public.report_reason as enum ('unsafe', 'harassment', 'not_as_described', 'no_show', 'other');
create type public.report_status as enum ('open', 'reviewing', 'closed');
create type public.job_status as enum ('queued', 'running', 'done', 'failed');

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  first_name text not null default '' check (char_length(first_name) <= 40),
  line text not null default '' check (char_length(line) <= 80),
  photo_path text,
  home_label text,
  home_point extensions.geography(point, 4326),
  travel_mode public.travel_mode not null default 'walk',
  timezone text not null default 'America/Mexico_City',
  last_minute_ok boolean not null default false,
  adult_attested_at timestamptz,
  guidelines_accepted_at timestamptz,
  phone_e164 text check (phone_e164 is null or phone_e164 ~ '^\+[1-9][0-9]{6,14}$'),
  custom_interest text check (custom_interest is null or char_length(custom_interest) <= 60),
  onboarding_step smallint not null default 1 check (onboarding_step between 1 and 4), -- 4 = done
  is_admin boolean not null default false,
  is_demo boolean not null default false
);
create index profiles_home_point_idx on public.profiles using gist (home_point);

create table public.activity_tags (
  slug text primary key,
  created_at timestamptz not null default now(),
  label text not null,
  category text not null,
  min_group smallint not null check (min_group >= 2),
  max_group smallint not null,
  default_minutes smallint not null,
  venue_types text[] not null,
  check (max_group >= min_group)
);

create table public.profile_interests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  tag_slug text not null references public.activity_tags (slug),
  unique (profile_id, tag_slug)
);
create index profile_interests_tag_idx on public.profile_interests (tag_slug);

create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  slot public.slot_id not null,
  unique (profile_id, slot)
);

create table public.notification_prefs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  new_matches boolean not null default true,
  last_minute boolean not null default true,
  reminders boolean not null default true
);

-- ---------- asks ----------
create table public.asks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  raw_text text not null check (char_length(raw_text) between 1 and 280),
  spec jsonb,
  tag_slug text references public.activity_tags (slug),
  window_start timestamptz,
  window_end timestamptz,
  center extensions.geography(point, 4326),
  radius_m integer,
  status public.ask_status not null default 'submitted',
  expires_at timestamptz
);
create index asks_requester_idx on public.asks (requester_id, created_at desc);
create index asks_open_idx on public.asks (tag_slug, window_start, window_end) where status in ('understood', 'matching', 'proposed');
create index asks_center_idx on public.asks using gist (center);

create table public.ask_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ask_id uuid not null references public.asks (id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}'
);
create index ask_events_ask_idx on public.ask_events (ask_id, created_at);

-- ---------- venues & plans ----------
create table public.venues (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  google_place_id text not null unique,
  name text not null,
  address text not null default '',
  point extensions.geography(point, 4326) not null,
  types text[] not null,
  opening_hours jsonb,
  rating numeric,
  last_verified_at timestamptz not null default now()
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ask_id uuid references public.asks (id) on delete set null,
  tag_slug text not null references public.activity_tags (slug),
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  venue_id uuid not null references public.venues (id),
  why_here text not null default '',
  good_to_know jsonb not null default '[]',
  meet_note text,
  alternates jsonb not null default '[]',
  min_members smallint not null,
  max_members smallint not null,
  status public.plan_status not null default 'forming',
  check (ends_at > starts_at)
);
create index plans_status_time_idx on public.plans (status, starts_at);

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  source public.invite_source not null,
  rank smallint not null default 0,
  status public.invite_status not null default 'pending',
  expires_at timestamptz not null,
  responded_at timestamptz,
  unique (plan_id, profile_id)
);
create index invites_profile_idx on public.invites (profile_id, created_at desc);
create index invites_pending_idx on public.invites (expires_at) where status = 'pending';

create table public.plan_members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  status public.member_status not null default 'going',
  late_minutes smallint check (late_minutes in (5, 15)),
  checked_in_at timestamptz,
  unique (plan_id, profile_id)
);
create index plan_members_profile_idx on public.plan_members (profile_id);

-- ---------- after the plan ----------
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  plan_rating public.plan_rating not null,
  spot_rating public.spot_rating not null,
  more_like_this boolean not null default true,
  notes text check (notes is null or char_length(notes) <= 1000),
  unique (plan_id, profile_id)
);

create table public.shoutouts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  from_id uuid not null references public.profiles (id) on delete cascade,
  to_id uuid not null references public.profiles (id) on delete cascade,
  unique (plan_id, from_id, to_id),
  check (from_id <> to_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid references public.plans (id) on delete set null,
  subject_profile_id uuid references public.profiles (id) on delete set null,
  subject_kind public.report_subject not null,
  reason public.report_reason not null,
  details text not null default '' check (char_length(details) <= 2000),
  also_block boolean not null default false,
  priority smallint not null default 2 check (priority between 1 and 3), -- 1 = severe
  status public.report_status not null default 'open'
);
create index reports_open_idx on public.reports (status, priority, created_at) where status <> 'closed';
create index reports_subject_idx on public.reports (subject_profile_id) where status <> 'closed';

create table public.blocks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  unique (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index blocks_blocked_idx on public.blocks (blocked_id);

create table public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) <= 60),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

create table public.share_links (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  token text not null unique default encode(extensions.gen_random_bytes(18), 'base64url'),
  expires_at timestamptz not null,
  unique (plan_id, profile_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}',
  read_at timestamptz,
  emailed_at timestamptz
);
create index notifications_profile_idx on public.notifications (profile_id, created_at desc);

-- ---------- infrastructure ----------
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null,
  payload jsonb not null default '{}',
  dedupe_key text unique,
  run_at timestamptz not null default now(),
  attempts smallint not null default 0,
  status public.job_status not null default 'queued',
  locked_at timestamptz,
  last_error text
);
create index jobs_due_idx on public.jobs (run_at) where status = 'queued';

create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  agent text not null,
  ref_type text,
  ref_id uuid,
  model text not null,
  input jsonb,
  tool_calls jsonb not null default '[]',
  output jsonb,
  input_tokens integer,
  output_tokens integer,
  ms integer,
  error text
);
create index agent_runs_ref_idx on public.agent_runs (ref_type, ref_id);

create table public.rate_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null
);
create index rate_events_idx on public.rate_events (profile_id, kind, created_at desc);

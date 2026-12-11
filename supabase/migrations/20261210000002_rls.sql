-- Row Level Security (spec 8, "Row Level Security"). Everything is denied unless a policy allows it.
-- jobs, agent_runs, rate_events have no policies: secret key only.

alter table public.profiles enable row level security;
alter table public.activity_tags enable row level security;
alter table public.profile_interests enable row level security;
alter table public.availability_slots enable row level security;
alter table public.notification_prefs enable row level security;
alter table public.asks enable row level security;
alter table public.ask_events enable row level security;
alter table public.venues enable row level security;
alter table public.plans enable row level security;
alter table public.invites enable row level security;
alter table public.plan_members enable row level security;
alter table public.feedback enable row level security;
alter table public.shoutouts enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;
alter table public.trusted_contacts enable row level security;
alter table public.share_links enable row level security;
alter table public.notifications enable row level security;
alter table public.jobs enable row level security;
alter table public.agent_runs enable row level security;
alter table public.rate_events enable row level security;

-- ---------- helpers (security definer so policies don't recurse) ----------
create or replace function public.is_plan_member(p_plan uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from plan_members where plan_id = p_plan and profile_id = auth.uid());
$$;

create or replace function public.is_plan_invitee(p_plan uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from invites where plan_id = p_plan and profile_id = auth.uid());
$$;

create or replace function public.can_see_plan(p_plan uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_plan_member(p_plan) or public.is_plan_invitee(p_plan);
$$;

revoke all on function public.is_plan_member(uuid), public.is_plan_invitee(uuid), public.can_see_plan(uuid) from public, anon;
grant execute on function public.is_plan_member(uuid), public.is_plan_invitee(uuid), public.can_see_plan(uuid) to authenticated;

-- ---------- owner-only tables ----------
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Explicit table grants (newer projects no longer grant Data API access by default). RLS still decides which rows.
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on public.jobs, public.agent_runs, public.rate_events from authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- Columns a user may not change on their own row (admin flag, demo flag, onboarding attestation timestamps are set via actions).
revoke update on public.profiles from authenticated;
grant update (first_name, line, photo_path, home_label, travel_mode, timezone, last_minute_ok, phone_e164, custom_interest) on public.profiles to authenticated;

create policy "tags readable" on public.activity_tags for select to anon, authenticated using (true);
grant select on public.activity_tags to anon;

create policy "own interests" on public.profile_interests for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "own slots" on public.availability_slots for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "own prefs read" on public.notification_prefs for select to authenticated using (profile_id = auth.uid());
create policy "own prefs update" on public.notification_prefs for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "own asks read" on public.asks for select to authenticated using (requester_id = auth.uid());
create policy "own ask events read" on public.ask_events for select to authenticated
  using (exists (select 1 from public.asks a where a.id = ask_id and a.requester_id = auth.uid()));

create policy "plans for members and invitees" on public.plans for select to authenticated using (public.can_see_plan(id));
create policy "venues for members and invitees" on public.venues for select to authenticated
  using (exists (select 1 from public.plans p where p.venue_id = venues.id and public.can_see_plan(p.id)));

create policy "own invites read" on public.invites for select to authenticated using (profile_id = auth.uid());
create policy "members read plan members" on public.plan_members for select to authenticated using (public.is_plan_member(plan_id));

create policy "own feedback insert" on public.feedback for insert to authenticated with check (profile_id = auth.uid());
create policy "own feedback read" on public.feedback for select to authenticated using (profile_id = auth.uid());
create policy "own shoutouts insert" on public.shoutouts for insert to authenticated with check (from_id = auth.uid());
create policy "own shoutouts read" on public.shoutouts for select to authenticated using (from_id = auth.uid());
create policy "own reports read" on public.reports for select to authenticated using (reporter_id = auth.uid());

create policy "own blocks" on public.blocks for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy "own trusted contact" on public.trusted_contacts for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "own share links read" on public.share_links for select to authenticated using (profile_id = auth.uid());
create policy "own notifications read" on public.notifications for select to authenticated using (profile_id = auth.uid());
create policy "own notifications mark read" on public.notifications for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------- plan_peers: public fields of people you share a plan or pending invite with ----------
-- Runs as the view owner (bypasses profiles RLS) but filters to peers of auth.uid(). Never exposes phone or home_point.
create or replace view public.plan_peers with (security_barrier = true) as
  select p.id, p.first_name, p.line, p.photo_path, p.home_label,
    coalesce((select array_agg(pi.tag_slug order by pi.tag_slug) from public.profile_interests pi where pi.profile_id = p.id), '{}') as interests
  from public.profiles p
  where p.id = auth.uid()
    or exists (
      select 1
      from (
        select plan_id, profile_id from public.plan_members where status <> 'left'
        union
        select plan_id, profile_id from public.invites where status in ('pending', 'accepted')
      ) mine
      join (
        select plan_id, profile_id from public.plan_members where status <> 'left'
        union
        select plan_id, profile_id from public.invites where status in ('pending', 'accepted')
      ) theirs on theirs.plan_id = mine.plan_id
      where mine.profile_id = auth.uid() and theirs.profile_id = p.id
    );
revoke all on public.plan_peers from anon;
grant select on public.plan_peers to authenticated;

-- ---------- new users ----------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name, is_demo)
  values (
    new.id,
    coalesce(split_part(new.raw_user_meta_data ->> 'full_name', ' ', 1), ''),
    coalesce(new.email, '') like '%@demo.upfor.invalid'
  )
  on conflict (id) do nothing;
  insert into public.notification_prefs (profile_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- realtime ----------
alter publication supabase_realtime add table public.ask_events, public.plan_members;
alter table public.plan_members replica identity full;

-- ---------- avatars storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "avatar upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar update own folder" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

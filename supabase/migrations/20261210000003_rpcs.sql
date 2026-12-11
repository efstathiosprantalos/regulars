-- User-facing RPCs (spec 8, "RPCs"). Each is security definer and checks auth.uid().
-- Errors are raised with short codes the app maps to friendly copy.

create or replace function public.enqueue_job(p_type text, p_payload jsonb, p_run_at timestamptz default now(), p_dedupe text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  insert into jobs (type, payload, run_at, dedupe_key)
  values (p_type, coalesce(p_payload, '{}'), coalesce(p_run_at, now()), p_dedupe)
  on conflict (dedupe_key) do nothing
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.enqueue_job(text, jsonb, timestamptz, text) from public, anon, authenticated;

create or replace function public.has_overlapping_plan(p_profile uuid, p_starts timestamptz, p_ends timestamptz, p_except uuid default null)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from plan_members m join plans p on p.id = m.plan_id
    where m.profile_id = p_profile and m.status in ('going', 'here', 'late')
      and p.status in ('forming', 'confirmed', 'live')
      and p.id is distinct from p_except
      and tstzrange(p.starts_at, p.ends_at) && tstzrange(p_starts, p_ends)
  );
$$;
revoke all on function public.has_overlapping_plan(uuid, timestamptz, timestamptz, uuid) from public, anon, authenticated;

-- ---------- invites ----------
create or replace function public.accept_invite(p_invite uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_inv invites%rowtype;
  v_plan plans%rowtype;
  v_count int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into v_inv from invites where id = p_invite and profile_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if v_inv.status = 'accepted' then return jsonb_build_object('plan_id', v_inv.plan_id, 'already', true); end if;
  if v_inv.status <> 'pending' or v_inv.expires_at < now() then raise exception 'invite_closed'; end if;

  select * into v_plan from plans where id = v_inv.plan_id for update;
  if v_plan.status not in ('forming', 'confirmed') or v_plan.starts_at <= now() then raise exception 'plan_closed'; end if;
  if public.has_overlapping_plan(auth.uid(), v_plan.starts_at, v_plan.ends_at, v_plan.id) then raise exception 'overlap'; end if;

  select count(*) into v_count from plan_members where plan_id = v_plan.id and status in ('going', 'here', 'late');
  if v_count >= v_plan.max_members then raise exception 'plan_full'; end if;

  update invites set status = 'accepted', responded_at = now() where id = v_inv.id;
  insert into plan_members (plan_id, profile_id) values (v_plan.id, auth.uid())
    on conflict (plan_id, profile_id) do update set status = 'going', late_minutes = null;
  v_count := v_count + 1;

  perform public.enqueue_job('invite_accepted', jsonb_build_object('invite_id', v_inv.id, 'plan_id', v_plan.id));
  if v_plan.status = 'forming' and v_count >= v_plan.min_members then
    update plans set status = 'confirmed' where id = v_plan.id;
    perform public.enqueue_job('plan_confirmed', jsonb_build_object('plan_id', v_plan.id), now(), 'plan_confirmed:' || v_plan.id);
  end if;
  return jsonb_build_object('plan_id', v_plan.id, 'confirmed', v_plan.status = 'confirmed' or v_count >= v_plan.min_members);
end;
$$;

create or replace function public.decline_invite(p_invite uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_inv invites%rowtype;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into v_inv from invites where id = p_invite and profile_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if v_inv.status <> 'pending' then return jsonb_build_object('plan_id', v_inv.plan_id, 'already', true); end if;
  update invites set status = 'declined', responded_at = now() where id = v_inv.id;
  perform public.enqueue_job('invite_declined', jsonb_build_object('invite_id', v_inv.id, 'plan_id', v_inv.plan_id));
  return jsonb_build_object('plan_id', v_inv.plan_id);
end;
$$;

-- Re-plan around another time. For the person who asked, the same ask is re-matched.
-- For anyone else, we pass on this invite and open a new ask for them at that time.
create or replace function public.choose_alternate_time(p_invite uuid, p_starts_at timestamptz)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_inv invites%rowtype;
  v_plan plans%rowtype;
  v_ask asks%rowtype;
  v_minutes int;
  v_new uuid;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into v_inv from invites where id = p_invite and profile_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if v_inv.status <> 'pending' then raise exception 'invite_closed'; end if;
  select * into v_plan from plans where id = v_inv.plan_id;
  if not exists (select 1 from jsonb_array_elements(v_plan.alternates) a where (a ->> 'starts_at')::timestamptz = p_starts_at) then
    raise exception 'bad_time';
  end if;
  if p_starts_at <= now() then raise exception 'bad_time'; end if;
  v_minutes := extract(epoch from (v_plan.ends_at - v_plan.starts_at)) / 60;
  select * into v_ask from asks where id = v_plan.ask_id;

  update invites set status = 'declined', responded_at = now() where id = v_inv.id;

  if v_inv.source = 'requester' and v_ask.id is not null then
    -- Nobody else has said yes yet: drop this version of the plan and re-match the same ask.
    if not exists (select 1 from plan_members where plan_id = v_plan.id and profile_id <> auth.uid() and status <> 'left') then
      update plans set status = 'cancelled' where id = v_plan.id and status = 'forming';
      update invites set status = 'expired' where plan_id = v_plan.id and status = 'pending';
    end if;
    update asks set window_start = p_starts_at, window_end = p_starts_at + make_interval(mins => v_minutes),
      status = 'matching', expires_at = p_starts_at where id = v_ask.id;
    insert into ask_events (ask_id, kind, payload) values (v_ask.id, 'replan', jsonb_build_object('starts_at', p_starts_at));
    perform public.enqueue_job('match_ask', jsonb_build_object('ask_id', v_ask.id, 'fixed_start', p_starts_at));
    return jsonb_build_object('ask_id', v_ask.id);
  end if;

  insert into asks (requester_id, raw_text, spec, tag_slug, window_start, window_end, center, radius_m, status, expires_at)
  select auth.uid(), coalesce(v_ask.raw_text, v_plan.title), v_ask.spec, v_plan.tag_slug, p_starts_at,
    p_starts_at + make_interval(mins => v_minutes),
    coalesce((select home_point from profiles where id = auth.uid()), v_ask.center), coalesce(v_ask.radius_m, 5000), 'matching', p_starts_at
  returning id into v_new;
  perform public.enqueue_job('invite_declined', jsonb_build_object('invite_id', v_inv.id, 'plan_id', v_plan.id));
  perform public.enqueue_job('match_ask', jsonb_build_object('ask_id', v_new, 'fixed_start', p_starts_at));
  return jsonb_build_object('ask_id', v_new);
end;
$$;

-- ---------- day of ----------
create or replace function public.assert_checkin_window(p_plan uuid)
returns plans language plpgsql stable security definer set search_path = public as $$
declare v_plan plans%rowtype;
begin
  select * into v_plan from plans where id = p_plan;
  if not found or not public.is_plan_member(p_plan) then raise exception 'not_found'; end if;
  if v_plan.status in ('cancelled') then raise exception 'plan_closed'; end if;
  if now() < v_plan.starts_at - interval '15 minutes' then raise exception 'too_early'; end if;
  if now() > v_plan.ends_at + interval '30 minutes' then raise exception 'plan_closed'; end if;
  return v_plan;
end;
$$;
revoke all on function public.assert_checkin_window(uuid) from public, anon, authenticated;

create or replace function public.check_in(p_plan uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  perform public.assert_checkin_window(p_plan);
  update plan_members set status = 'here', late_minutes = null, checked_in_at = now()
    where plan_id = p_plan and profile_id = auth.uid() and status in ('going', 'late', 'here');
  if not found then raise exception 'not_going'; end if;
end;
$$;

create or replace function public.set_late(p_plan uuid, p_minutes int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if p_minutes not in (5, 15) then raise exception 'bad_minutes'; end if;
  perform public.assert_checkin_window(p_plan);
  update plan_members set status = 'late', late_minutes = p_minutes, checked_in_at = null
    where plan_id = p_plan and profile_id = auth.uid() and status in ('going', 'late', 'here');
  if not found then raise exception 'not_going'; end if;
end;
$$;

create or replace function public.leave_plan(p_plan uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_plan plans%rowtype;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into v_plan from plans where id = p_plan;
  if not found or not public.is_plan_member(p_plan) then raise exception 'not_found'; end if;
  if v_plan.status in ('completed', 'cancelled') then raise exception 'plan_closed'; end if;
  update plan_members set status = 'left', late_minutes = null where plan_id = p_plan and profile_id = auth.uid() and status <> 'left';
  if found then
    perform public.enqueue_job('member_left', jsonb_build_object('plan_id', p_plan, 'profile_id', auth.uid()));
  end if;
end;
$$;

-- ---------- after ----------
create or replace function public.submit_feedback(
  p_plan uuid, p_plan_rating plan_rating, p_spot_rating spot_rating, p_more boolean, p_notes text, p_shoutouts uuid[]
) returns void language plpgsql security definer set search_path = public as $$
declare v_plan plans%rowtype;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into v_plan from plans where id = p_plan;
  if not found or not public.is_plan_member(p_plan) then raise exception 'not_found'; end if;
  if now() < v_plan.starts_at then raise exception 'too_early'; end if;

  insert into feedback (plan_id, profile_id, plan_rating, spot_rating, more_like_this, notes)
  values (p_plan, auth.uid(), p_plan_rating, p_spot_rating, coalesce(p_more, true), nullif(trim(p_notes), ''))
  on conflict (plan_id, profile_id) do nothing;
  if not found then raise exception 'already_sent'; end if;

  insert into shoutouts (plan_id, from_id, to_id)
  select p_plan, auth.uid(), m.profile_id from plan_members m
  where m.plan_id = p_plan and m.profile_id = any (coalesce(p_shoutouts, '{}')) and m.profile_id <> auth.uid()
  on conflict do nothing;

  if coalesce(p_more, true) then
    insert into profile_interests (profile_id, tag_slug) values (auth.uid(), v_plan.tag_slug) on conflict do nothing;
  end if;

  if nullif(trim(p_notes), '') is not null then
    perform public.enqueue_job('moderate_text', jsonb_build_object('kind', 'feedback', 'plan_id', p_plan, 'profile_id', auth.uid()));
  end if;
  perform public.enqueue_job('shoutouts_sent', jsonb_build_object('plan_id', p_plan, 'from_id', auth.uid()));
end;
$$;

create or replace function public.create_report(
  p_plan uuid, p_subject_kind report_subject, p_subject uuid, p_reason report_reason, p_details text, p_block boolean
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_priority smallint;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if (select count(*) from reports where reporter_id = auth.uid() and created_at > now() - interval '1 day') >= 10 then
    raise exception 'rate_limited';
  end if;
  if p_subject is not null then
    if p_subject = auth.uid() then raise exception 'bad_subject'; end if;
    -- You can only report people you've shared a plan or invite with.
    if not exists (select 1 from plan_peers where id = p_subject) then raise exception 'bad_subject'; end if;
  end if;
  if p_plan is not null and not public.can_see_plan(p_plan) then raise exception 'not_found'; end if;

  v_priority := case when p_reason in ('unsafe', 'harassment') then 1 else 2 end;
  insert into reports (reporter_id, plan_id, subject_profile_id, subject_kind, reason, details, also_block, priority)
  values (auth.uid(), p_plan, p_subject, p_subject_kind, p_reason, left(coalesce(p_details, ''), 2000), coalesce(p_block, false) and p_subject is not null, v_priority)
  returning id into v_id;

  if coalesce(p_block, false) and p_subject is not null then
    insert into blocks (blocker_id, blocked_id) values (auth.uid(), p_subject) on conflict do nothing;
  end if;
  perform public.enqueue_job('report_created', jsonb_build_object('report_id', v_id));
  return v_id;
end;
$$;

create or replace function public.cancel_ask(p_ask uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_ask asks%rowtype;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select * into v_ask from asks where id = p_ask and requester_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if v_ask.status in ('filled', 'expired', 'cancelled') then return; end if;
  update asks set status = 'cancelled' where id = p_ask;
  -- Drop plans that are still forming for this ask; confirmed plans go on without the ask.
  update invites set status = 'expired' where status = 'pending'
    and plan_id in (select id from plans where ask_id = p_ask and status = 'forming');
  update plans set status = 'cancelled' where ask_id = p_ask and status = 'forming';
  insert into ask_events (ask_id, kind, payload) values (p_ask, 'cancelled', '{}');
end;
$$;

revoke all on function public.accept_invite(uuid), public.decline_invite(uuid), public.choose_alternate_time(uuid, timestamptz),
  public.check_in(uuid), public.set_late(uuid, int), public.leave_plan(uuid),
  public.submit_feedback(uuid, plan_rating, spot_rating, boolean, text, uuid[]),
  public.create_report(uuid, report_subject, uuid, report_reason, text, boolean), public.cancel_ask(uuid)
  from public, anon;
grant execute on function public.accept_invite(uuid), public.decline_invite(uuid), public.choose_alternate_time(uuid, timestamptz),
  public.check_in(uuid), public.set_late(uuid, int), public.leave_plan(uuid),
  public.submit_feedback(uuid, plan_rating, spot_rating, boolean, text, uuid[]),
  public.create_report(uuid, report_subject, uuid, report_reason, text, boolean), public.cancel_ask(uuid)
  to authenticated;

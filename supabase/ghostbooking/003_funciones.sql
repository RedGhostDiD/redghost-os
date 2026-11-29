-- GhostBooking — transactional functions.
-- The public page never inserts into tables: it calls create_public_reservation,
-- which resolves the slug itself, re-validates every rule and lets the exclusion
-- constraints settle any race. The app calls set_reservation_status for every
-- state change so history, resources and notifications stay consistent.

-- ---------------------------------------------------------------- small helpers

-- Mexican numbers: 10 digits -> +52XXXXXXXXXX. Anything else must already be E.164.
create or replace function gb.normalize_phone(raw text) returns text
language sql immutable as $$
  select case
    when d ~ '^[0-9]{10}$' then '+52' || d
    when d ~ '^52[0-9]{10}$' then '+' || d
    when d ~ '^521[0-9]{10}$' then '+52' || substr(d, 4)   -- old mobile prefix
    when raw ~ '^\+[1-9][0-9]{7,14}$' then raw
    else null end
  from (select regexp_replace(coalesce(raw, ''), '[^0-9]', '', 'g') as d) x;
$$;

create or replace function gb.org_can_operate(o uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from organizations org
    join subscriptions s on s.org_id = org.id and s.status in ('trialing','active','past_due')
    where org.id = o and org.status = 'active' and org.deleted_at is null
      and (s.status <> 'past_due' or coalesce(s.grace_until, s.current_period_end + interval '7 days') > now())
  );
$$;

-- Is [starts, ends) inside one of the weekly windows (weekday, open, close)?
-- Windows are minutes from the local midnight of the opening day and may pass
-- 1440, so yesterday's overnight window is checked too.
create or replace function gb.fits_weekly(tz text, starts timestamptz, ends timestamptz, windows jsonb) returns boolean
language plpgsql immutable as $$
declare
  ls timestamp := starts at time zone tz;
  le timestamp := ends at time zone tz;
  d date := ls::date;
  w jsonb;
  wd int;
  opens timestamp;
  closes timestamp;
begin
  for w in select * from jsonb_array_elements(windows) loop
    wd := (w->>'weekday')::int;
    foreach d in array array[ls::date, ls::date - 1] loop
      if extract(dow from d)::int = wd then
        opens  := d + make_interval(mins => (w->>'open')::int);
        closes := d + make_interval(mins => (w->>'close')::int);
        if ls >= opens and le <= closes then return true; end if;
      end if;
    end loop;
  end loop;
  return false;
end $$;

create or replace function gb.next_folio(o uuid) returns text
language sql volatile security definer set search_path = public, pg_temp as $$
  select 'GB-' || to_char(now(), 'YYMM') || '-' ||
         lpad((count(*) + 1)::text, 4, '0')
  from reservations where org_id = o and created_at >= date_trunc('month', now());
$$;

-- ---------------------------------------------------------------- staff availability check

create or replace function gb.employee_can_take(
  o uuid, emp uuid, svc uuid, tz text, starts timestamptz, ends timestamptz, blocks timestamptz
) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select
    exists (select 1 from employees e where e.org_id = o and e.id = emp and e.status = 'active' and e.deleted_at is null)
    and exists (select 1 from employee_services es where es.org_id = o and es.employee_id = emp and es.service_id = svc)
    and gb.fits_weekly(tz, starts, ends, (
      select coalesce(jsonb_agg(jsonb_build_object('weekday', weekday, 'open', start_min, 'close', end_min)), '[]')
      from employee_schedules where org_id = o and employee_id = emp))
    and not exists (                                            -- recurring breaks
      select 1 from employee_breaks b
      where b.org_id = o and b.employee_id = emp
        and b.weekday = extract(dow from (starts at time zone tz))::int
        and tsrange((starts at time zone tz)::date + make_interval(mins => b.start_min),
                    (starts at time zone tz)::date + make_interval(mins => b.end_min))
            && tsrange(starts at time zone tz, ends at time zone tz))
    and not exists (                                            -- one-off blocks
      select 1 from blocked_times bt
      where bt.org_id = o and (bt.employee_id = emp or (bt.employee_id is null and bt.resource_id is null))
        and bt.during && tstzrange(starts, blocks, '[)'));
$$;

-- ---------------------------------------------------------------- public booking

create or replace function create_public_reservation(
  p_slug       text,
  p_service    uuid,
  p_employee   uuid,          -- null = "anyone"
  p_starts_at  timestamptz,
  p_party      smallint,
  p_name       text,
  p_phone      text,
  p_email      text default null,
  p_notes      text default null
) returns table (reservation_id uuid, folio text, status text)
language plpgsql volatile security definer set search_path = public, pg_temp as $$
#variable_conflict use_column
declare
  org      organizations%rowtype;
  cfg      organization_settings%rowtype;
  svc      services%rowtype;
  plan     subscription_plans%rowtype;
  br_id    uuid;
  tz       text;
  v_ends   timestamptz;
  v_blocks timestamptz;
  v_phone  text := gb.normalize_phone(p_phone);
  v_cust   uuid;
  v_res    uuid;
  v_folio  text;
  v_status text;
  v_period date;
  v_used   integer;
  cand     record;
  done     boolean := false;
begin
  -- 1. who: resolve the slug here; the browser never sends an org id
  select * into org from organizations where slug = p_slug and deleted_at is null;
  if not found then raise exception 'org_not_found' using errcode = 'P0002'; end if;
  if not gb.org_can_operate(org.id) then raise exception 'online_booking_paused' using errcode = 'P0001'; end if;
  select * into cfg from organization_settings where org_id = org.id;

  -- 2. what: the service must belong to THIS organization
  select * into svc from services where org_id = org.id and id = p_service and active and deleted_at is null;
  if not found then raise exception 'service_not_found' using errcode = 'P0002'; end if;
  if p_party not between svc.party_min and svc.party_max then raise exception 'party_size' using errcode = '22023'; end if;
  if v_phone is null then raise exception 'phone_invalid' using errcode = '22023'; end if;
  if length(trim(p_name)) < 2 or length(p_name) > 80 then raise exception 'name_invalid' using errcode = '22023'; end if;

  select id, coalesce(timezone, org.timezone) into br_id, tz from branches where org_id = org.id and active order by name limit 1;
  v_ends   := p_starts_at + make_interval(mins => svc.duration_min);
  v_blocks := v_ends + make_interval(mins => svc.buffer_min);

  -- 3. when: notice, horizon and business hours
  if p_starts_at < now() + make_interval(mins => cfg.min_notice_min) then raise exception 'too_soon' using errcode = '22023'; end if;
  if p_starts_at > now() + make_interval(days => cfg.max_advance_days) then raise exception 'too_far' using errcode = '22023'; end if;
  if extract(epoch from p_starts_at)::bigint % (cfg.slot_step_min * 60) <> 0 then raise exception 'off_grid' using errcode = '22023'; end if;
  if not gb.fits_weekly(tz, p_starts_at, v_ends, (
       select coalesce(jsonb_agg(jsonb_build_object('weekday', weekday, 'open', open_min, 'close', close_min)), '[]')
       from business_hours where org_id = org.id and branch_id = br_id)) then
    raise exception 'outside_hours' using errcode = '22023';
  end if;

  -- 4. plan limit, counted in the business's month and locked per org/month
  select p.* into plan from subscriptions s join subscription_plans p on p.id = s.plan_id
   where s.org_id = org.id and s.status in ('trialing','active','past_due');
  v_period := date_trunc('month', (now() at time zone tz))::date;
  insert into usage_records (org_id, period, reservations) values (org.id, v_period, 0)
    on conflict (org_id, period) do nothing;
  select reservations into v_used from usage_records where org_id = org.id and period = v_period for update;
  if plan.max_monthly_reservations is not null and v_used >= plan.max_monthly_reservations then
    raise exception 'plan_limit_reservations' using errcode = 'P0001';
  end if;

  -- 5. who is coming: reuse the customer by normalized phone
  insert into customers (org_id, name, phone_norm, email_norm)
    values (org.id, trim(p_name), v_phone, nullif(lower(trim(p_email)), ''))
    on conflict (org_id, phone_norm) where merged_into is null and deleted_at is null
    do update set email_norm = coalesce(customers.email_norm, excluded.email_norm)
    returning id into v_cust;

  -- 6. limit open requests per phone (spam guard)
  if (select count(*) from reservations where org_id = org.id and customer_id = v_cust
        and status = 'pending' and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'too_many_requests' using errcode = 'P0001';
  end if;

  v_status := case when cfg.manual_confirmation then 'pending' else 'confirmed' end;
  v_folio  := gb.next_folio(org.id);

  -- 7. insert; the exclusion constraints are the final word on conflicts
  if svc.mode = 'staff' then
    for cand in
      select e.id
      from employees e
      join employee_services es on es.org_id = e.org_id and es.employee_id = e.id and es.service_id = svc.id
      where e.org_id = org.id and e.status = 'active' and e.deleted_at is null
        and (p_employee is null or e.id = p_employee)
      order by (select coalesce(sum(extract(epoch from r.ends_at - r.starts_at)), 0)       -- least booked first
                from reservations r where r.org_id = org.id and r.employee_id = e.id
                  and r.status in ('pending','confirmed','checked_in','in_service')
                  and (r.starts_at at time zone tz)::date = (p_starts_at at time zone tz)::date),
               e.name
    loop
      continue when not gb.employee_can_take(org.id, cand.id, svc.id, tz, p_starts_at, v_ends, v_blocks);
      begin
        insert into reservations (org_id, branch_id, folio, customer_id, service_id, employee_id,
                                  starts_at, ends_at, blocks_until, party_size, price_mxn, status, source, notes,
                                  hold_expires_at)
        values (org.id, br_id, v_folio, v_cust, svc.id, cand.id,
                p_starts_at, v_ends, v_blocks, p_party, svc.price_mxn, v_status, 'web', left(p_notes, 500),
                case when v_status = 'pending' then now() + make_interval(mins => cfg.pending_hold_min) end)
        returning id into v_res;
        done := true;
        exit;
      exception when exclusion_violation then
        null;                                                  -- someone took it a moment ago: try the next one
      end;
    end loop;
  else
    insert into reservations (org_id, branch_id, folio, customer_id, service_id, employee_id,
                              starts_at, ends_at, blocks_until, party_size, price_mxn, status, source, notes,
                              hold_expires_at)
    values (org.id, br_id, v_folio, v_cust, svc.id, null,
            p_starts_at, v_ends, v_blocks, p_party, svc.price_mxn, v_status, 'web', left(p_notes, 500),
            case when v_status = 'pending' then now() + make_interval(mins => cfg.pending_hold_min) end)
    returning id into v_res;

    -- smallest free table that fits; a reservation is NOT assumed to be a table
    for cand in
      select r.id from resources r
      join service_resources sr on sr.org_id = r.org_id and sr.resource_id = r.id and sr.service_id = svc.id
      where r.org_id = org.id and r.active and r.capacity >= p_party
        and not exists (select 1 from blocked_times bt where bt.org_id = org.id and bt.resource_id = r.id
                          and bt.during && tstzrange(p_starts_at, v_blocks, '[)'))
      order by r.capacity, r.name
    loop
      begin
        insert into reservation_resources (org_id, reservation_id, resource_id, during)
        values (org.id, v_res, cand.id, tstzrange(p_starts_at, v_blocks, '[)'));
        done := true;
        exit;
      exception when exclusion_violation then
        null;
      end;
    end loop;
  end if;

  if not done then raise exception 'slot_taken' using errcode = 'P0001'; end if;  -- rolls back the whole call

  update usage_records set reservations = reservations + 1 where org_id = org.id and period = v_period;
  insert into reservation_status_history (org_id, reservation_id, from_status, to_status, reason)
    values (org.id, v_res, null, v_status, 'web');
  -- outbox: if the booking exists, the notice exists (same transaction)
  insert into notifications (org_id, event, reservation_id, recipient, channel)
    values (org.id, 'reservation.created', v_res, 'staff', 'in_app'),
           (org.id, 'reservation.created', v_res, v_phone, 'whatsapp');

  return query select v_res, v_folio, v_status;
end $$;

revoke all on function create_public_reservation(text, uuid, uuid, timestamptz, smallint, text, text, text, text) from public;
grant execute on function create_public_reservation(text, uuid, uuid, timestamptz, smallint, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------- status machine

create or replace function set_reservation_status(p_org uuid, p_id uuid, p_to text, p_reason text default null)
returns void
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  r reservations%rowtype;
  allowed text[];
begin
  select * into r from reservations where org_id = p_org and id = p_id for update;
  if not found then raise exception 'reservation_not_found' using errcode = 'P0002'; end if;

  -- same rule as the RLS update policy, checked again because this is security definer
  if not (gb.can(p_org, 'reservations.status')
          and (gb.can(p_org, 'reservations.read') or r.employee_id = gb.my_employee(p_org))) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  allowed := case r.status
    when 'pending'    then array['confirmed','cancelled','expired']
    when 'confirmed'  then array['checked_in','cancelled','no_show']
    when 'checked_in' then array['in_service','completed','cancelled']
    when 'in_service' then array['completed']
    else array[]::text[] end;
  if not p_to = any(allowed) then raise exception 'transition_not_allowed' using errcode = '22023'; end if;
  if p_to = 'cancelled' and coalesce(trim(p_reason), '') = '' then raise exception 'reason_required' using errcode = '22023'; end if;

  update reservations set status = p_to,
    checked_in_at = case when p_to = 'checked_in' then now() else checked_in_at end,
    hold_expires_at = null
  where org_id = p_org and id = p_id;

  insert into reservation_status_history (org_id, reservation_id, from_status, to_status, reason, changed_by)
    values (p_org, p_id, r.status, p_to, p_reason, auth.uid());

  if p_to in ('confirmed','cancelled','checked_in') then
    insert into notifications (org_id, event, reservation_id, recipient, channel)
      values (p_org, 'reservation.' || p_to, p_id, 'staff', 'in_app')
      on conflict do nothing;
  end if;
end $$;

grant execute on function set_reservation_status(uuid, uuid, text, text) to authenticated;

-- Tables are freed exactly when the reservation stops being live.
create or replace function gb.sync_resources() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.status is distinct from old.status then
    update reservation_resources set active = new.status in ('pending','confirmed','checked_in','in_service')
    where org_id = new.org_id and reservation_id = new.id;
  end if;
  return new;
end $$;
create trigger reservations_sync_resources after update of status on reservations
  for each row execute function gb.sync_resources();

-- Moves and reassignments go to the audit log with before/after.
create or replace function gb.audit_reservation_change() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if (new.starts_at, new.employee_id) is distinct from (old.starts_at, old.employee_id) then
    insert into audit_logs (org_id, actor_id, action, entity, entity_id, before, after)
    values (new.org_id, auth.uid(), 'reservation.moved', 'reservation', new.id::text,
            jsonb_build_object('starts_at', old.starts_at, 'employee_id', old.employee_id),
            jsonb_build_object('starts_at', new.starts_at, 'employee_id', new.employee_id));
  end if;
  return new;
end $$;
create trigger reservations_audit after update of starts_at, employee_id on reservations
  for each row execute function gb.audit_reservation_change();

-- pg_cron, every minute: pending requests that nobody confirmed release the slot.
create or replace function gb.expire_pending() returns integer
language plpgsql security definer set search_path = public, pg_temp as $$
declare n integer;
begin
  with x as (
    update reservations set status = 'expired'
    where status = 'pending' and hold_expires_at < now()
    returning org_id, id
  ), h as (
    insert into reservation_status_history (org_id, reservation_id, from_status, to_status, reason)
    select org_id, id, 'pending', 'expired', 'hold_expired' from x
  )
  select count(*) into n from x;
  return n;
end $$;
-- select cron.schedule('gb-expire-pending', '* * * * *', 'select gb.expire_pending()');

-- ---------------------------------------------------------------- plan limit on staff

create or replace function gb.guard_employee_limit() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare lim integer; n integer;
begin
  if new.status <> 'active' then return new; end if;
  select p.max_employees into lim from subscriptions s join subscription_plans p on p.id = s.plan_id
   where s.org_id = new.org_id and s.status in ('trialing','active','past_due');
  select count(*) into n from employees
   where org_id = new.org_id and status = 'active' and deleted_at is null and id <> new.id;
  if lim is not null and n >= lim then raise exception 'plan_limit_employees' using errcode = 'P0001'; end if;
  return new;
end $$;
create trigger employees_plan_limit before insert or update of status on employees
  for each row execute function gb.guard_employee_limit();

-- ---------------------------------------------------------------- duplicate customers

create or replace function merge_customers(p_org uuid, p_keep uuid, p_drop uuid) returns void
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  if not gb.can(p_org, 'customers.write') then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_keep = p_drop then raise exception 'same_customer' using errcode = '22023'; end if;
  perform 1 from customers where org_id = p_org and id in (p_keep, p_drop) having count(*) = 2;
  if not found then raise exception 'customer_not_found' using errcode = 'P0002'; end if;

  update reservations   set customer_id = p_keep where org_id = p_org and customer_id = p_drop;
  update customer_notes set customer_id = p_keep where org_id = p_org and customer_id = p_drop;
  update waiting_list   set customer_id = p_keep where org_id = p_org and customer_id = p_drop;
  update customers set merged_into = p_keep where org_id = p_org and id = p_drop;
  insert into audit_logs (org_id, actor_id, action, entity, entity_id, before, after)
    values (p_org, auth.uid(), 'customer.merged', 'customer', p_keep::text,
            jsonb_build_object('dropped', p_drop), jsonb_build_object('kept', p_keep));
end $$;
grant execute on function merge_customers(uuid, uuid, uuid) to authenticated;

-- Possible duplicates: same name shape, different phone. The business decides.
create or replace function possible_duplicates(p_org uuid)
returns table (a uuid, b uuid, a_name text, b_name text, score real)
language sql stable security invoker set search_path = public, pg_temp as $$
  select c1.id, c2.id, c1.name, c2.name, similarity(c1.name, c2.name)
  from customers c1 join customers c2 on c1.org_id = c2.org_id and c1.id < c2.id
  where c1.org_id = p_org and c1.merged_into is null and c2.merged_into is null
    and similarity(c1.name, c2.name) > 0.6
  order by 5 desc limit 50;
$$;
grant execute on function possible_duplicates(uuid) to authenticated;

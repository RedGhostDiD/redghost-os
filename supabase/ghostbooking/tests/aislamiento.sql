-- GhostBooking — tenant isolation tests (pgTAP). Run with: supabase test db
-- Two businesses, one user each, plus an employee of A. Every test runs as a
-- real "authenticated" user with RLS on; nothing here uses service_role.

begin;
create extension if not exists pgtap;
select plan(22);

-- ---------------------------------------------------------------- fixtures (as superuser)

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'duena@a.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'dueno@b.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'barbero@a.test');

insert into subscription_plans (id, name, price_mxn, max_employees, max_monthly_reservations, max_branches)
values ('professional', 'Professional', 349, 5, null, 1) on conflict do nothing;

insert into organizations (id, slug, name, business_type) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'negocio-a', 'Negocio A', 'barberia'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'negocio-b', 'Negocio B', 'clinica');
insert into organization_settings (org_id, min_notice_min) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 0), ('bbbbbbbb-0000-0000-0000-000000000000', 0);
insert into subscriptions (org_id, plan_id, status, current_period_end) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'professional', 'active', now() + interval '30 days'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'professional', 'active', now() + interval '30 days');

insert into branches (id, org_id, name) values
  ('aaaaaaaa-0000-0000-0000-0000000000b0', 'aaaaaaaa-0000-0000-0000-000000000000', 'Centro'),
  ('bbbbbbbb-0000-0000-0000-0000000000b0', 'bbbbbbbb-0000-0000-0000-000000000000', 'Centro');

insert into employees (id, org_id, name) values
  ('aaaaaaaa-0000-0000-0000-0000000000e1', 'aaaaaaaa-0000-0000-0000-000000000000', 'Marco'),
  ('aaaaaaaa-0000-0000-0000-0000000000e2', 'aaaaaaaa-0000-0000-0000-000000000000', 'Kevin'),
  ('bbbbbbbb-0000-0000-0000-0000000000e1', 'bbbbbbbb-0000-0000-0000-000000000000', 'Dra. Ríos');

insert into organization_members (org_id, user_id, role_id, employee_id) values
  ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a1', 'owner', null),
  ('aaaaaaaa-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a2', 'employee', 'aaaaaaaa-0000-0000-0000-0000000000e2'),
  ('bbbbbbbb-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b1', 'owner', null);

insert into services (id, org_id, name, price_mxn, duration_min, mode) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'aaaaaaaa-0000-0000-0000-000000000000', 'Corte', 150, 30, 'staff'),
  ('bbbbbbbb-0000-0000-0000-0000000000f1', 'bbbbbbbb-0000-0000-0000-000000000000', 'Limpieza', 600, 45, 'staff');
insert into employee_services (org_id, employee_id, service_id) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-0000000000e1', 'aaaaaaaa-0000-0000-0000-0000000000f1'),
  ('aaaaaaaa-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-0000000000e2', 'aaaaaaaa-0000-0000-0000-0000000000f1');

-- A opens every day 9:00–21:00; both barbers work the whole day
insert into business_hours (org_id, branch_id, weekday, open_min, close_min)
select 'aaaaaaaa-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-0000000000b0', d, 540, 1260 from generate_series(0, 6) d;
insert into employee_schedules (org_id, employee_id, branch_id, weekday, start_min, end_min)
select 'aaaaaaaa-0000-0000-0000-000000000000', e, 'aaaaaaaa-0000-0000-0000-0000000000b0', d, 540, 1260
from generate_series(0, 6) d, unnest(array['aaaaaaaa-0000-0000-0000-0000000000e1', 'aaaaaaaa-0000-0000-0000-0000000000e2']::uuid[]) e;

insert into customers (id, org_id, name, phone_norm) values
  ('aaaaaaaa-0000-0000-0000-0000000000c1', 'aaaaaaaa-0000-0000-0000-000000000000', 'Cliente A', '+523111111111'),
  ('bbbbbbbb-0000-0000-0000-0000000000c1', 'bbbbbbbb-0000-0000-0000-000000000000', 'Cliente B', '+523112222222');

insert into reservations (id, org_id, branch_id, folio, customer_id, service_id, employee_id, starts_at, ends_at, blocks_until, price_mxn, source) values
  ('aaaaaaaa-0000-0000-0000-0000000000d1', 'aaaaaaaa-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-0000000000b0', 'A-1', 'aaaaaaaa-0000-0000-0000-0000000000c1',
   'aaaaaaaa-0000-0000-0000-0000000000f1', 'aaaaaaaa-0000-0000-0000-0000000000e1', '2030-01-08 17:00Z', '2030-01-08 17:30Z', '2030-01-08 17:30Z', 150, 'panel'),
  ('bbbbbbbb-0000-0000-0000-0000000000d1', 'bbbbbbbb-0000-0000-0000-000000000000', 'bbbbbbbb-0000-0000-0000-0000000000b0', 'B-1', 'bbbbbbbb-0000-0000-0000-0000000000c1',
   'bbbbbbbb-0000-0000-0000-0000000000f1', 'bbbbbbbb-0000-0000-0000-0000000000e1', '2030-01-08 17:00Z', '2030-01-08 17:45Z', '2030-01-08 17:45Z', 600, 'panel');

-- ---------------------------------------------------------------- as the owner of A

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);

select is((select count(*)::int from organizations), 1, 'A only sees its own organization');
select is((select count(*)::int from customers where org_id = 'bbbbbbbb-0000-0000-0000-000000000000'), 0, 'A cannot read B customers');
select is((select count(*)::int from reservations where org_id = 'bbbbbbbb-0000-0000-0000-000000000000'), 0, 'A cannot read B reservations');
select is((select count(*)::int from services), 1, 'A sees only its services');
select is((select count(*)::int from employees), 2, 'A sees only its employees');

select throws_ok(
  $$ insert into customers (org_id, name, phone_norm) values ('bbbbbbbb-0000-0000-0000-000000000000', 'Intruso', '+523119999999') $$,
  '42501', null, 'A cannot insert rows into B');

with u as (update services set price_mxn = 1 where org_id = 'bbbbbbbb-0000-0000-0000-000000000000' returning 1)
select is((select count(*)::int from u), 0, 'A cannot update B services');

-- A's own reservation cannot point at B's service (composite foreign key)
select throws_ok(
  $$ insert into reservations (org_id, branch_id, folio, customer_id, service_id, starts_at, ends_at, blocks_until, price_mxn, source)
     values ('aaaaaaaa-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-0000000000b0', 'A-X', 'aaaaaaaa-0000-0000-0000-0000000000c1',
             'bbbbbbbb-0000-0000-0000-0000000000f1', '2030-01-09 17:00Z', '2030-01-09 17:30Z', '2030-01-09 17:30Z', 1, 'panel') $$,
  '23503', null, 'cross-tenant reference is rejected by the composite key');

select throws_ok(
  $$ select set_reservation_status('bbbbbbbb-0000-0000-0000-000000000000',
       'bbbbbbbb-0000-0000-0000-0000000000d1', 'cancelled', 'x') $$,
  '42501', 'forbidden', 'A cannot change the status of B reservations');

-- ---------------------------------------------------------------- double booking

select throws_ok(
  $$ insert into reservations (org_id, branch_id, folio, customer_id, service_id, employee_id, starts_at, ends_at, blocks_until, price_mxn, source)
     values ('aaaaaaaa-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-0000000000b0', 'A-2', 'aaaaaaaa-0000-0000-0000-0000000000c1',
             'aaaaaaaa-0000-0000-0000-0000000000f1', 'aaaaaaaa-0000-0000-0000-0000000000e1',
             '2030-01-08 17:15Z', '2030-01-08 17:45Z', '2030-01-08 17:45Z', 150, 'panel') $$,
  '23P01', null, 'the same employee cannot be booked twice in overlapping time');

select lives_ok(
  $$ insert into reservations (org_id, branch_id, folio, customer_id, service_id, employee_id, starts_at, ends_at, blocks_until, price_mxn, source)
     values ('aaaaaaaa-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-0000000000b0', 'A-3', 'aaaaaaaa-0000-0000-0000-0000000000c1',
             'aaaaaaaa-0000-0000-0000-0000000000f1', 'aaaaaaaa-0000-0000-0000-0000000000e1',
             '2030-01-08 17:30Z', '2030-01-08 18:00Z', '2030-01-08 18:00Z', 150, 'panel') $$,
  'back-to-back bookings are fine ([) ranges)');

-- ---------------------------------------------------------------- public function

reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select is((select count(*)::int from customers), 0, 'anon sees no customers (no policy for anon)');
select throws_ok(
  $$ select * from create_public_reservation('negocio-a', 'bbbbbbbb-0000-0000-0000-0000000000f1', null,
       date_trunc('hour', now()) + interval '2 days', 1::smallint, 'Visitante', '3113333333') $$,
  'P0002', 'service_not_found', 'the public function rejects a service from another business');
select ok((select count(*) from public_catalog where slug = 'negocio-b') = 1, 'anon can read the public catalog');
-- happy path: two barbers, so the same slot can be sold twice and not a third time
create temp view slot as select ((date_trunc('day', now() at time zone 'America/Mazatlan') + interval '2 days 11 hours') at time zone 'America/Mazatlan') as t;
grant select on slot to anon;
select lives_ok(
  $$ select * from create_public_reservation('negocio-a', 'aaaaaaaa-0000-0000-0000-0000000000f1', null, (select t from slot), 1::smallint, 'Ana López', '311 123 4567') $$,
  'a visitor books a free slot without an account');
select lives_ok(
  $$ select * from create_public_reservation('negocio-a', 'aaaaaaaa-0000-0000-0000-0000000000f1', null, (select t from slot), 1::smallint, 'Ana López', '+52 311 123 4567') $$,
  '"anyone" falls through to the second barber');
select throws_ok(
  $$ select * from create_public_reservation('negocio-a', 'aaaaaaaa-0000-0000-0000-0000000000f1', null, (select t from slot), 1::smallint, 'Luis', '3119876543') $$,
  'P0001', 'slot_taken', 'a third booking in the same slot is refused');
select throws_ok(
  $$ select * from create_public_reservation('negocio-a', 'aaaaaaaa-0000-0000-0000-0000000000f1', null, (select t from slot) + interval '15 hours', 1::smallint, 'Luis', '3119876543') $$,
  '22023', 'outside_hours', 'a slot outside business hours is refused');


reset role;
select is((select count(*)::int from customers where phone_norm = '+523111234567'), 1, 'both bookings reused one customer (phone normalized)');

-- ---------------------------------------------------------------- as an employee of A

reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}', true);

select is((select count(*)::int from reservations where employee_id <> 'aaaaaaaa-0000-0000-0000-0000000000e2'), 0, 'an employee does not see other employees'' reservations');
select is((select count(*)::int from reservations), 1, 'an employee sees the booking assigned to them');
select is((select count(*)::int from customers), 0, 'an employee does not read the customer base');

select * from finish();
rollback;

-- Concurrency (documented, needs two sessions):
--   session 1: begin; insert ... employee e1, 10:00–10:30;            -- holds the gist index entry
--   session 2: begin; insert ... employee e1, 10:15–10:45;            -- waits on session 1
--   session 1: commit;  -> session 2 fails with 23P01 exclusion_violation
-- create_public_reservation catches that error per candidate and tries the
-- next free employee/table, or raises slot_taken so the page can offer the
-- nearest times.

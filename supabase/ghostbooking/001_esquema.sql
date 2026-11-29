-- GhostBooking (RG-009) — schema. PostgreSQL 15+ / Supabase.
-- Every business table carries org_id and composite keys (org_id, id), so a row
-- of one business can never reference a row of another, even with service_role.
-- Nothing tenant-owned is hard-deleted: soft delete + history tables.

create extension if not exists btree_gist;
create extension if not exists pg_trgm;
create extension if not exists citext;

create schema if not exists gb; -- private helpers, not exposed through the API

-- ---------------------------------------------------------------- platform

create table subscription_plans (
  id                       text primary key,               -- starter | professional | business | enterprise
  name                     text not null,
  price_mxn                integer,                         -- null = custom
  max_employees            integer,                         -- null = unlimited
  max_monthly_reservations integer,
  max_branches             integer,
  features                 jsonb not null default '{}'
);

create table organizations (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 48),
  name           text not null check (length(name) between 2 and 80),
  business_type  text not null check (business_type in ('barberia','salon','restaurante','clinica','estudio','otro')),
  timezone       text not null default 'America/Mazatlan', -- Tepic, Nayarit
  status         text not null default 'active' check (status in ('active','read_only','suspended','closed')),
  created_at     timestamptz not null default now(),
  deleted_at     timestamptz
);

create table org_slug_history (
  old_slug   text primary key,
  org_id     uuid not null references organizations(id),
  changed_at timestamptz not null default now()
);

create table organization_settings (
  org_id               uuid primary key references organizations(id),
  slot_step_min        smallint not null default 15 check (slot_step_min in (5,10,15,20,30,60)),
  min_notice_min       integer  not null default 60,
  max_advance_days     integer  not null default 30,
  manual_confirmation  boolean  not null default false,
  pending_hold_min     integer  not null default 120,
  enabled_statuses     text[]   not null default array['pending','confirmed','checked_in','in_service','completed','cancelled','no_show'],
  theme                jsonb    not null default '{}',     -- colors, logo, cover, fonts for /b/[slug]
  public_page          jsonb    not null default '{}',     -- description, photos, contact
  modules              jsonb    not null default '{}'      -- waitlist, staff_attendance, branches...
);

create table subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  org_id             uuid not null references organizations(id),
  plan_id            text not null references subscription_plans(id),
  status             text not null check (status in ('trialing','active','past_due','paused','canceled')),
  current_period_end timestamptz not null,
  grace_until        timestamptz,
  provider           text,                                  -- stripe | mercadopago
  provider_ref       text,
  created_at         timestamptz not null default now()
);
create unique index subscriptions_one_live on subscriptions (org_id) where status in ('trialing','active','past_due','paused');

create table usage_records (
  org_id       uuid not null references organizations(id),
  period       date not null,                               -- first day of the month, business time zone
  reservations integer not null default 0,
  primary key (org_id, period)
);

create table payment_events (
  provider     text not null,
  event_id     text not null,
  org_id       uuid references organizations(id),
  type         text not null,
  payload      jsonb not null,
  processed_at timestamptz,
  primary key (provider, event_id)                          -- webhooks processed exactly once
);

-- ---------------------------------------------------------------- users & security

create table profiles (
  id         uuid primary key references auth.users(id),
  full_name  text not null,
  created_at timestamptz not null default now()
);

create table platform_admins (
  user_id uuid primary key references auth.users(id)
);

create table roles (
  id   text primary key,     -- owner | admin | manager | receptionist | employee | viewer
  name text not null,
  rank smallint not null     -- higher = more power; nobody can grant a role above their own
);

create table permissions (
  id   text primary key,     -- e.g. reservations.read, reservations.write, services.write ...
  name text not null
);

create table role_permissions (
  role_id       text not null references roles(id),
  permission_id text not null references permissions(id),
  primary key (role_id, permission_id)
);

create table branches (
  id        uuid not null default gen_random_uuid(),
  org_id    uuid not null references organizations(id),
  name      text not null,
  address   text,
  timezone  text,                                           -- null = organization time zone
  active    boolean not null default true,
  primary key (id),
  unique (org_id, id)
);

create table employees (
  id         uuid not null default gen_random_uuid(),
  org_id     uuid not null references organizations(id),
  branch_id  uuid,
  name       text not null,
  title      text,
  photo_url  text,
  email      citext,
  phone      text,
  status     text not null default 'active' check (status in ('active','inactive')),
  deleted_at timestamptz,
  primary key (id),
  unique (org_id, id),
  foreign key (org_id, branch_id) references branches(org_id, id)
);

create table organization_members (
  org_id      uuid not null references organizations(id),
  user_id     uuid not null references auth.users(id),
  role_id     text not null references roles(id),
  employee_id uuid,                                         -- link for the "employee" role
  status      text not null default 'active' check (status in ('invited','active','disabled')),
  created_at  timestamptz not null default now(),
  primary key (org_id, user_id),
  foreign key (org_id, employee_id) references employees(org_id, id)
);
create index organization_members_user on organization_members (user_id, org_id) where status = 'active';

create table audit_logs (
  id        bigint generated always as identity primary key,
  org_id    uuid references organizations(id),              -- null = platform-level event
  actor_id  uuid references auth.users(id),
  action    text not null,
  entity    text not null,
  entity_id text,
  before    jsonb,
  after     jsonb,
  at        timestamptz not null default now()
);
create index audit_logs_org on audit_logs (org_id, at desc);

create table activity_logs (
  id        bigint generated always as identity primary key,
  org_id    uuid not null references organizations(id),
  actor_id  uuid references auth.users(id),
  action    text not null,
  detail    jsonb,
  at        timestamptz not null default now()
);

-- ---------------------------------------------------------------- hours & resources

-- Minutes from local midnight of the opening day. close_min may pass 1440:
-- a bar open 18:00–02:00 is (1080, 1560) on the day it opens.
create table business_hours (
  id        uuid primary key default gen_random_uuid(),
  org_id    uuid not null references organizations(id),
  branch_id uuid not null,
  weekday   smallint not null check (weekday between 0 and 6),   -- 0 = Sunday
  open_min  smallint not null check (open_min between 0 and 1439),
  close_min smallint not null check (close_min > open_min and close_min <= 2880),
  foreign key (org_id, branch_id) references branches(org_id, id)
);

create table resources (
  id         uuid not null default gen_random_uuid(),
  org_id     uuid not null references organizations(id),
  branch_id  uuid not null,
  kind       text not null check (kind in ('table','room','chair','equipment')),
  name       text not null,
  zone       text,
  capacity   smallint not null default 1 check (capacity > 0),
  active     boolean not null default true,
  primary key (id),
  unique (org_id, id),
  foreign key (org_id, branch_id) references branches(org_id, id)
);

create table resource_capacities (     -- e.g. a studio room that holds 12 per class
  org_id      uuid not null references organizations(id),
  resource_id uuid not null,
  min_party   smallint not null default 1,
  max_party   smallint not null,
  primary key (org_id, resource_id),
  foreign key (org_id, resource_id) references resources(org_id, id)
);

create table blocked_times (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id),
  branch_id   uuid,
  employee_id uuid,
  resource_id uuid,
  during      tstzrange not null,
  reason      text,
  created_by  uuid references auth.users(id),
  foreign key (org_id, employee_id) references employees(org_id, id),
  foreign key (org_id, resource_id) references resources(org_id, id)
);
create index blocked_times_lookup on blocked_times using gist (org_id, during);

-- ---------------------------------------------------------------- staff

create table service_categories (
  id     uuid not null default gen_random_uuid(),
  org_id uuid not null references organizations(id),
  name   text not null,
  sort   smallint not null default 0,
  primary key (id),
  unique (org_id, id)
);

create table services (
  id           uuid not null default gen_random_uuid(),
  org_id       uuid not null references organizations(id),
  category_id  uuid,
  name         text not null,
  description  text,
  photo_url    text,
  price_mxn    integer not null check (price_mxn >= 0),
  duration_min smallint not null check (duration_min between 5 and 720),
  buffer_min   smallint not null default 0 check (buffer_min between 0 and 240),
  mode         text not null check (mode in ('staff','capacity')),
  party_min    smallint not null default 1,
  party_max    smallint not null default 1,
  rules        jsonb not null default '{}',
  active       boolean not null default true,
  deleted_at   timestamptz,
  primary key (id),
  unique (org_id, id),
  foreign key (org_id, category_id) references service_categories(org_id, id),
  check (party_max >= party_min)
);

create table service_resources (       -- which resources a capacity service may use
  org_id      uuid not null references organizations(id),
  service_id  uuid not null,
  resource_id uuid not null,
  primary key (org_id, service_id, resource_id),
  foreign key (org_id, service_id) references services(org_id, id),
  foreign key (org_id, resource_id) references resources(org_id, id)
);

create table employee_services (
  org_id      uuid not null references organizations(id),
  employee_id uuid not null,
  service_id  uuid not null,
  primary key (org_id, employee_id, service_id),
  foreign key (org_id, employee_id) references employees(org_id, id),
  foreign key (org_id, service_id) references services(org_id, id)
);

create table employee_schedules (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id),
  employee_id uuid not null,
  branch_id   uuid not null,
  weekday     smallint not null check (weekday between 0 and 6),
  start_min   smallint not null,
  end_min     smallint not null check (end_min > start_min and end_min <= 2880),
  foreign key (org_id, employee_id) references employees(org_id, id),
  foreign key (org_id, branch_id) references branches(org_id, id)
);

create table employee_breaks (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id),
  employee_id uuid not null,
  weekday     smallint not null check (weekday between 0 and 6),
  start_min   smallint not null,
  end_min     smallint not null check (end_min > start_min),
  label       text,
  foreign key (org_id, employee_id) references employees(org_id, id)
);

create table employee_attendance (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id),
  employee_id uuid not null,
  work_day    date not null,
  check_in    timestamptz,
  check_out   timestamptz,
  incidents   text,
  recorded_by uuid references auth.users(id),
  foreign key (org_id, employee_id) references employees(org_id, id),
  check (check_out is null or check_out > check_in)
);

-- ---------------------------------------------------------------- customers

create table customers (
  id          uuid not null default gen_random_uuid(),
  org_id      uuid not null references organizations(id),
  name        text not null check (length(name) between 2 and 80),
  phone_norm  text check (phone_norm ~ '^\+[1-9][0-9]{7,14}$'),   -- E.164
  email_norm  citext,
  preferences jsonb not null default '{}',
  merged_into uuid,
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  primary key (id),
  unique (org_id, id),
  foreign key (org_id, merged_into) references customers(org_id, id)
);
create unique index customers_phone_per_org on customers (org_id, phone_norm) where merged_into is null and deleted_at is null;
create index customers_name_trgm on customers using gin (name gin_trgm_ops);

create table customer_notes (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id),
  customer_id uuid not null,
  body        text not null check (length(body) <= 1000),
  author_id   uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  foreign key (org_id, customer_id) references customers(org_id, id)
);

-- ---------------------------------------------------------------- reservations

create table reservations (
  id              uuid not null default gen_random_uuid(),
  org_id          uuid not null references organizations(id),
  branch_id       uuid not null,
  folio           text not null,
  customer_id     uuid not null,
  service_id      uuid not null,
  employee_id     uuid,
  starts_at       timestamptz not null,
  ends_at         timestamptz not null,
  blocks_until    timestamptz not null,                     -- ends_at + buffer: what the exclusion uses
  party_size      smallint not null default 1 check (party_size between 1 and 50),
  price_mxn       integer not null,                         -- frozen at booking time
  status          text not null default 'confirmed'
                  check (status in ('pending','confirmed','checked_in','in_service','completed','cancelled','no_show','expired')),
  source          text not null check (source in ('web','panel','phone','walk_in','waitlist')),
  notes           text check (length(notes) <= 500),
  hold_expires_at timestamptz,                              -- only for pending
  checked_in_at   timestamptz,
  created_by      uuid references auth.users(id),           -- null = public page
  created_at      timestamptz not null default now(),
  primary key (id),
  unique (org_id, id),
  unique (org_id, folio),
  foreign key (org_id, branch_id)   references branches(org_id, id),
  foreign key (org_id, customer_id) references customers(org_id, id),
  foreign key (org_id, service_id)  references services(org_id, id),
  foreign key (org_id, employee_id) references employees(org_id, id),
  check (ends_at > starts_at and blocks_until >= ends_at)
);

-- The guarantee against double booking: Postgres refuses the second insert,
-- whatever the application did or forgot to check.
alter table reservations add constraint reservations_no_overlap_staff
  exclude using gist (employee_id with =, tstzrange(starts_at, blocks_until, '[)') with &&)
  where (employee_id is not null and status in ('pending','confirmed','checked_in','in_service'));

create index reservations_org_day on reservations (org_id, starts_at);
create index reservations_employee on reservations (org_id, employee_id, starts_at);

create table reservation_items (        -- several services in one visit (second delivery)
  org_id         uuid not null references organizations(id),
  reservation_id uuid not null,
  service_id     uuid not null,
  sort           smallint not null default 0,
  primary key (org_id, reservation_id, service_id),
  foreign key (org_id, reservation_id) references reservations(org_id, id),
  foreign key (org_id, service_id) references services(org_id, id)
);

create table reservation_resources (
  org_id         uuid not null references organizations(id),
  reservation_id uuid not null,
  resource_id    uuid not null,
  during         tstzrange not null,
  active         boolean not null default true,             -- kept in sync with the reservation status
  primary key (org_id, reservation_id, resource_id),
  foreign key (org_id, reservation_id) references reservations(org_id, id),
  foreign key (org_id, resource_id) references resources(org_id, id)
);
alter table reservation_resources add constraint rr_no_overlap
  exclude using gist (resource_id with =, during with &&) where (active);

create table reservation_status_history (
  id             bigint generated always as identity primary key,
  org_id         uuid not null references organizations(id),
  reservation_id uuid not null,
  from_status    text,
  to_status      text not null,
  reason         text,
  changed_by     uuid references auth.users(id),
  changed_at     timestamptz not null default now(),
  foreign key (org_id, reservation_id) references reservations(org_id, id)
);

create table waiting_list (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id),
  customer_id uuid not null,
  service_id  uuid not null,
  wanted_day  date not null,
  from_min    smallint not null,
  to_min      smallint not null check (to_min > from_min),
  party_size  smallint not null default 1,
  status      text not null default 'waiting' check (status in ('waiting','offered','booked','expired','cancelled')),
  offer_until timestamptz,
  created_at  timestamptz not null default now(),
  foreign key (org_id, customer_id) references customers(org_id, id),
  foreign key (org_id, service_id) references services(org_id, id)
);

-- ---------------------------------------------------------------- notifications (outbox)

create table notification_templates (
  id      uuid primary key default gen_random_uuid(),
  org_id  uuid references organizations(id),                -- null = platform default
  event   text not null,
  channel text not null check (channel in ('in_app','email','whatsapp','push')),
  body    text not null
);

create table notifications (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references organizations(id),
  event          text not null,   -- reservation.created | confirmed | rescheduled | cancelled | reminder | checked_in ...
  reservation_id uuid,
  recipient      text not null,   -- 'staff' or a customer contact
  channel        text not null check (channel in ('in_app','email','whatsapp','push')),
  status         text not null default 'pending' check (status in ('pending','sending','sent','delivered','failed')),
  attempts       smallint not null default 0,
  next_try_at    timestamptz not null default now(),
  created_at     timestamptz not null default now(),
  foreign key (org_id, reservation_id) references reservations(org_id, id),
  unique (org_id, event, reservation_id, channel, recipient) -- the same event is never queued twice
);
create index notifications_due on notifications (next_try_at) where status in ('pending','failed');

create table notification_logs (
  id              bigint generated always as identity primary key,
  notification_id uuid not null references notifications(id),
  attempt         smallint not null,
  outcome         text not null check (outcome in ('sent','delivered','failed')),
  provider_id     text,
  error           text,
  at              timestamptz not null default now()
);

-- ---------------------------------------------------------------- public read model

-- What /b/[slug] may show. No customers, no reservations, no staff contact data.
create view public_catalog with (security_barrier) as
  select o.slug, o.name as org_name, o.business_type, o.timezone,
         s.public_page, s.theme,
         sv.id as service_id, sv.name as service_name, sv.description, sv.photo_url,
         sv.price_mxn, sv.duration_min, sv.mode, sv.party_min, sv.party_max
  from organizations o
  join organization_settings s on s.org_id = o.id
  join services sv on sv.org_id = o.id and sv.active and sv.deleted_at is null
  where o.status in ('active','read_only') and o.deleted_at is null;

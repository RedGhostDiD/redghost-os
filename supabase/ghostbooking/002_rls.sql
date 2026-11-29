-- GhostBooking — row level security.
-- Rule: access is decided by membership in the row's organization, never by an
-- org id the browser sends. One policy per operation (no "for all"), so reading
-- and writing can require different permissions.

-- ---------------------------------------------------------------- helpers

create or replace function gb.is_member(o uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from organization_members m
    where m.org_id = o and m.user_id = auth.uid() and m.status = 'active'
  );
$$;

create or replace function gb.can(o uuid, perm text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1
    from organization_members m
    join role_permissions rp on rp.role_id = m.role_id
    where m.org_id = o and m.user_id = auth.uid() and m.status = 'active'
      and rp.permission_id = perm
  );
$$;

-- The employee row linked to the current user in that organization (or null).
create or replace function gb.my_employee(o uuid) returns uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select m.employee_id from organization_members m
  where m.org_id = o and m.user_id = auth.uid() and m.status = 'active';
$$;

create or replace function gb.is_platform_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from platform_admins where user_id = auth.uid());
$$;

revoke all on function gb.is_member(uuid), gb.can(uuid, text), gb.my_employee(uuid), gb.is_platform_admin() from public;
grant execute on function gb.is_member(uuid), gb.can(uuid, text), gb.my_employee(uuid), gb.is_platform_admin() to authenticated;
grant usage on schema gb to authenticated;

-- ---------------------------------------------------------------- roles & permissions (data, not code)

insert into roles (id, name, rank) values
  ('owner', 'Dueño', 60), ('admin', 'Administrador', 50), ('manager', 'Gerente', 40),
  ('receptionist', 'Recepción', 30), ('employee', 'Empleado', 20), ('viewer', 'Consulta', 10);

insert into permissions (id, name) values
  ('reservations.read', 'Ver todas las reservaciones'),
  ('reservations.read_own', 'Ver sus propias citas'),
  ('reservations.write', 'Crear y mover reservaciones'),
  ('reservations.status', 'Cambiar el estado de una reservación'),
  ('attendance.write', 'Registrar llegadas'),
  ('customers.read', 'Ver clientes'),
  ('customers.write', 'Editar y fusionar clientes'),
  ('services.write', 'Editar servicios y precios'),
  ('staff.write', 'Editar empleados, horarios y descansos'),
  ('schedule.block', 'Bloquear horarios'),
  ('reports.read', 'Ver reportes'),
  ('settings.write', 'Configurar el negocio y su página'),
  ('members.write', 'Invitar usuarios y cambiar roles'),
  ('billing.write', 'Cambiar el plan'),
  ('audit.read', 'Ver la bitácora');

insert into role_permissions (role_id, permission_id)
select r, p from (values
  ('owner'), ('admin')) as x(r)
cross join (select id as p from permissions where id <> 'reservations.read_own') y
where not (r = 'admin' and p = 'billing.write');

insert into role_permissions (role_id, permission_id) values
  ('manager', 'reservations.read'), ('manager', 'reservations.write'), ('manager', 'reservations.status'),
  ('manager', 'attendance.write'), ('manager', 'customers.read'), ('manager', 'customers.write'),
  ('manager', 'staff.write'), ('manager', 'schedule.block'), ('manager', 'reports.read'),
  ('receptionist', 'reservations.read'), ('receptionist', 'reservations.write'), ('receptionist', 'reservations.status'),
  ('receptionist', 'attendance.write'), ('receptionist', 'customers.read'), ('receptionist', 'customers.write'),
  ('employee', 'reservations.read_own'), ('employee', 'reservations.status'), ('employee', 'attendance.write'),
  ('viewer', 'reservations.read'), ('viewer', 'reports.read');

-- ---------------------------------------------------------------- enable RLS everywhere

do $$
declare t text;
begin
  foreach t in array array[
    'organizations','organization_settings','subscriptions','usage_records','payment_events','org_slug_history',
    'profiles','platform_admins','organization_members','audit_logs','activity_logs',
    'branches','business_hours','resources','resource_capacities','blocked_times',
    'employees','employee_services','employee_schedules','employee_breaks','employee_attendance',
    'customers','customer_notes','service_categories','services','service_resources',
    'reservations','reservation_items','reservation_resources','reservation_status_history','waiting_list',
    'notification_templates','notifications','notification_logs',
    'subscription_plans','roles','permissions','role_permissions'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
  end loop;
end $$;

-- Catalog tables everyone signed in may read.
create policy plans_read on subscription_plans for select to authenticated using (true);
create policy roles_read on roles for select to authenticated using (true);
create policy perms_read on permissions for select to authenticated using (true);
create policy role_perms_read on role_permissions for select to authenticated using (true);

-- ---------------------------------------------------------------- organization-level

create policy org_read on organizations for select to authenticated
  using (gb.is_member(id) or gb.is_platform_admin());
create policy org_update on organizations for update to authenticated
  using (gb.can(id, 'settings.write')) with check (gb.can(id, 'settings.write'));

create policy settings_read on organization_settings for select to authenticated using (gb.is_member(org_id));
create policy settings_update on organization_settings for update to authenticated
  using (gb.can(org_id, 'settings.write')) with check (gb.can(org_id, 'settings.write'));

create policy subs_read on subscriptions for select to authenticated using (gb.can(org_id, 'billing.write') or gb.is_platform_admin());
create policy usage_read on usage_records for select to authenticated using (gb.is_member(org_id));
-- subscriptions, usage_records and payment_events are written only by webhooks / security definer functions.

create policy members_read on organization_members for select to authenticated
  using (user_id = auth.uid() or gb.can(org_id, 'members.write'));
create policy members_insert on organization_members for insert to authenticated
  with check (gb.can(org_id, 'members.write'));
create policy members_update on organization_members for update to authenticated
  using (gb.can(org_id, 'members.write')) with check (gb.can(org_id, 'members.write'));
-- Rank check (nobody grants a role above their own) lives in the trigger below.

create policy profiles_self on profiles for select to authenticated using (
  id = auth.uid() or exists (
    select 1 from organization_members a join organization_members b on a.org_id = b.org_id
    where a.user_id = auth.uid() and a.status = 'active' and b.user_id = profiles.id));
create policy profiles_update on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Audit is append-only: there is no update or delete policy at all.
create policy audit_read on audit_logs for select to authenticated using (gb.can(org_id, 'audit.read') or gb.is_platform_admin());
create policy activity_read on activity_logs for select to authenticated using (gb.can(org_id, 'reports.read'));

-- ---------------------------------------------------------------- generic "member reads, permission writes" tables

do $$
declare
  t record;
begin
  for t in select * from (values
    ('branches', 'settings.write'),
    ('business_hours', 'settings.write'),
    ('resources', 'settings.write'),
    ('resource_capacities', 'settings.write'),
    ('blocked_times', 'schedule.block'),
    ('employees', 'staff.write'),
    ('employee_services', 'staff.write'),
    ('employee_schedules', 'staff.write'),
    ('employee_breaks', 'staff.write'),
    ('service_categories', 'services.write'),
    ('services', 'services.write'),
    ('service_resources', 'services.write'),
    ('notification_templates', 'settings.write')
  ) as v(tbl, perm) loop
    execute format('create policy %I on %I for select to authenticated using (gb.is_member(org_id))', t.tbl || '_read', t.tbl);
    execute format('create policy %I on %I for insert to authenticated with check (gb.can(org_id, %L))', t.tbl || '_insert', t.tbl, t.perm);
    execute format('create policy %I on %I for update to authenticated using (gb.can(org_id, %L)) with check (gb.can(org_id, %L))', t.tbl || '_update', t.tbl, t.perm, t.perm);
    -- no delete policies: soft delete through update
  end loop;
end $$;

-- ---------------------------------------------------------------- customers

create policy customers_read on customers for select to authenticated using (gb.can(org_id, 'customers.read'));
create policy customers_insert on customers for insert to authenticated with check (gb.can(org_id, 'customers.write'));
create policy customers_update on customers for update to authenticated
  using (gb.can(org_id, 'customers.write')) with check (gb.can(org_id, 'customers.write'));

create policy cnotes_read on customer_notes for select to authenticated using (gb.can(org_id, 'customers.read'));
create policy cnotes_insert on customer_notes for insert to authenticated
  with check (gb.can(org_id, 'customers.write') and author_id = auth.uid());

-- ---------------------------------------------------------------- reservations

-- Everyone with reservations.read sees the whole agenda; an employee sees only
-- the rows assigned to them. Enforced here, not by hiding rows in the UI.
create policy res_read on reservations for select to authenticated using (
  gb.can(org_id, 'reservations.read')
  or (gb.can(org_id, 'reservations.read_own') and employee_id = gb.my_employee(org_id))
);
create policy res_insert on reservations for insert to authenticated
  with check (gb.can(org_id, 'reservations.write'));
create policy res_update on reservations for update to authenticated using (
  gb.can(org_id, 'reservations.write')
  or (gb.can(org_id, 'reservations.status') and employee_id = gb.my_employee(org_id))
) with check (
  gb.can(org_id, 'reservations.write')
  or (gb.can(org_id, 'reservations.status') and employee_id = gb.my_employee(org_id))
);

create policy rr_read on reservation_resources for select to authenticated using (gb.can(org_id, 'reservations.read'));
create policy ri_read on reservation_items for select to authenticated using (gb.can(org_id, 'reservations.read'));
create policy rsh_read on reservation_status_history for select to authenticated using (
  gb.can(org_id, 'reservations.read') or exists (
    select 1 from reservations r where r.org_id = reservation_status_history.org_id
      and r.id = reservation_status_history.reservation_id
      and r.employee_id = gb.my_employee(r.org_id)));
-- reservation_resources / history are written by the functions in 003, never directly.

create policy att_read on employee_attendance for select to authenticated
  using (gb.can(org_id, 'staff.write') or employee_id = gb.my_employee(org_id));
create policy att_insert on employee_attendance for insert to authenticated
  with check (gb.can(org_id, 'attendance.write'));

create policy wl_read on waiting_list for select to authenticated using (gb.can(org_id, 'reservations.read'));
create policy wl_write on waiting_list for insert to authenticated with check (gb.can(org_id, 'reservations.write'));

create policy notif_read on notifications for select to authenticated using (gb.is_member(org_id));
create policy notif_logs_read on notification_logs for select to authenticated using (
  exists (select 1 from notifications n where n.id = notification_logs.notification_id and gb.is_member(n.org_id)));

-- ---------------------------------------------------------------- anonymous visitors

-- anon has no policy on any table: the public page reads public_catalog and
-- calls the two security definer functions in 003.
grant select on public_catalog to anon, authenticated;

-- ---------------------------------------------------------------- role rank guard

create or replace function gb.guard_member_rank() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare my_rank smallint; new_rank smallint;
begin
  select r.rank into my_rank from organization_members m join roles r on r.id = m.role_id
   where m.org_id = new.org_id and m.user_id = auth.uid() and m.status = 'active';
  select rank into new_rank from roles where id = new.role_id;
  if auth.uid() is not null and (my_rank is null or new_rank > my_rank) then
    raise exception 'role_above_own' using errcode = '42501';
  end if;
  return new;
end $$;

create trigger members_rank before insert or update on organization_members
  for each row execute function gb.guard_member_rank();

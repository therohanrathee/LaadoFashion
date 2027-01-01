-- Laado 017. Run this entire file in the Supabase SQL Editor as postgres
-- after 01–16 and the server-side tracking deployment. Also replaces old 17.
-- Production project: sujoujnjokslgmytlrok. The final result should be PASS.
-- Supports profiles tables with or without the legacy has_password flag.
-- No row changes. This replaces API privileges for the listed tables.
-- Public forms use leads. Tracking, bulk submission and push use service_role.
-- Direct guest checkout and public promo validation are not used by this site.
begin;
set local lock_timeout = '5s';
set local search_path = pg_catalog, public;

-- Replace only policies from this project's scripts. Unknown policies could
-- widen access or contain business rules. Abort instead of silently removing them.
drop policy if exists "Allow staff to read profiles" on public.profiles;
drop policy if exists "Allow public to read orders" on public.orders;
drop policy if exists "Allow staff to update orders" on public.orders;
drop policy if exists "Allow public to insert orders" on public.orders;
drop policy if exists "Staff can read orders" on public.orders;
drop policy if exists "Enable insert for public" on public.bulk_orders;
drop policy if exists "Enable read for authenticated users" on public.bulk_orders;
drop policy if exists "Enable update for authenticated users" on public.bulk_orders;
drop policy if exists "Allow public read catalog" on public.catalog_items;
drop policy if exists "Allow authenticated full access catalog" on public.catalog_items;
drop policy if exists "Allow public read addons" on public.addons;
drop policy if exists "Allow authenticated full access addons" on public.addons;
drop policy if exists "Allow public to read active promo codes" on public.promo_codes;
drop policy if exists "Allow public read promos" on public.promo_codes;
drop policy if exists "Allow authenticated full access promos" on public.promo_codes;
drop policy if exists "Users can manage their own push subscriptions" on public.push_subscriptions;
drop policy if exists "Service role can read all subscriptions" on public.push_subscriptions;
drop policy if exists "Anyone can insert a lead" on public.leads;
drop policy if exists "Admins can read leads" on public.leads;
drop policy if exists "Admins can update leads" on public.leads;

do $reset$
declare
  t text;
  unexpected text;
begin
  foreach t in array array['profiles','orders','bulk_orders','catalog_items','addons',
                           'promo_codes','leads','push_subscriptions','task_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    -- These policy names are reserved for this migration on the tables above.
    execute format('drop policy if exists laado17_read on public.%I', t);
    execute format('drop policy if exists laado17_update on public.%I', t);
    execute format('drop policy if exists laado17_insert on public.%I', t);
    execute format('drop policy if exists laado17_admin on public.%I', t);

    select string_agg(policyname, ', ') into unexpected
    from pg_policies where schemaname = 'public' and tablename = t;
    if unexpected is not null then
      raise exception 'Review unexpected policies on public.% before continuing: %', t, unexpected;
    end if;

    -- Reset inherited public API access, including non-RLS privileges such as TRUNCATE.
    execute format('revoke all privileges on table public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on table public.%I to service_role', t);
  end loop;
  if not exists (select 1 from pg_roles where rolname = 'service_role' and rolbypassrls) then
    raise exception 'Expected Supabase service_role with BYPASSRLS. Review server configuration.';
  end if;
  if not exists (select 1 from public.profiles where role = 'admin' and active is true) then
    raise warning 'No active admin profile. Dashboard administration requires an active admin.';
  end if;
end
$reset$;

-- Avoid recursive queries on profiles. Never accept a caller-supplied user ID
-- or trust roles from editable user metadata. Keep this schema outside Data API.
create schema if not exists laado_private;
revoke all on schema laado_private from public, anon, authenticated;
grant usage on schema laado_private to authenticated;

create or replace function laado_private.active_role()
returns text language sql stable security definer set search_path = ''
as $role$
  select p.role::text from public.profiles as p
  where p.id = (select auth.uid()) and p.active is true
$role$;
revoke all on function laado_private.active_role() from public, anon, authenticated;
grant execute on function laado_private.active_role() to authenticated;

-- Auth trigger from 03 uses schema-qualified references. Keep signup working.
alter function public.handle_new_user() set search_path = '';
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Own profile for login, active admins for staff lists and order joins.
grant select on public.profiles to authenticated;
create policy laado17_read on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select laado_private.active_role()) = 'admin');

-- Supabase Auth manages passwords. Some installations have an extra boolean
-- marker. Only those installations need a narrowly scoped profile update.
do $optional_flag$
begin
  if exists (
    select 1 from pg_attribute
    where attrelid = 'public.profiles'::regclass and attname = 'has_password'
      and atttypid = 'boolean'::regtype and attnum > 0 and not attisdropped
      and attgenerated = ''
  ) then
    execute 'grant update (has_password) on public.profiles to authenticated';
    execute $policy$
      create policy laado17_update on public.profiles for update to authenticated
      using (id = (select auth.uid()))
      with check (id = (select auth.uid()) and has_password is true)
    $policy$;
  end if;
end
$optional_flag$;

-- No public order reads or direct checkout. The tracker uses the server key.
grant select, insert, update (status, runner_id, tailor_id) on public.orders to authenticated;
create policy laado17_read on public.orders for select to authenticated
using (
  (select laado_private.active_role()) = 'admin'
  or ((select laado_private.active_role()) = 'runner' and runner_id = (select auth.uid()))
  or ((select laado_private.active_role()) = 'tailor' and tailor_id = (select auth.uid()))
);
create policy laado17_insert on public.orders for insert to authenticated
with check ((select laado_private.active_role()) = 'admin');
create policy laado17_update on public.orders for update to authenticated
using (
  (select laado_private.active_role()) = 'admin'
  or ((select laado_private.active_role()) = 'runner' and runner_id = (select auth.uid()))
)
with check (
  (select laado_private.active_role()) = 'admin'
  or ((select laado_private.active_role()) = 'runner' and runner_id = (select auth.uid()))
);

-- Admins and runners share the authenticated database role. RLS checks the
-- assignment; this trigger restricts the changes a runner can make to that row.
create or replace function laado_private.check_order_update()
returns trigger language plpgsql security invoker set search_path = ''
as $guard$
begin
  if current_user = 'authenticated' then
    if laado_private.active_role() = 'admin' then return new; end if;
    if laado_private.active_role() is distinct from 'runner'
       or old.runner_id is distinct from auth.uid()
       or new.runner_id is distinct from old.runner_id
       or new.tailor_id is distinct from old.tailor_id
       or (
         (old.status = 'pending_measurement' and new.status = 'fabric_received')
         or (old.status = 'stitching_complete' and new.status = 'out_for_delivery')
         or (old.status = 'out_for_delivery' and new.status in ('delivered','returned'))
       ) is not true then
      raise exception 'Order change not permitted' using errcode = '42501';
    end if;
  end if;
  return new;
end
$guard$;
revoke execute on function laado_private.check_order_update() from public, anon, authenticated;
drop trigger if exists laado17_order_guard on public.orders;
create trigger laado17_order_guard before update on public.orders
for each row execute function laado_private.check_order_update();

-- The runner portal appends a task log after a successful change.
grant select, insert (employee_id, order_id, action) on public.task_logs to authenticated;
create policy laado17_read on public.task_logs for select to authenticated
using ((select laado_private.active_role()) = 'admin');
create policy laado17_insert on public.task_logs for insert to authenticated
with check (
  employee_id = (select auth.uid()) and (select laado_private.active_role()) = 'runner'
  and exists (
    select 1 from public.orders o where o.id = task_logs.order_id
    and o.runner_id = (select auth.uid())
    and task_logs.action = 'updated_status_to_' || o.status::text
  )
);

-- Bulk submissions and push subscriptions already use trusted server clients.
-- push_subscriptions has no API grants or policies for anon/authenticated.
grant select, update (status) on public.bulk_orders to authenticated;
create policy laado17_read on public.bulk_orders for select to authenticated
using ((select laado_private.active_role()) = 'admin');
create policy laado17_update on public.bulk_orders for update to authenticated
using ((select laado_private.active_role()) = 'admin')
with check ((select laado_private.active_role()) = 'admin');

-- The live home-visit action inserts exactly these fields, without RETURNING.
-- No client can supply status, timestamps, attribution or the record ID.
grant insert (name, phone, requirements, interested_in) on public.leads to anon, authenticated;
create policy laado17_insert on public.leads for insert to anon, authenticated
with check (
  char_length(btrim(name)) between 1 and 90
  and phone ~ '^[6-9][0-9]{9}$'
  and coalesce(char_length(requirements), 0) <= 1800
  and coalesce(char_length(interested_in), 0) <= 240
  and status = 'new'
);
grant select, update (status) on public.leads to authenticated;
create policy laado17_read on public.leads for select to authenticated
using ((select laado_private.active_role()) = 'admin');
create policy laado17_update on public.leads for update to authenticated
using ((select laado_private.active_role()) = 'admin')
with check ((select laado_private.active_role()) = 'admin');

-- Visitors see only active catalogue entries. Promo rules stay internal.
grant select on public.catalog_items, public.addons to anon, authenticated;
grant insert, update, delete on public.catalog_items, public.addons to authenticated;
grant select, insert, update on public.promo_codes to authenticated;
create policy laado17_read on public.catalog_items for select to anon, authenticated
using (is_active is true);
create policy laado17_read on public.addons for select to anon, authenticated
using (is_active is true and (catalog_item_id is null or exists (
  select 1 from public.catalog_items c where c.id = addons.catalog_item_id and c.is_active is true
)));
create policy laado17_admin on public.catalog_items for all to authenticated
using ((select laado_private.active_role()) = 'admin')
with check ((select laado_private.active_role()) = 'admin');
create policy laado17_admin on public.addons for all to authenticated
using ((select laado_private.active_role()) = 'admin')
with check ((select laado_private.active_role()) = 'admin');
create policy laado17_admin on public.promo_codes for all to authenticated
using ((select laado_private.active_role()) = 'admin')
with check ((select laado_private.active_role()) = 'admin');

-- Check effective privileges before committing, including grants inherited
-- through other roles. An unexpected permission aborts the whole change.
do $verify$
declare
  t text;
  tbl regclass;
  field_names text[];
begin
  foreach t in array array['profiles','orders','bulk_orders','catalog_items','addons',
                           'promo_codes','leads','push_subscriptions','task_logs']
  loop
    tbl := format('public.%I', t)::regclass;
    if not (select relrowsecurity from pg_class where oid = tbl) then
      raise exception '017: RLS is disabled on %', tbl;
    end if;
    if t in ('catalog_items','addons') then
      if not has_table_privilege('anon',tbl,'SELECT') then
        raise exception '017: Missing public catalogue read on %', tbl;
      end if;
    elsif has_any_column_privilege('anon',tbl,'SELECT') then
      raise exception '017: Unexpected anonymous read on %', tbl;
    end if;
    if has_table_privilege('anon',tbl,'DELETE, TRUNCATE, REFERENCES, TRIGGER')
       or has_any_column_privilege('anon',tbl,'UPDATE, REFERENCES')
       or (t <> 'leads' and has_any_column_privilege('anon',tbl,'INSERT')) then
      raise exception '017: Unexpected anonymous write privileges on %', tbl;
    end if;
  end loop;
  select array_agg(attname::text order by attname::text) into field_names
  from pg_attribute
  where attrelid = 'public.leads'::regclass and attnum > 0 and not attisdropped
    and has_column_privilege('anon',attrelid,attnum,'INSERT');
  if field_names is distinct from array['interested_in','name','phone','requirements'] then
    raise exception '017: Unexpected lead form permissions, got %', field_names;
  end if;
  if has_any_column_privilege('authenticated','public.push_subscriptions','SELECT, INSERT, UPDATE')
     or has_table_privilege('authenticated','public.push_subscriptions','DELETE, TRUNCATE')
     or has_any_column_privilege('authenticated','public.profiles','INSERT')
     or exists (
       select 1 from pg_attribute where attrelid = 'public.profiles'::regclass
         and attnum > 0 and not attisdropped and attname <> 'has_password'
         and has_column_privilege('authenticated',attrelid,attnum,'UPDATE')
     ) then
    raise exception '017: Unexpected profile or push subscription privileges';
  end if;
end
$verify$;

notify pgrst, 'reload schema';
commit;

-- Read-only confirmation. This returns no customer or staff details.
select case when
    exists (select 1 from pg_trigger where tgrelid = 'public.orders'::regclass
            and tgname = 'laado17_order_guard' and tgenabled in ('O','A')
            and tgfoid = to_regprocedure('laado_private.check_order_update()'))
    and not has_any_column_privilege('anon','public.orders','SELECT')
    and not has_any_column_privilege('anon','public.push_subscriptions','SELECT')
    and not has_any_column_privilege('anon','public.leads','SELECT')
    and has_table_privilege('anon','public.catalog_items','SELECT')
    and has_column_privilege('anon','public.leads','phone','INSERT')
  then 'PASS' else 'CHECK' end as laado_017,
  exists (select 1 from public.profiles where role = 'admin' and active is true)
    as active_admin;

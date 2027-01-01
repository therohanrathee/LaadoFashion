-- Laado 018. Run the entire file in Supabase SQL Editor after the final 017.
-- Existing accounts, enquiries and orders stay unchanged. A card is created
-- only when an administrator adds, edits or measures a customer.
begin;
set local lock_timeout = '5s';
set local search_path = pg_catalog, public;

create table if not exists public.client_cards (
  id text primary key check (length(id) between 1 and 300),
  name text not null check (length(btrim(name)) between 1 and 120),
  phone text not null default '' check (phone = '' or phone ~ '^[6-9][0-9]{9}$'),
  email text not null default '' check (length(email) <= 254),
  address text not null default '' check (length(address) <= 1000),
  notes text not null default '' check (length(notes) <= 2000),
  created_at timestamptz not null default now()
);
create unique index if not exists laado18_contact on public.client_cards
  (phone, lower(btrim(name))) where phone <> '';

create table if not exists public.measurements (
  id uuid primary key default gen_random_uuid(),
  client_id text not null references public.client_cards(id) on delete restrict,
  garment text not null check (length(btrim(garment)) between 1 and 80),
  measured_on date not null check (measured_on between date '1900-01-01' and (now() at time zone 'Asia/Kolkata')::date),
  unit text not null check (unit in ('in','cm')),
  dimensions jsonb not null check (
    jsonb_typeof(dimensions) = 'object' and dimensions <> '{}'::jsonb
    and octet_length(dimensions::text) <= 3000
    and not jsonb_path_exists(dimensions, 'strict $.* ? (@.type() != "number" || @ <= 0 || @ > 500)')
  ),
  notes text not null default '' check (length(notes) <= 2000),
  recorded_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists laado18_latest on public.measurements (client_id, measured_on desc, created_at desc);

do $setup$
declare t text;
begin
  foreach t in array array['client_cards', 'measurements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('drop policy if exists laado18_admin on public.%I', t);
    if exists (select from pg_policies where schemaname='public' and tablename=t) then
      raise exception 'Unexpected policy on public.%. Review before continuing.', t;
    end if;
    execute format('create policy laado18_admin on public.%I for all to authenticated
      using ((select laado_private.active_role()) = ''admin'')
      with check ((select laado_private.active_role()) = ''admin'')', t);
  end loop;
end
$setup$;

grant select, insert (id,name,phone,email,address,notes), update (name,phone,email,address,notes)
  on public.client_cards to authenticated;
-- Append only. The author and creation timestamp come from the session and server.
grant select, insert (client_id,garment,measured_on,unit,dimensions,notes)
  on public.measurements to authenticated;

do $verify$
declare t text;
begin
  foreach t in array array['public.client_cards','public.measurements'] loop
    if has_any_column_privilege('anon', t, 'SELECT, INSERT, UPDATE')
      or has_table_privilege('anon',t,'DELETE, TRUNCATE')
      or has_table_privilege('authenticated', t,'DELETE, TRUNCATE')
      or not has_table_privilege('authenticated', t, 'SELECT')
      or not has_any_column_privilege('authenticated', t, 'INSERT')
      or not (select relrowsecurity from pg_class where oid=t::regclass)
    then raise exception 'Check permissions on %',t; end if;
  end loop;
  if has_any_column_privilege('authenticated','public.measurements','UPDATE')
     or has_column_privilege('authenticated','public.measurements','recorded_by','INSERT')
  then raise exception 'Unexpected measurement permissions'; end if;
end
$verify$;
notify pgrst, 'reload schema';
commit;
select 'PASS' as result, true as customer_records_ready;

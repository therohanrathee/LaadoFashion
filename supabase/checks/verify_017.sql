-- Read-only verification for migration 017. Run as postgres in the SQL Editor.
-- No customer data is returned. A passing result covers the listed permissions
-- and deployment markers. Test authenticated workflows separately.
with expected (obj, policy_names, public_read) as (
  values
    ('orders', array['laado17_insert','laado17_read','laado17_update'],false),
    ('push_subscriptions',array[]::text[],false),
    ('profiles',case when exists (
       select 1 from pg_attribute
       where attrelid=to_regclass('public.profiles') and attname='has_password'
         and atttypid='boolean'::regtype and attnum>0 and not attisdropped and attgenerated=''
     ) then array['laado17_read','laado17_update'] else array['laado17_read'] end,false),
    ('task_logs',array['laado17_insert','laado17_read'],false),
    ('bulk_orders',array['laado17_read','laado17_update'],false),
    ('leads',array['laado17_insert','laado17_read','laado17_update'],false),
    ('promo_codes',array['laado17_admin'],false),
    ('addons',array['laado17_admin','laado17_read'],true),
    ('catalog_items',array['laado17_admin','laado17_read'],true)
), actual as (
  select e.*, c.relrowsecurity as rls,
     has_any_column_privilege('anon',c.oid,'SELECT') as can_read_any,
     array(select policyname::text from pg_policies
           where schemaname='public' and tablename=e.obj order by policyname::text) as policies
  from expected e left join pg_class c on c.oid=to_regclass('public.'||e.obj)
), results as (
 select obj as check_name, rls and can_read_any=public_read and policies=policy_names as ok,
   format('RLS = %s, anonymous read = %s, policies = %s',coalesce(rls::text,'missing'),
          coalesce(can_read_any::text,'missing'), coalesce(nullif(array_to_string(policies,', '),''),'none')) as details
 from actual
 union all
 select 'order guard', exists(
    select 1 from pg_trigger where tgrelid=to_regclass('public.orders') and tgname='laado17_order_guard'
      and tgenabled in ('O','A') and tgfoid=to_regprocedure('laado_private.check_order_update()')
 ), 'Expected the 017 order-update trigger to be enabled'
 union all
 select 'active role helper', to_regprocedure('laado_private.active_role()') is not null,
        'Expected the private role helper to exist'
 union all
 select 'active admin', exists(select 1 from public.profiles where role='admin' and active is true),
        'Expected at least one active admin'
 union all
 select 'lead permissions',
   (select array_agg(column_name::text order by column_name::text)
       from information_schema.columns where table_schema='public' and table_name='leads'
       and has_column_privilege('anon','public.leads',column_name,'INSERT'))
     = array['interested_in','name','phone','requirements'],
   'Expected anonymous inserts on just the four home-visit fields'
)
select case when ok then 'PASS' else 'CHECK' end as result, check_name, details
from results order by ok is true, check_name;

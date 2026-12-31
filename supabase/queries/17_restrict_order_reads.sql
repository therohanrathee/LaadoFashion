-- Apply after deploying the server-side tracker. Review existing policies first.
-- The tracking page uses a complete random UUID and returns only a status.
begin;
alter table public.orders enable row level security;
drop policy if exists "Allow public to read orders" on public.orders;
drop policy if exists "Staff can read orders" on public.orders;
create policy "Staff can read orders" on public.orders for select to authenticated
using (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role in ('admin','runner','tailor')
));
revoke select on public.orders from anon;
commit;

create table public.servicehub_admin_owner (
  owner_slot boolean primary key default true check (owner_slot),
  user_id uuid not null references auth.users(id) on delete cascade
);

alter table public.servicehub_admin_owner enable row level security;
revoke all on public.servicehub_admin_owner from public, anon, authenticated;
grant select, insert, update, delete on public.servicehub_admin_owner to service_role;

create or replace function public.is_apna_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.servicehub_admin_owner
    where owner_slot and user_id = auth.uid()
  )
$$;

revoke all on function public.is_apna_admin() from public;
grant execute on function public.is_apna_admin() to authenticated;

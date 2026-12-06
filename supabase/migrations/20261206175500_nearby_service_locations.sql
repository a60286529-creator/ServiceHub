alter table public.vendors
  add column service_latitude double precision,
  add column service_longitude double precision,
  add column service_location_consent boolean not null default false,
  add constraint vendors_service_location_coordinates_valid
    check (
      (service_latitude is null and service_longitude is null and not service_location_consent)
      or (
        service_latitude is not null
        and service_longitude is not null
        and service_latitude between -90 and 90
        and service_longitude between -180 and 180
        and service_location_consent
      )
    );

create or replace function public.vendor_directory_nearby(
  user_latitude double precision,
  user_longitude double precision
)
returns table (
  id uuid,
  name text,
  category_id text,
  locality text,
  address text,
  hours text,
  description text,
  photo text,
  contact text,
  contact_consent boolean,
  consent boolean,
  available boolean,
  verified boolean,
  status text,
  created_at timestamptz,
  distance_km double precision
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (user_latitude between -90 and 90)
    or not (user_longitude between -180 and 180) then
    raise exception 'Invalid user coordinates' using errcode = '22023';
  end if;

  return query
  select
    v.id,
    v.name::text,
    v.category_id,
    v.locality::text,
    v.address::text,
    v.hours::text,
    v.description::text,
    v.photo,
    case when v.contact_consent then v.contact else null end::text,
    v.contact_consent,
    v.consent,
    v.available,
    v.verified,
    v.status,
    v.created_at,
    case
      when v.service_latitude is null then null
      else 6371.0 * 2 * asin(sqrt(least(
        1::double precision,
        power(sin(radians(v.service_latitude - user_latitude) / 2), 2)
        + cos(radians(user_latitude)) * cos(radians(v.service_latitude))
        * power(sin(radians(v.service_longitude - user_longitude) / 2), 2)
      )))
    end
  from public.vendors as v
  where v.status = 'approved';
end;
$$;

revoke all on function public.vendor_directory_nearby(double precision, double precision) from public;
grant execute on function public.vendor_directory_nearby(double precision, double precision) to anon, authenticated;

create table public.vendor_feedback (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  reviewer_name varchar(80),
  rating smallint not null check (rating between 1 and 5),
  comment varchar(600) not null check (length(btrim(comment)) between 3 and 600),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index vendor_feedback_vendor_status_created_at_idx
  on public.vendor_feedback (vendor_id, status, created_at desc);

alter table public.vendor_feedback enable row level security;

create policy "Anyone can submit feedback for approved vendors"
  on public.vendor_feedback for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and exists (
      select 1
      from public.vendor_directory as v
      where v.id = vendor_id
        and v.status = 'approved'
    )
  );

create policy "Admins can manage vendor feedback"
  on public.vendor_feedback for all
  to authenticated
  using (public.is_apna_admin())
  with check (public.is_apna_admin());

create or replace view public.vendor_feedback_directory
with (security_barrier = true)
as
  select id, vendor_id, reviewer_name, rating, comment, created_at
  from public.vendor_feedback
  where status = 'approved';

revoke all on public.vendor_feedback, public.vendor_feedback_directory from public, anon, authenticated;
grant select on public.vendor_feedback_directory to anon, authenticated;
grant insert on public.vendor_feedback to anon, authenticated;
grant select, update, delete on public.vendor_feedback to authenticated;

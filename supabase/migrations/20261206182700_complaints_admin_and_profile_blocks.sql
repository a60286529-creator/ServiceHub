alter table public.vendors
  add column blocked boolean not null default false;

create or replace view public.vendor_directory
with (security_barrier = true)
as
  select
    id,
    name,
    category_id,
    locality,
    address,
    hours,
    description,
    photo,
    case when contact_consent then contact else null end as contact,
    contact_consent,
    consent,
    available,
    verified,
    status,
    created_at
  from public.vendors
  where status = 'approved'
    and not blocked;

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
  where v.status = 'approved'
    and not v.blocked;
end;
$$;

create or replace view public.vendor_feedback_directory
with (security_barrier = true)
as
  select
    feedback.id,
    feedback.vendor_id,
    feedback.reviewer_name,
    feedback.rating,
    feedback.comment,
    feedback.created_at,
    vendor.name::text as vendor_name
  from public.vendor_feedback as feedback
  join public.vendors as vendor on vendor.id = feedback.vendor_id
  where feedback.status = 'approved'
    and vendor.status = 'approved'
    and not vendor.blocked;

create table public.service_complaints (
  id uuid primary key default gen_random_uuid(),
  name varchar(80),
  contact varchar(254),
  vendor_id uuid references public.vendors(id) on delete set null,
  vendor_name varchar(90),
  message varchar(1000) not null check (length(btrim(message)) between 5 and 1000),
  status text not null default 'pending'
    check (status in ('pending', 'resolved')),
  created_at timestamptz not null default now()
);

create index service_complaints_status_created_at_idx
  on public.service_complaints (status, created_at desc);

alter table public.service_complaints enable row level security;

create policy "Anyone can submit a private service complaint"
  on public.service_complaints for insert
  to anon, authenticated
  with check (status = 'pending');

create policy "Admins can manage service complaints"
  on public.service_complaints for all
  to authenticated
  using (public.is_apna_admin())
  with check (public.is_apna_admin());

revoke all on public.service_complaints from public, anon, authenticated;
grant insert on public.service_complaints to anon, authenticated;
grant select, update, delete on public.service_complaints to authenticated;

create or replace function public.is_apna_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'apna_role' = 'admin', false)
$$;

revoke all on function public.is_apna_admin() from public;
grant execute on function public.is_apna_admin() to authenticated;

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  name varchar(90) not null,
  category_id text not null,
  locality varchar(80) not null,
  address varchar(160) not null,
  hours varchar(80) not null,
  description varchar(500) not null,
  photo text check (photo is null or length(photo) <= 550000),
  contact varchar(20),
  contact_consent boolean not null default false,
  consent boolean not null default false,
  available boolean not null default false,
  verified boolean not null default false,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  constraint vendors_contact_requires_consent
    check (contact_consent or contact is null),
  constraint vendors_publication_requires_consent
    check (status = 'pending' or consent)
);

create index if not exists vendors_status_created_at_idx
  on public.vendors (status, created_at desc);

create table if not exists public.service_categories (
  id text primary key,
  label varchar(55) not null,
  icon varchar(12) not null default '✦',
  description varchar(200) not null default '',
  created_at timestamptz not null default now()
);

insert into public.service_categories (id, label, icon, description) values
  ('shoe-restoration', 'Shoe restoration', '👞', 'Sole repair, polishing & care'),
  ('bag-repair', 'Bag repair', '👜', 'Everyday bag repairs'),
  ('luggage-repair', 'Luggage repair', '🧳', 'Suitcase wheels, locks & handles'),
  ('sewing-machine', 'Sewing machine repair', '🪡', 'Home machine servicing'),
  ('furniture-restoration', 'Furniture restoration', '🪑', 'Repair & polishing'),
  ('stitching', 'Stitching & fitting', '🧵', 'Alterations made to fit'),
  ('water-tank', 'Water tank cleaning', '🚿', 'Scheduled tank cleaning'),
  ('ro-service', 'RO servicing', '💧', 'Water purifier servicing'),
  ('chimney', 'Chimney cleaning', '♨️', 'Kitchen chimney care'),
  ('mosquito-net', 'Mosquito net fitting', '🪟', 'Window & door mesh'),
  ('door-lock', 'Door lock specialist', '🔐', 'Locks, fitting & repair'),
  ('window-repair', 'Window repair', '🪟', 'Sliding windows & frames'),
  ('geyser', 'Geyser servicing', '🚿', 'Geyser maintenance'),
  ('inverter', 'Inverter servicing', '🔋', 'Inverter maintenance'),
  ('drain-cleaning', 'Drain cleaning', '🧹', 'Drain clearing service'),
  ('water-motor', 'Water motor repair', '⚙️', 'Motor inspection & repair'),
  ('bathroom-leakage', 'Bathroom leakage', '🛠️', 'Leak detection & repair'),
  ('ac-maintenance', 'AC maintenance', '❄️', 'Seasonal AC servicing'),
  ('key-duplication', 'Key duplication', '🗝️', 'Duplicate keys'),
  ('tailoring', 'Tailoring alterations', '✂️', 'Hems, fitting & adjustments'),
  ('bicycle-repair', 'Bicycle repair', '🚲', 'Puncture & mechanical repair'),
  ('leather-repair', 'Leather repair', '🧰', 'Leather care & repair'),
  ('zipper-replacement', 'Zipper replacement', '🔗', 'Zip & chain replacement'),
  ('ironing', 'Ironing services', '👔', 'Laundry pressing & ironing'),
  ('electrician', 'Electrician', '💡', 'Wiring, switches & fittings'),
  ('plumber', 'Plumber', '🔧', 'Taps, pipes & fittings'),
  ('carpenter', 'Carpenter', '🪚', 'Doors, shelves & woodwork'),
  ('mechanic', 'Mechanic', '🛠️', 'Bike and vehicle repairs')
on conflict (id) do nothing;

alter table public.vendors
  add constraint vendors_category_id_fkey
  foreign key (category_id) references public.service_categories(id);

create table if not exists public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  vendor_id varchar(64) not null,
  vendor_name varchar(90) not null,
  reason varchar(250) not null default 'Incorrect listing',
  status text not null default 'pending'
    check (status in ('pending', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists listing_reports_status_created_at_idx
  on public.listing_reports (status, created_at desc);

alter table public.vendors enable row level security;
alter table public.service_categories enable row level security;
alter table public.listing_reports enable row level security;

drop policy if exists "Anyone can submit a consented vendor listing" on public.vendors;
create policy "Anyone can submit a consented vendor listing"
  on public.vendors for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and verified = false
    and consent = true
    and (contact_consent or contact is null)
  );

drop policy if exists "Admins can manage vendor listings" on public.vendors;
create policy "Admins can manage vendor listings"
  on public.vendors for all
  to authenticated
  using (public.is_apna_admin())
  with check (public.is_apna_admin());

drop policy if exists "Anyone can read service categories" on public.service_categories;
create policy "Anyone can read service categories"
  on public.service_categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage service categories" on public.service_categories;
create policy "Admins can manage service categories"
  on public.service_categories for all
  to authenticated
  using (public.is_apna_admin())
  with check (public.is_apna_admin());

drop policy if exists "Anyone can submit listing reports" on public.listing_reports;
create policy "Anyone can submit listing reports"
  on public.listing_reports for insert
  to anon, authenticated
  with check (status = 'pending');

drop policy if exists "Admins can manage listing reports" on public.listing_reports;
create policy "Admins can manage listing reports"
  on public.listing_reports for all
  to authenticated
  using (public.is_apna_admin())
  with check (public.is_apna_admin());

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
  where status = 'approved';

revoke all on public.vendors, public.service_categories, public.listing_reports from public, anon, authenticated;
revoke all on public.vendor_directory from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.vendor_directory to anon, authenticated;
grant insert on public.vendors to anon, authenticated;
grant select on public.service_categories to anon, authenticated;
grant insert, update, delete on public.service_categories to authenticated;
grant insert on public.listing_reports to anon, authenticated;
grant select, update, delete on public.vendors, public.listing_reports to authenticated;

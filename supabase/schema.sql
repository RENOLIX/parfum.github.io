create extension if not exists pgcrypto;

-- Optional: keeps newly-created back-office accounts usable without an email confirmation step.
-- This must be run in the Supabase SQL editor by the project owner.
create or replace function public.auto_confirm_email()
returns trigger
language plpgsql
security definer
as $$
begin
  new.email_confirmed_at = coalesce(new.email_confirmed_at, now());
  new.confirmed_at = coalesce(new.confirmed_at, now());
  return new;
end;
$$;

drop trigger if exists auto_confirm_email_on_signup on auth.users;
create trigger auto_confirm_email_on_signup
before insert on auth.users
for each row execute function public.auto_confirm_email();

create table if not exists public.products (
  id text primary key,
  name text not null,
  brand text not null default 'MAISON ÉLIXIR',
  price integer not null default 0,
  size text not null default '100 ml',
  category text not null default 'unisexe' check (category in ('femme', 'homme', 'unisexe')),
  notes_top text[] not null default '{}',
  notes_heart text[] not null default '{}',
  notes_base text[] not null default '{}',
  description text not null default '',
  badge text,
  stock integer not null default 0,
  active boolean not null default true,
  image_url text not null default '',
  image_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products
add column if not exists image_urls text[] not null default '{}';

update public.products
set image_urls = array[image_url]
where cardinality(image_urls) = 0
  and image_url <> '';

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal integer not null default 0,
  shipping_cost integer not null default 0,
  total integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  shipping_address jsonb not null default '{}'::jsonb,
  payment_method text not null default 'cash_on_delivery',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'employee' check (role in ('admin', 'employee', 'customer')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
    and role in ('admin', 'employee')
  );
$$;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "products public read active" on public.products;
create policy "products public read active"
on public.products for select
using (active = true or public.is_admin());

drop policy if exists "products admin write" on public.products;
create policy "products admin write"
on public.products for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "orders public create" on public.orders;
create policy "orders public create"
on public.orders for insert
with check (true);

drop policy if exists "orders admin read" on public.orders;
create policy "orders admin read"
on public.orders for select
using (public.is_admin());

drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update"
on public.orders for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin users self read" on public.admin_users;
create policy "admin users self read"
on public.admin_users for select
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "admin users admin write" on public.admin_users;
create policy "admin users admin write"
on public.admin_users for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read"
on public.site_settings for select
using (true);

drop policy if exists "settings admin write" on public.site_settings;
create policy "settings admin write"
on public.site_settings for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "contact messages public create" on public.contact_messages;
create policy "contact messages public create"
on public.contact_messages for insert
with check (true);

drop policy if exists "contact messages admin read" on public.contact_messages;
create policy "contact messages admin read"
on public.contact_messages for select
using (public.is_admin());

drop policy if exists "contact messages admin update" on public.contact_messages;
create policy "contact messages admin update"
on public.contact_messages for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "product images public read" on storage.objects;
create policy "product images public read"
on storage.objects for select
using (bucket_id = 'product-images');

drop policy if exists "product images admin insert" on storage.objects;
create policy "product images admin insert"
on storage.objects for insert
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin update" on storage.objects;
create policy "product images admin update"
on storage.objects for update
using (bucket_id = 'product-images' and public.is_admin())
with check (bucket_id = 'product-images' and public.is_admin());

insert into public.products
  (id, name, brand, price, size, category, notes_top, notes_heart, notes_base, description, badge, stock, active, image_url, image_urls)
values
  ('ambre-royal', 'Ambre Royal', 'MAISON ÉLIXIR', 8900, '100 ml', 'unisexe', array['Bergamote','Safran'], array['Rose de Damas','Ambre'], array['Oud','Vanille','Musc blanc'], 'Une fragrance chaude et précieuse, pensée pour laisser un sillage raffiné.', 'Bestseller', 80, true, 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80', array['https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80']),
  ('jasmin-noir', 'Jasmin Noir', 'MAISON ÉLIXIR', 7600, '80 ml', 'femme', array['Mandarine','Poivre rose'], array['Jasmin','Iris'], array['Patchouli','Fève tonka'], 'Un floral profond et lumineux, élégant sans être fragile.', 'Nouveau', 65, true, 'https://images.unsplash.com/photo-1619994403073-2cec844b8e63?auto=format&fit=crop&w=900&q=80', array['https://images.unsplash.com/photo-1619994403073-2cec844b8e63?auto=format&fit=crop&w=900&q=80']),
  ('cedre-atlas', 'Cèdre Atlas', 'MAISON ÉLIXIR', 8200, '100 ml', 'homme', array['Citron','Cardamome'], array['Cèdre','Lavande'], array['Vétiver','Cuir','Encens'], 'Boisé, net et charismatique, avec une signature fraîche premium.', null, 72, true, 'https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?auto=format&fit=crop&w=900&q=80', array['https://images.unsplash.com/photo-1588405748880-12d1d2a59d75?auto=format&fit=crop&w=900&q=80'])
on conflict (id) do nothing;

-- Pour créer le premier admin: créez d'abord l'utilisateur via Supabase Auth,
-- puis remplacez les valeurs ci-dessous avec son id/email et exécutez:
-- insert into public.admin_users (user_id, email, role)
-- values ('00000000-0000-0000-0000-000000000000', 'admin@example.com', 'admin')
-- on conflict (user_id) do update set role = excluded.role;

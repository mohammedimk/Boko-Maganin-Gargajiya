-- =====================================================================
-- Maganin Gargajiya: core schema, functions, triggers
-- Run order: 001_schema.sql -> 002_rls_and_storage.sql -> 003_seed_reference.sql
-- Paste into Supabase Dashboard > SQL Editor > New query > Run.
-- =====================================================================

-- ---------- Admin allow-list ----------
-- A user who can sign in is NOT automatically an admin. Only users listed here are.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Categories ----------
create table if not exists public.categories (
  slug       text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name_ha    text not null check (char_length(name_ha) between 1 and 80),
  name_en    text not null check (char_length(name_en) between 1 and 80),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Products ----------
create table if not exists public.products (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name_ha            text not null check (char_length(name_ha) between 1 and 120),
  name_en            text check (name_en is null or char_length(name_en) <= 120),
  alternate_names    text[] not null default '{}',
  category_slug      text references public.categories(slug) on update cascade on delete set null,
  description_ha     text check (description_ha is null or char_length(description_ha) <= 2000),
  description_en     text check (description_en is null or char_length(description_en) <= 2000),
  -- Either a Supabase Storage path ("products/<name>.webp") or a local path under /demo/
  image              text check (image is null or image ~ '^(products/[A-Za-z0-9._-]+|/demo/[A-Za-z0-9._-]+)$'),
  price_naira        numeric(12,2) check (price_naira is null or (price_naira >= 0 and price_naira <= 100000000)),
  availability       text not null default 'enquire' check (availability in ('available','out-of-stock','enquire')),
  seller_name        text check (seller_name is null or char_length(seller_name) <= 120),
  seller_location    text check (seller_location is null or char_length(seller_location) <= 120),
  whatsapp_number    text check (whatsapp_number is null or whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  ingredients        text check (ingredients is null or char_length(ingredients) <= 1000),
  regulatory_status  text check (regulatory_status is null or char_length(regulatory_status) <= 500),
  featured           boolean not null default false,
  published          boolean not null default false,
  is_demo            boolean not null default false,
  date_added         timestamptz not null default now(),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists products_published_idx on public.products (published, date_added desc);
create index if not exists products_category_idx on public.products (category_slug);

-- Internal notes live in their OWN table so they can never leak through the public products policy.
create table if not exists public.product_internal_notes (
  product_id uuid primary key references public.products(id) on delete cascade,
  note       text check (note is null or char_length(note) <= 2000),
  updated_at timestamptz not null default now()
);

-- ---------- Settings (single row) ----------
create table if not exists public.settings (
  id                    integer primary key default 1 check (id = 1),
  site_name             text not null default 'Maganin Gargajiya' check (char_length(site_name) between 1 and 80),
  -- International format, digits only, no "+": e.g. 2348012345678
  whatsapp_number       text check (whatsapp_number is null or whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  default_language      text not null default 'ha' check (default_language in ('ha','en')),
  contact_email         text check (contact_email is null or char_length(contact_email) <= 120),
  contact_phone_display text check (contact_phone_display is null or char_length(contact_phone_display) <= 40),
  contact_location      text check (contact_location is null or char_length(contact_location) <= 160),
  -- Optional message templates. Placeholders: {product} {ref} {url}. Empty = built-in default.
  wa_template_ha        text check (wa_template_ha is null or char_length(wa_template_ha) <= 600),
  wa_template_en        text check (wa_template_en is null or char_length(wa_template_en) <= 600),
  updated_at            timestamptz not null default now()
);

-- ---------- Audit log ----------
create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  at          timestamptz not null default now(),
  admin_id    uuid,
  admin_email text,
  action      text not null,
  entity      text not null,
  entity_id   text,
  summary     text
);
create index if not exists audit_log_at_idx on public.audit_log (at desc);

-- ---------- Triggers ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists settings_set_updated_at on public.settings;
create trigger settings_set_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- Audit trail: records WHO (auth.uid) did WHAT and WHEN. Runs inside the database,
-- so it cannot be skipped by calling an API route directly.
create or replace function public.audit_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  act   text;
  email text;
  eid   text;
  summ  text;
begin
  select u.email into email from auth.users u where u.id = auth.uid();

  if tg_table_name = 'products' then
    if tg_op = 'INSERT' then
      act := case when new.published then 'created+published' else 'created' end;
      eid := new.id::text; summ := new.name_ha;
    elsif tg_op = 'UPDATE' then
      if old.published is distinct from new.published then
        act := case when new.published then 'published' else 'unpublished' end;
      elsif old.availability is distinct from new.availability then
        act := 'availability: ' || new.availability;
      else
        act := 'updated';
      end if;
      eid := new.id::text; summ := new.name_ha;
    else
      act := 'deleted'; eid := old.id::text; summ := old.name_ha;
    end if;
    insert into public.audit_log(admin_id, admin_email, action, entity, entity_id, summary)
    values (auth.uid(), email, act, 'product', eid, summ);
  elsif tg_table_name = 'settings' then
    insert into public.audit_log(admin_id, admin_email, action, entity, entity_id, summary)
    values (auth.uid(), email, 'settings updated', 'settings', '1', null);
  end if;

  return null;
end $$;

drop trigger if exists products_audit on public.products;
create trigger products_audit after insert or update or delete on public.products
  for each row execute function public.audit_change();

drop trigger if exists settings_audit on public.settings;
create trigger settings_audit after update on public.settings
  for each row execute function public.audit_change();

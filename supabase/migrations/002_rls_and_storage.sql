-- =====================================================================
-- Row Level Security + Storage policies
-- =====================================================================

alter table public.admins                 enable row level security;
alter table public.categories             enable row level security;
alter table public.products               enable row level security;
alter table public.product_internal_notes enable row level security;
alter table public.settings               enable row level security;
alter table public.audit_log              enable row level security;

-- Defence in depth: visitors can never write, whatever the policies say.
revoke insert, update, delete, truncate on
  public.admins, public.categories, public.products, public.product_internal_notes,
  public.settings, public.audit_log
from anon;
revoke truncate on
  public.admins, public.categories, public.products, public.product_internal_notes,
  public.settings, public.audit_log
from authenticated;
-- Nobody can modify the admin list or audit log through the API (only SQL Editor / service role).
revoke insert, update, delete on public.admins, public.audit_log from authenticated;

-- ---------- admins ----------
drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ---------- categories ----------
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- products ----------
drop policy if exists "public read published products" on public.products;
create policy "public read published products" on public.products
  for select to anon, authenticated using (published = true);

drop policy if exists "admin read all products" on public.products;
create policy "admin read all products" on public.products
  for select to authenticated using (public.is_admin());

drop policy if exists "admin insert products" on public.products;
create policy "admin insert products" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admin update products" on public.products;
create policy "admin update products" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin delete products" on public.products;
create policy "admin delete products" on public.products
  for delete to authenticated using (public.is_admin());

-- ---------- internal notes (admin only, never public) ----------
drop policy if exists "admin all notes" on public.product_internal_notes;
create policy "admin all notes" on public.product_internal_notes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- settings ----------
drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "admin update settings" on public.settings;
create policy "admin update settings" on public.settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin insert settings" on public.settings;
create policy "admin insert settings" on public.settings
  for insert to authenticated with check (public.is_admin() and id = 1);

-- ---------- audit log (admins may read; only triggers write) ----------
drop policy if exists "admin read audit" on public.audit_log;
create policy "admin read audit" on public.audit_log
  for select to authenticated using (public.is_admin());

-- =====================================================================
-- Storage: public-read bucket for product photos, admin-only writes
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 3145728,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 3145728,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Visitors load images through the public object URL; they get no listing/select policy.
drop policy if exists "admin read product images" on storage.objects;
create policy "admin read product images" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin upload product images" on storage.objects;
create policy "admin upload product images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin update product images" on storage.objects;
create policy "admin update product images" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin delete product images" on storage.objects;
create policy "admin delete product images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

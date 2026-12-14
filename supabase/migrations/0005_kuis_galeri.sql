-- Bobot kuis dan galeri media per varian.
--
-- Sampai migrasi ini, dua hal yang menentukan tampilan varian masih tertulis di
-- kode, bukan di database:
--
--   1. Afinitas sifat untuk Scent Profiler (AFFINITY di lib/quiz.ts). Varian
--      yang dibuat lewat panel admin tidak punya entri di sana, jadi skornya
--      selalu nol dan ia tidak pernah bisa menjadi hasil kuis.
--   2. Galeri foto dan video (PRODUCT_GALLERY di lib/products.ts). Panel admin
--      hanya bisa mengatur satu foto per varian lewat `photo_path`.
--
-- Keduanya pindah ke tabel anak, mengikuti pola 0003: product_id bagian dari
-- kunci, ikut terhapus bersama induknya, dan keterlihatannya mengikuti induk.
--
-- Migrasi ini juga menambahkan policy tulis Storage untuk admin. 0002 berjanji
-- policy itu "menyusul di Fase B", tapi tidak pernah ditulis, sehingga unggahan
-- dari panel admin selalu ditolak RLS.
--
-- Aman dijalankan berulang.

begin;

do $$ begin
  create type product_trait as enum (
    'misterius', 'fresh', 'bold', 'elegant', 'sweet', 'woody', 'floral', 'sporty', 'dark'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type product_media_kind as enum ('image', 'video');
exception when duplicate_object then null; end $$;

-- Bobot kuis ----------------------------------------------------------------------
-- Hanya sifat yang berbobot yang disimpan. Nol berarti "tidak relevan", dan
-- menyimpannya sebagai baris hanya akan membuat dua cara menulis hal yang sama.

create table if not exists public.product_traits (
  product_id uuid not null references public.products (id) on delete cascade,
  trait      product_trait not null,
  weight     int not null,

  primary key (product_id, trait),
  constraint product_traits_weight_range check (weight between 1 and 3)
);

-- Galeri --------------------------------------------------------------------------
-- Punya id sendiri, berbeda dari tabel anak lain, karena panel admin menunjuk
-- satu media tertentu saat menghapus atau menggeser urutannya. Urutan dipegang
-- `position`; media di posisi terkecil adalah foto utama varian.

create table if not exists public.product_media (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  position   int not null,
  kind       product_media_kind not null default 'image',
  -- Path objek di bucket product-photos, misalnya `crown/crown-2.webp`.
  path       text not null,

  constraint product_media_path_not_blank check (length(btrim(path)) > 0)
);

create index if not exists product_media_product_position_idx
  on public.product_media (product_id, position);

-- Foto tunggal lama menjadi media pertama, lalu kolomnya dibuang. Hanya berjalan
-- kalau kolom itu masih ada.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'photo_path'
  ) then
    insert into public.product_media (product_id, position, kind, path)
    select p.id, 0, 'image', p.photo_path
    from public.products p
    where p.photo_path is not null
      and not exists (select 1 from public.product_media m where m.product_id = p.id);

    alter table public.products drop column photo_path;
  end if;
end $$;

-- simpan_varian -------------------------------------------------------------------
-- Ditambah satu parameter, p_traits, berbentuk {"bold": 3, "sweet": 2}. Karena
-- tanda tangannya berubah, versi tujuh parameter dibuang lebih dulu; tanpa itu
-- Postgres menyimpan keduanya sebagai overload dan RPC bisa memanggil yang lama.

drop function if exists public.simpan_varian(text, jsonb, jsonb, jsonb, text[], text[], text[]);

create or replace function public.simpan_varian(
  p_slug      text,
  p_fields    jsonb,
  p_notes     jsonb,
  p_sizes     jsonb,
  p_vibes     text[],
  p_occasions text[],
  p_badges    text[],
  p_traits    jsonb
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_featured text := nullif(p_fields ->> 'featured_for', '');
begin
  if not public.is_admin() then
    raise exception 'Tidak berwenang mengubah katalog.';
  end if;

  if v_featured is not null then
    update public.products
       set featured_for = null
     where featured_for = v_featured::public.product_category
       and slug <> p_slug;
  end if;

  update public.products set
    name             = p_fields ->> 'name',
    subtitle         = p_fields ->> 'subtitle',
    family           = p_fields ->> 'family',
    story            = p_fields ->> 'story',
    category         = (p_fields ->> 'category')::public.product_category,
    sillage          = (p_fields ->> 'sillage')::public.product_sillage,
    juice            = p_fields ->> 'juice',
    atmosphere_label = p_fields ->> 'atmosphere_label',
    atmosphere_from  = p_fields ->> 'atmosphere_from',
    atmosphere_to    = p_fields ->> 'atmosphere_to',
    longevity_min    = (p_fields ->> 'longevity_min')::int,
    longevity_max    = (p_fields ->> 'longevity_max')::int,
    featured_for     = v_featured::public.product_category,
    sort_order       = (p_fields ->> 'sort_order')::int,
    is_published     = (p_fields ->> 'is_published')::boolean,
    stock_status     = (p_fields ->> 'stock_status')::public.product_stock
  where slug = p_slug
  returning id into v_id;

  if v_id is null then
    raise exception 'Varian % tidak ditemukan.', p_slug;
  end if;

  delete from public.product_notes where product_id = v_id;
  insert into public.product_notes (product_id, position, name, layer, onset, peak, fade)
  select v_id, (n.ordinality - 1)::int, n.value ->> 'name',
         (n.value ->> 'layer')::public.product_layer,
         (n.value ->> 'onset')::int, (n.value ->> 'peak')::int, (n.value ->> 'fade')::int
  from jsonb_array_elements(p_notes) with ordinality as n(value, ordinality);

  delete from public.product_sizes where product_id = v_id;
  insert into public.product_sizes (product_id, ml, price)
  select v_id, (s.value ->> 'ml')::int, (s.value ->> 'price')::int
  from jsonb_array_elements(p_sizes) as s(value);

  if not exists (select 1 from public.product_sizes where product_id = v_id) then
    raise exception 'Minimal satu ukuran harus punya harga.';
  end if;

  delete from public.product_vibes where product_id = v_id;
  insert into public.product_vibes (product_id, vibe)
  select distinct v_id, v.vibe::public.product_vibe from unnest(p_vibes) as v(vibe);

  delete from public.product_occasions where product_id = v_id;
  insert into public.product_occasions (product_id, position, label)
  select v_id, (o.ordinality - 1)::int, o.label
  from unnest(p_occasions) with ordinality as o(label, ordinality);

  delete from public.product_badges where product_id = v_id;
  insert into public.product_badges (product_id, position, label)
  select v_id, (b.ordinality - 1)::int, b.label
  from unnest(p_badges) with ordinality as b(label, ordinality);

  delete from public.product_traits where product_id = v_id;
  insert into public.product_traits (product_id, trait, weight)
  select v_id, t.key::public.product_trait, (t.value #>> '{}')::int
  from jsonb_each(coalesce(p_traits, '{}'::jsonb)) as t(key, value)
  where (t.value #>> '{}')::int > 0;
end;
$$;

-- RLS -----------------------------------------------------------------------------
-- Pola yang sama persis dengan lima tabel anak di 0003.

alter table public.product_traits enable row level security;
alter table public.product_media enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array['product_traits', 'product_media']
  loop
    execute format('drop policy if exists %I on public.%I', 'Ikut keterlihatan varian', t);
    execute format($f$
      create policy "Ikut keterlihatan varian" on public.%I
        for select to anon, authenticated
        using (exists (select 1 from public.products p
                        where p.id = %I.product_id and p.is_published))
    $f$, t, t);

    execute format('drop policy if exists %I on public.%I', 'Admin melihat semua', t);
    execute format($f$
      create policy "Admin melihat semua" on public.%I
        for select to authenticated using (public.is_admin())
    $f$, t);

    execute format('drop policy if exists %I on public.%I', 'Admin menulis', t);
    execute format($f$
      create policy "Admin menulis" on public.%I
        for all to authenticated
        using (public.is_admin()) with check (public.is_admin())
    $f$, t);
  end loop;
end $$;

-- Storage -------------------------------------------------------------------------
-- Video ikut diterima. Batas bucket naik ke 10 MB demi video; batas 2 MB untuk
-- foto tetap dijaga Server Action di app/admin/actions.ts.

update storage.buckets
   set file_size_limit = 10485760,
       allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'video/mp4', 'video/webm']
 where id = 'product-photos';

drop policy if exists "Admin mengunggah foto produk" on storage.objects;
create policy "Admin mengunggah foto produk"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-photos' and public.is_admin());

drop policy if exists "Admin mengganti foto produk" on storage.objects;
create policy "Admin mengganti foto produk"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-photos' and public.is_admin())
  with check (bucket_id = 'product-photos' and public.is_admin());

drop policy if exists "Admin menghapus foto produk" on storage.objects;
create policy "Admin menghapus foto produk"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-photos' and public.is_admin());

-- is_admin() --------------------------------------------------------------------
-- Pengunjung anonim tidak pernah melewati policy yang memanggilnya (semuanya
-- `to authenticated`), jadi hak menjalankannya lewat /rest/v1/rpc/is_admin tidak
-- ada gunanya bagi mereka. Ditutup atas saran security advisor Supabase.
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

commit;

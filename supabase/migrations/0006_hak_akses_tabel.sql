-- Hak akses tabel untuk peran API.
--
-- Proyek Supabase lama memberi SELECT/INSERT/UPDATE/DELETE ke `anon` dan
-- `authenticated` secara otomatis untuk setiap tabel baru di skema public, jadi
-- migrasi 0001 sampai 0005 tidak pernah menuliskannya. Proyek baru tidak lagi
-- begitu: tanpa GRANT, PostgREST menjawab "permission denied for table products"
-- dan situs diam-diam jatuh ke katalog cadangan dari seed.
--
-- GRANT hanya membuka pintu tabelnya. Baris mana yang boleh dibaca atau ditulis
-- tetap diputuskan RLS di migrasi sebelumnya, jadi `anon` tetap hanya membaca
-- varian terbit dan tidak bisa menulis apa pun.
--
-- Aman dijalankan berulang.

begin;

grant usage on schema public to anon, authenticated;

grant select on
  public.products,
  public.product_notes,
  public.product_sizes,
  public.product_vibes,
  public.product_occasions,
  public.product_badges,
  public.product_traits,
  public.product_media
to anon, authenticated;

grant insert, update, delete on
  public.products,
  public.product_notes,
  public.product_sizes,
  public.product_vibes,
  public.product_occasions,
  public.product_badges,
  public.product_traits,
  public.product_media
to authenticated;

grant select on public.admin_users to authenticated;

revoke execute on function public.simpan_varian(text, jsonb, jsonb, jsonb, text[], text[], text[], jsonb) from public, anon;
revoke execute on function public.buat_varian(text, text, text, text, jsonb) from public, anon;
grant execute on function public.simpan_varian(text, jsonb, jsonb, jsonb, text[], text[], text[], jsonb) to authenticated;
grant execute on function public.buat_varian(text, text, text, text, jsonb) to authenticated;

commit;

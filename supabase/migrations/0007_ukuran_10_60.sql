-- Ukuran botol yang benar-benar dijual: 10 ml dan 60 ml.
--
-- 30 dan 50 ml beserta harganya adalah angka sementara dari masa situs dibangun.
-- Varian yang masih memakainya dipindah ke harga resmi: 10 ml Rp 40.000 dan
-- 60 ml Rp 135.000.
--
-- Jalankan SETELAH kode yang mengenal ukuran baru terbit. Kode lama hanya
-- mengenal 30 dan 50 ml dan akan gagal menampilkan katalog.
--
-- Aman dijalankan berulang: harga yang sudah diubah lewat panel admin tidak
-- disentuh, karena hanya varian yang masih punya ukuran lama yang diisi.

begin;

alter table public.product_sizes drop constraint if exists product_sizes_ml_known;

with lama as (
  delete from public.product_sizes
  where ml in (30, 50)
  returning product_id
)
insert into public.product_sizes (product_id, ml, price)
select distinct lama.product_id, baru.ml, baru.price
from lama
cross join (values (10, 40000), (60, 135000)) as baru(ml, price)
on conflict (product_id, ml) do nothing;

alter table public.product_sizes
  add constraint product_sizes_ml_known check (ml = any (array[10, 60]));

commit;

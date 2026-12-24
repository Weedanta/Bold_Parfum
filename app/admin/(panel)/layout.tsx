import { requireAdmin } from "@/lib/supabase/auth";
import { AdminShell } from "@/components/admin/admin-shell";

/**
 * Grup (panel): rute admin yang sudah melewati login. Halaman masuk sengaja di
 * luar grup ini, karena menu dan tombol keluar belum punya arti sebelum ada yang
 * masuk.
 *
 * requireAdmin() di sini tidak menggantikan pemeriksaan di tiap halaman. Layout
 * hanya dirender ulang saat pohonnya berubah, jadi ia bukan tempat menaruh
 * satu-satunya penjaga.
 */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  return <AdminShell email={session.email}>{children}</AdminShell>;
}

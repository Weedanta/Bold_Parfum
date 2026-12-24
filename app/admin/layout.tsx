import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Admin",
  // Panel internal, tidak ada gunanya muncul di hasil pencarian.
  robots: { index: false, follow: false },
};

/**
 * Cangkang terluar panel admin.
 *
 * Kelas `admin` mengganti token warna ke versi terang (lihat app/globals.css).
 * Kerangka sebenarnya ada satu tingkat di bawah: rute di balik login memakai
 * AdminShell lewat (panel)/layout.tsx, sedangkan /admin/masuk berdiri sendiri.
 *
 * Suspense-nya ada karena dengan Cache Components aktif, pembacaan cookie hanya
 * boleh terjadi saat ada permintaan. Pemeriksaan admin sendiri ada di
 * requireAdmin(), jadi ia ikut berada di dalam batas ini.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin flex min-h-svh flex-1 flex-col">
      <Suspense
        fallback={
          <p role="status" className="shell py-12 text-sm text-muted">
            Memuat…
          </p>
        }
      >
        {children}
      </Suspense>
    </div>
  );
}

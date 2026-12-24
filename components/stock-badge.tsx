import { STOCK_LABELS, type Stock } from "@/lib/products";
import { Badge } from "@/components/ui/badge";

/**
 * Penanda ketersediaan. Tidak menggambar apa pun saat varian tersedia: kalau
 * keadaan normal ikut berlencana, dua keadaan lain kehilangan bobotnya.
 */
export function StockBadge({ stock, className }: { stock: Stock; className?: string }) {
  if (stock === "tersedia") return null;
  return (
    <Badge variant={stock === "preorder" ? "solid" : "dark"} className={className}>
      {STOCK_LABELS[stock]}
    </Badge>
  );
}

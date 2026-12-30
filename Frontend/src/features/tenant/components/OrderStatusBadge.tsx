import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "../mock/types";

type Props = Readonly<{ status: OrderStatus }>;

const LABEL: Record<OrderStatus, string> = {
  MENUNGGU_PEMBAYARAN: "Menunggu Pembayaran",
  MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
  DIKONFIRMASI: "Diproses",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

// Kelas warna tambahan untuk menimpa varian bawaan Badge
const TONE: Record<OrderStatus, string> = {
  MENUNGGU_PEMBAYARAN: "bg-secondary/15 text-foreground border-transparent",
  MENUNGGU_KONFIRMASI: "bg-primary/15 text-primary border-transparent",
  DIKONFIRMASI: "bg-primary/10 text-primary border-transparent",
  SELESAI: "bg-muted text-muted-foreground border-transparent",
  DIBATALKAN: "bg-destructive/10 text-destructive border-transparent",
};

export default function OrderStatusBadge({ status }: Props) {
  return (
    <Badge
      variant="secondary"
      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE[status]}`}>
      {LABEL[status]}
    </Badge>
  );
}

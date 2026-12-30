import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "../components/EmptyState";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { useTenantOrders } from "../mock/tenant-orders-store";
import type { OrderStatus } from "../mock/types";

type Filter = "ALL" | OrderStatus;

const FILTERS: ReadonlyArray<{ value: Filter; label: string }> = [
  { value: "ALL", label: "Semua" },
  { value: "MENUNGGU_KONFIRMASI", label: "Perlu Konfirmasi" },
  { value: "MENUNGGU_PEMBAYARAN", label: "Menunggu Bayar" },
  { value: "DIKONFIRMASI", label: "Diproses" },
  { value: "SELESAI", label: "Selesai" },
  { value: "DIBATALKAN", label: "Dibatalkan" },
];

export default function OrdersPage() {
  const orders = useTenantOrders((s) => s.orders);
  const [filter, setFilter] = useState<Filter>("ALL");
  const filtered =
    filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f.value}
            type="button"
            size="sm"
            variant={filter === f.value ? "default" : "outline"}
            onClick={() => setFilter(f.value)}>
            {f.label}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada pesanan"
          description="Belum ada pesanan pada filter ini."
        />
      ) : (
        <Card className="gap-0 py-0">
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {filtered.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/tenant/orders/${o.id}`}
                    className="flex items-start justify-between gap-3 p-3 hover:bg-muted/50">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{o.orderNo}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {o.propertyName} · {o.roomName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {o.checkIn} → {o.checkOut} · {o.guestName}
                      </p>
                    </div>
                    <div className="text-right">
                      <OrderStatusBadge status={o.status} />
                      <p className="mt-1 text-xs font-semibold text-primary">
                        Rp {o.total.toLocaleString("id-ID")}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

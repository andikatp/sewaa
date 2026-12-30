import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { useTenantOrders } from "../mock/tenant-orders-store";
import type { OrderStatus } from "../mock/types";

type PendingAction = null | "confirm" | "reject" | "cancel";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const order = useTenantOrders((s) => s.orders.find((o) => o.id === id));
  const updateStatus = useTenantOrders((s) => s.updateOrderStatus);
  const [pending, setPending] = useState<PendingAction>(null);

  if (!order) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" render={<Link to="/tenant/orders" />}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali
        </Button>
        <EmptyState
          title="Pesanan tidak ditemukan"
          description="Pesanan mungkin sudah dihapus atau tautan tidak valid."
        />
      </div>
    );
  }

  const doAction = (next: OrderStatus, message: string) => {
    updateStatus(order.id, next);
    toast.success(message);
    setPending(null);
  };

  const canConfirm = order.status === "MENUNGGU_KONFIRMASI";
  const canCancel =
    order.status === "MENUNGGU_PEMBAYARAN" ||
    order.status === "MENUNGGU_KONFIRMASI";

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" render={<Link to="/tenant/orders" />}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali
      </Button>

      <Card className="gap-3 py-4">
        <CardContent className="space-y-3 px-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-muted-foreground">No. Pesanan</p>
              <p className="text-lg font-bold">{order.orderNo}</p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <Separator />

          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Properti</dt>
              <dd className="font-medium">{order.propertyName}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Kamar</dt>
              <dd className="font-medium">{order.roomName}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Tamu</dt>
              <dd className="font-medium">
                {order.guestName} ({order.guests} orang)
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Email</dt>
              <dd className="break-all font-medium">{order.guestEmail}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Check-in</dt>
              <dd className="font-medium">{order.checkIn}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Check-out</dt>
              <dd className="font-medium">{order.checkOut}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Total</dt>
              <dd className="text-lg font-bold text-primary">
                Rp {order.total.toLocaleString("id-ID")}
              </dd>
            </div>
          </dl>

          {order.paymentProof && (
            <>
              <Separator />
              <div>
                <p className="mb-2 text-xs text-muted-foreground">
                  Bukti pembayaran
                </p>
                <img
                  src={order.paymentProof}
                  alt="Bukti pembayaran"
                  className="w-full max-w-md rounded-lg border border-border"
                />
              </div>
            </>
          )}

          {!order.paymentProof && order.status === "MENUNGGU_PEMBAYARAN" && (
            <>
              <Separator />
              <p className="text-sm text-muted-foreground">
                Penyewa belum mengunggah bukti pembayaran.
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {(canConfirm || canCancel) && (
        <div className="flex flex-wrap gap-2">
          {canConfirm && (
            <>
              <Button type="button" onClick={() => setPending("confirm")}>
                Konfirmasi Pembayaran
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPending("reject")}>
                Tolak Pembayaran
              </Button>
            </>
          )}
          {canCancel && (
            <Button
              type="button"
              variant="destructive"
              onClick={() => setPending("cancel")}>
              Batalkan Pesanan
            </Button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={pending === "confirm"}
        title="Konfirmasi pembayaran?"
        description="Status pesanan akan menjadi Diproses. Penyewa akan menerima notifikasi dan detail pemesanan via email."
        confirmLabel="Konfirmasi"
        onConfirm={() => doAction("DIKONFIRMASI", "Pembayaran dikonfirmasi.")}
        onCancel={() => setPending(null)}
      />

      <ConfirmDialog
        open={pending === "reject"}
        title="Tolak pembayaran?"
        description="Status pesanan kembali ke Menunggu Pembayaran. Penyewa perlu mengunggah bukti yang benar."
        confirmLabel="Tolak"
        destructive
        onConfirm={() => doAction("MENUNGGU_PEMBAYARAN", "Pembayaran ditolak.")}
        onCancel={() => setPending(null)}
      />

      <ConfirmDialog
        open={pending === "cancel"}
        title="Batalkan pesanan?"
        description="Pesanan akan dibatalkan dan tidak dapat dilanjutkan."
        confirmLabel="Batalkan Pesanan"
        destructive
        onConfirm={() => doAction("DIBATALKAN", "Pesanan dibatalkan.")}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}

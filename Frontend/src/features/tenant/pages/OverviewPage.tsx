import { Link } from "react-router-dom";
import {
  ArrowRight,
  BedDouble,
  Building2,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "../components/EmptyState";
import OrderStatusBadge from "../components/OrderStatusBadge";
import StatCard from "../components/StatCard";
import TenantSection from "../components/TenantSection";
import { MOCK_TENANT_PROPERTIES } from "../mock/tenant-mock";
import { useTenantOrders } from "../mock/tenant-orders-store";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function formatRupiah(n: number): string {
  return `Rp ${n.toLocaleString("id-ID")}`;
}

export default function OverviewPage() {
  const orders = useTenantOrders((s) => s.orders);

  const paidOrders = orders.filter(
    (o) => o.status === "DIKONFIRMASI" || o.status === "SELESAI",
  );
  const revenue = paidOrders.reduce((acc, o) => acc + o.total, 0);

  const pendingConfirmation = orders.filter(
    (o) => o.status === "MENUNGGU_KONFIRMASI",
  );
  const pendingPayment = orders.filter(
    (o) => o.status === "MENUNGGU_PEMBAYARAN",
  ).length;
  const needsAction = pendingConfirmation.slice(0, 5);

  const properties = MOCK_TENANT_PROPERTIES.length;
  const rooms = MOCK_TENANT_PROPERTIES.reduce(
    (acc, p) => acc + p.rooms.length,
    0,
  );

  const latestMonth = paidOrders
    .map((o) => o.checkIn.slice(0, 7))
    .sort()
    .at(-1);
  const monthCaption = latestMonth
    ? `${MONTHS[Number(latestMonth.slice(5, 7)) - 1]} ${latestMonth.slice(0, 4)}`
    : "—";

  return (
    <div className="space-y-6">
      {/* Baris 1 — Pendapatan + antrean */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card className="gap-0 border-primary/20 bg-primary/5 py-4">
          <CardContent className="px-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" aria-hidden="true" />
              <p className="text-xs font-medium text-primary">
                Total pendapatan
              </p>
            </div>
            <p className="mt-2 text-3xl font-extrabold tabular-nums text-primary">
              {formatRupiah(revenue)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {paidOrders.length} transaksi · {monthCaption}
            </p>
          </CardContent>
        </Card>

        <StatCard
          label="Menunggu konfirmasi"
          value={pendingConfirmation.length}
          hint="Pembayaran menunggu tinjauan"
          tone="amber"
        />

        <StatCard
          label="Menunggu pembayaran"
          value={pendingPayment}
          hint="Belum ada bukti bayar"
        />
      </div>

      {/* Baris 2 — Ringkasan inventaris */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <Building2 className="size-4" aria-hidden="true" />
          <span>
            <span className="font-semibold text-foreground">{properties}</span>{" "}
            properti
          </span>
        </span>
        <span className="inline-flex items-center gap-2">
          <BedDouble className="size-4" aria-hidden="true" />
          <span>
            <span className="font-semibold text-foreground">{rooms}</span> kamar
          </span>
        </span>
      </div>

      {/* Baris 3 — Daftar tindakan */}
      <TenantSection
        title="Perlu tindakan"
        description="Konfirmasi pembayaran yang masuk agar pesanan bisa diproses.">
        {needsAction.length === 0 ? (
          <EmptyState
            title="Tidak ada pesanan menunggu"
            description="Semua pesanan sudah ditangani."
          />
        ) : (
          <>
            <ul className="divide-y divide-border">
              {needsAction.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/tenant/orders/${o.id}`}
                    className="group flex items-center gap-4 rounded-lg px-3 py-4 transition-colors hover:bg-muted/50">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono text-sm font-semibold">
                          {o.orderNo}
                        </p>
                        <OrderStatusBadge status={o.status} />
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {o.guestName} · {o.propertyName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Check-in {formatDate(o.checkIn)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums text-primary">
                          {formatRupiah(o.total)}
                        </p>
                        <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">
                          Total
                        </p>
                      </div>
                      <ChevronRight
                        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            <Separator className="my-3" />

            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
                render={<Link to="/tenant/orders" />}>
                Lihat semua pesanan
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </>
        )}
      </TenantSection>
    </div>
  );
}

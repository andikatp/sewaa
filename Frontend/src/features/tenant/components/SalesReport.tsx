import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import StatCard from "./StatCard";
import TenantSection from "./TenantSection";
import { useTenantOrders } from "../mock/tenant-orders-store";

type View = "PROPERTY" | "TRANSACTION" | "USER";
type SortKey = "DATE" | "TOTAL";

const PAID = new Set(["DIKONFIRMASI", "SELESAI"]);

const VIEW_LABEL: Record<View, string> = {
  PROPERTY: "Per Properti",
  TRANSACTION: "Per Transaksi",
  USER: "Per Tamu",
};

function formatMonth(m: string): string {
  const [y, mo] = m.split("-");
  const names = [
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
  ];
  return `${names[Number(mo) - 1]} ${y}`;
}

export default function SalesReport() {
  const orders = useTenantOrders((s) => s.orders);
  const [view, setView] = useState<View>("PROPERTY");
  const [sort, setSort] = useState<SortKey>("TOTAL");
  const [month, setMonth] = useState("ALL");

  const months = useMemo(
  () =>
    Array.from(new Set(orders.map((o) => o.checkIn.slice(0, 7)))).sort(
      (a, b) => b.localeCompare(a),
    ),
  [orders],
);

  const paid = useMemo(
    () =>
      orders
        .filter((o) => PAID.has(o.status))
        .filter((o) => month === "ALL" || o.checkIn.startsWith(month)),
    [orders, month],
  );

  const total = paid.reduce((a, o) => a + o.total, 0);
  const avg = paid.length > 0 ? total / paid.length : 0;

  const rows = useMemo(() => {
    if (view === "TRANSACTION") {
      return [...paid]
        .sort((a, b) =>
          sort === "TOTAL"
            ? b.total - a.total
            : b.checkIn.localeCompare(a.checkIn),
        )
        .map((o) => ({
          key: o.id,
          label: o.orderNo,
          sub: `${o.checkIn} · ${o.guestName}`,
          count: 1,
          total: o.total,
        }));
    }

    const groups = new Map<
      string,
      { label: string; sub: string; count: number; total: number; last: string }
    >();

    for (const o of paid) {
      const key = view === "PROPERTY" ? o.propertyId : o.guestEmail;
      const existing = groups.get(key) ?? {
        label: view === "PROPERTY" ? o.propertyName : o.guestName,
        sub: view === "PROPERTY" ? "" : o.guestEmail,
        count: 0,
        total: 0,
        last: "",
      };
      existing.count += 1;
      existing.total += o.total;
      if (o.checkIn > existing.last) existing.last = o.checkIn;
      groups.set(key, existing);
    }

    return [...groups.entries()]
      .map(([key, g]) => ({
        key,
        label: g.label,
        sub: g.sub,
        count: g.count,
        total: g.total,
        last: g.last,
      }))
      .sort((a, b) =>
        sort === "TOTAL" ? b.total - a.total : b.last.localeCompare(a.last),
      )
      .map(({ key, label, sub, count, total }) => ({
        key,
        label,
        sub,
        count,
        total,
      }));
  }, [paid, view, sort]);

  return (
    <TenantSection
      title="Laporan penjualan"
      description="Hanya transaksi berstatus Diproses atau Selesai yang dihitung.">
      <div className="mb-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={month === "ALL" ? "default" : "outline"}
          onClick={() => setMonth("ALL")}>
          Semua
        </Button>
        {months.map((m) => (
          <Button
            key={m}
            size="sm"
            variant={month === m ? "default" : "outline"}
            onClick={() => setMonth(m)}>
            {formatMonth(m)}
          </Button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {(Object.keys(VIEW_LABEL) as View[]).map((v) => (
          <Button
            key={v}
            size="sm"
            variant={view === v ? "default" : "outline"}
            onClick={() => setView(v)}>
            {VIEW_LABEL[v]}
          </Button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={sort === "TOTAL" ? "default" : "outline"}
          onClick={() => setSort("TOTAL")}>
          Urut Total
        </Button>
        <Button
          size="sm"
          variant={sort === "DATE" ? "default" : "outline"}
          onClick={() => setSort("DATE")}>
          Urut Tanggal
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Pendapatan"
          value={`Rp ${total.toLocaleString("id-ID")}`}
          tone="primary"
        />
        <StatCard label="Transaksi" value={paid.length} />
        <StatCard
          label="Rata-rata"
          value={`Rp ${Math.round(avg).toLocaleString("id-ID")}`}
        />
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Tidak ada data pada filter ini.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((r) => (
            <li
              key={r.key}
              className="flex items-start justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{r.label}</p>
                {r.sub && (
                  <p className="truncate text-xs text-muted-foreground">
                    {r.sub}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-primary">
                  Rp {r.total.toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {r.count} transaksi
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </TenantSection>
  );
}

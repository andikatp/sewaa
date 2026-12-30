import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import AvailabilityCalendar from "../components/AvailabilityCalendar";
import EmptyState from "../components/EmptyState";
import TenantSection from "../components/TenantSection";
import {
  MOCK_TENANT_BLOCKED,
  MOCK_TENANT_PEAK_RATES,
  MOCK_TENANT_PROPERTIES,
} from "../mock/tenant-mock";

export default function AvailabilityPage() {
  const [propertyId, setPropertyId] = useState(
    MOCK_TENANT_PROPERTIES[0]?.id ?? "",
  );
  const property = MOCK_TENANT_PROPERTIES.find((p) => p.id === propertyId);
  const [roomId, setRoomId] = useState(property?.rooms[0]?.id ?? "");
  const room = property?.rooms.find((r) => r.id === roomId);

  if (MOCK_TENANT_PROPERTIES.length === 0) {
    return (
      <EmptyState
        title="Belum ada properti"
        description="Tambahkan properti untuk mengatur ketersediaan."
      />
    );
  }

  const blockedDates = MOCK_TENANT_BLOCKED[roomId] ?? [];
  const peakRates = MOCK_TENANT_PEAK_RATES.filter((r) => r.roomId === roomId);

  const onPropertyChange = (id: string) => {
    setPropertyId(id);
    const p = MOCK_TENANT_PROPERTIES.find((p) => p.id === id);
    setRoomId(p?.rooms[0]?.id ?? "");
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="avail-property">Properti</Label>
          <select
            id="avail-property"
            value={propertyId}
            onChange={(e) => onPropertyChange(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-border bg-card px-3 text-sm">
            {MOCK_TENANT_PROPERTIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="avail-room">Kamar</Label>
          <select
            id="avail-room"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-border bg-card px-3 text-sm">
            {(property?.rooms ?? []).map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {room && (
        <>
          <TenantSection
            title="Kalender ketersediaan"
            description={`${room.name} · Rp ${room.price.toLocaleString("id-ID")}/malam`}>
            <div className="mb-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-full bg-destructive/30"
                  aria-hidden="true"
                />
                <span>Diblokir</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-3 rounded-full bg-secondary/50"
                  aria-hidden="true"
                />
                <span>Peak rate</span>
              </span>
            </div>
            <AvailabilityCalendar
              blockedDates={blockedDates}
              peakRates={peakRates}
            />
          </TenantSection>

          <TenantSection
            title="Aturan peak rate"
            description="Kenaikan harga pada tanggal tertentu.">
            {peakRates.length === 0 ? (
              <EmptyState
                title="Belum ada aturan"
                description="Aturan peak rate akan tampil di sini."
              />
            ) : (
              <ul className="divide-y divide-border">
                {peakRates.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-2 py-2 text-sm">
                    <div>
                      <p className="font-medium">
                        {r.startDate} → {r.endDate}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {r.type === "PERCENTAGE"
                          ? `+${r.value}%`
                          : `+Rp ${r.value.toLocaleString("id-ID")}`}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {r.type === "PERCENTAGE" ? "%" : "Rp"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </TenantSection>
        </>
      )}
    </div>
  );
}

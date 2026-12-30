import { useState } from "react";
import { Label } from "@/components/ui/label";
import AvailabilityCalendar from "../components/AvailabilityCalendar";
import SalesReport from "../components/SalesReport";
import TenantSection from "../components/TenantSection";
import {
  MOCK_TENANT_BLOCKED,
  MOCK_TENANT_PEAK_RATES,
  MOCK_TENANT_PROPERTIES,
} from "../mock/tenant-mock";

export default function ReportsPage() {
  const [propertyId, setPropertyId] = useState(
    MOCK_TENANT_PROPERTIES[0]?.id ?? "",
  );
  const property = MOCK_TENANT_PROPERTIES.find((p) => p.id === propertyId);
  const [roomId, setRoomId] = useState(property?.rooms[0]?.id ?? "");
  const room = property?.rooms.find((r) => r.id === roomId);

  const blockedDates = MOCK_TENANT_BLOCKED[roomId] ?? [];
  const peakRates = MOCK_TENANT_PEAK_RATES.filter((r) => r.roomId === roomId);

  const onPropertyChange = (id: string) => {
    setPropertyId(id);
    const p = MOCK_TENANT_PROPERTIES.find((p) => p.id === id);
    setRoomId(p?.rooms[0]?.id ?? "");
  };

  return (
    <div className="space-y-4">
      <SalesReport />

      {MOCK_TENANT_PROPERTIES.length > 0 && (
        <TenantSection
          title="Laporan ketersediaan"
          description="Status ketersediaan kamar dalam bentuk kalender.">
          <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="report-property">Properti</Label>
              <select
                id="report-property"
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
              <Label htmlFor="report-room">Kamar</Label>
              <select
                id="report-room"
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
            <AvailabilityCalendar
              blockedDates={blockedDates}
              peakRates={peakRates}
            />
          )}
        </TenantSection>
      )}
    </div>
  );
}

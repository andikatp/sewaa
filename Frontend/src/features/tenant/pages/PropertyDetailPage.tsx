import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import EmptyState from "../components/EmptyState";
import TenantSection from "../components/TenantSection";
import { MOCK_TENANT_PROPERTIES } from "../mock/tenant-mock";
import type { TenantRoom } from "../mock/types";

function RoomCard({ room }: Readonly<{ room: TenantRoom }>) {
  return (
    <Card className="gap-0 py-3">
      <CardContent className="space-y-1.5 px-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold">{room.name}</h3>
          <Badge variant="secondary" className="gap-1">
            <Users className="size-3" aria-hidden="true" />
            {room.capacity} tamu
          </Badge>
        </div>
        {room.description && (
          <p className="text-xs text-muted-foreground">{room.description}</p>
        )}
        <p className="text-sm font-bold text-primary">
          Rp {room.price.toLocaleString("id-ID")}
          <span className="text-xs font-normal text-muted-foreground">
            {" "}
            /malam
          </span>
        </p>
      </CardContent>
    </Card>
  );
}

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const property = MOCK_TENANT_PROPERTIES.find((p) => p.id === id);

  if (!property) {
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          render={<Link to="/tenant/properties" />}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali
        </Button>
        <EmptyState
          title="Properti tidak ditemukan"
          description="Properti mungkin sudah dihapus atau tautan tidak valid."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button
        variant="ghost"
        size="sm"
        render={<Link to="/tenant/properties" />}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali ke daftar
      </Button>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="aspect-video bg-muted">
          {property.picture ? (
            <img
              src={property.picture}
              alt={property.name}
              className="size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center text-xs text-muted-foreground">
              Belum ada foto
            </div>
          )}
        </div>
        <div className="space-y-1.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <h1 className="text-lg font-extrabold">{property.name}</h1>
            <Badge variant="outline">{property.category}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{property.city}</p>
          <Separator className="my-2" />
          <p className="text-sm">{property.description}</p>
        </div>
      </div>

      <TenantSection
        title="Kamar"
        description={`${property.rooms.length} kamar tersedia`}>
        {property.rooms.length === 0 ? (
          <EmptyState
            title="Belum ada kamar"
            description="Tambahkan kamar untuk properti ini."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {property.rooms.map((r) => (
              <RoomCard key={r.id} room={r} />
            ))}
          </div>
        )}
      </TenantSection>
    </div>
  );
}

import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { TenantProperty } from "../mock/types";

type Props = Readonly<{
  property: TenantProperty;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}>;

export default function PropertyCard({ property, onEdit, onDelete }: Props) {
  const minPrice =
    property.rooms.length > 0
      ? Math.min(...property.rooms.map((r) => r.price))
      : 0;

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="aspect-video overflow-hidden bg-muted">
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

      <CardContent className="p-3">
        <h3 className="truncate text-sm font-semibold">{property.name}</h3>
        <p className="text-xs text-muted-foreground">
          {property.category} · {property.city}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {property.rooms.length} kamar
          {minPrice > 0 && (
            <>
              {" · mulai "}
              <span className="font-semibold text-primary">
                Rp {minPrice.toLocaleString("id-ID")}
              </span>
            </>
          )}
        </p>

        <div className="mt-3 flex items-center gap-2">
          <Link
            to={`/tenant/properties/${property.id}`}
            className="flex-1 rounded-md border border-border py-1.5 text-center text-xs font-medium hover:bg-muted">
            Kelola kamar
          </Link>
          {onEdit && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Ubah ${property.name}`}
              onClick={() => onEdit(property.id)}>
              <Pencil className="size-4" aria-hidden="true" />
            </Button>
          )}
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Hapus ${property.name}`}
              onClick={() => onDelete(property.id)}>
              <Trash2 className="size-4 text-destructive" aria-hidden="true" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

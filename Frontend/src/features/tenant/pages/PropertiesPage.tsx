import { useState } from "react";
import { Button } from "@/components/ui/button";
import EmptyState from "../components/EmptyState";
import PropertyCard from "../components/PropertyCard";
import { MOCK_TENANT_PROPERTIES } from "../mock/tenant-mock";
import { CATEGORIES, type CategoryName } from "../mock/types";

type Filter = "ALL" | CategoryName;

export default function PropertiesPage() {
  const [filter, setFilter] = useState<Filter>("ALL");

  const filtered =
    filter === "ALL"
      ? MOCK_TENANT_PROPERTIES
      : MOCK_TENANT_PROPERTIES.filter((p) => p.category === filter);

  if (MOCK_TENANT_PROPERTIES.length === 0) {
    return (
      <EmptyState
        title="Belum ada properti"
        description="Tambahkan properti pertama Anda untuk mulai menyewakan."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={filter === "ALL" ? "default" : "outline"}
          onClick={() => setFilter("ALL")}>
          Semua
        </Button>
        {CATEGORIES.map((c) => (
          <Button
            key={c}
            type="button"
            size="sm"
            variant={filter === c ? "default" : "outline"}
            onClick={() => setFilter(c)}>
            {c}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada properti"
          description={`Belum ada properti kategori ${filter}.`}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}

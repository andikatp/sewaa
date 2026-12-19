import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Property } from "@/mocks/properties";
import {
  fetchPage,
  LIMIT,
  type Meta,
} from "@/features/properties/services/propertyApi";

function PropertyCarousel() {
  const [items, setItems] = useState<Property[]>([]);
  const [meta, setMeta] = useState<Meta>();
  const [loading, setLoading] = useState(true);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const c = new AbortController();
    fetchPage(1, c.signal)
      .then((res) => {
        setItems(res.data);
        setMeta(res.meta);
      })
      .catch(() => {})
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, []);

  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => setShown(true), 50);
    return () => clearTimeout(t);
  }, [loading]);

  return (
    <section className="py-8">
      <div className="px-4">
        <h2 className="text-xl font-bold">Penginapan populer</h2>
        <p className="mb-5 mt-1 text-sm text-muted-foreground">
          {meta ? `${meta.total} properti tersedia` : "Memuat..."}
        </p>
      </div>

      {loading && (
        <div className="flex gap-4 overflow-hidden px-4">
          {Array.from({ length: LIMIT }, (_, i) => (
            <Skeleton
              key={i}
              className="h-64 w-[78%] shrink-0 rounded-xl bg-border"
            />
          ))}
        </div>
      )}

      {!loading && items.length > 0 && (
        <Carousel opts={{ align: "start" }}>
          <CarouselContent className="ml-0 pb-2">
            {items.map((p, i) => (
              <CarouselItem
                key={p.id}
                className={cn(
                  "basis-[78%] pl-4",
                  i === items.length - 1 && "pr-4",
                )}>
                <Link
                  to={`/properties/${p.id}`}
                  style={{ transitionDelay: `${i * 80}ms` }}
                  className={cn(
                    "group block transition-[opacity,transform] duration-500",
                    shown
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0",
                  )}>
                  <Card className="gap-0 overflow-hidden py-0">
                    <div className="aspect-video overflow-hidden bg-muted">
                      {p.picture ? (
                        <img
                          src={p.picture}
                          alt={p.name}
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-500 group-active:scale-105"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
                          No image
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="line-clamp-1 font-semibold">{p.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {p.city}
                      </p>
                      <p className="mt-3 font-bold text-primary">
                        Rp {p.minPrice.toLocaleString("id-ID")}
                        <span className="text-xs font-normal text-muted-foreground">
                          {" "}
                          /malam
                        </span>
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      )}

      {!loading && items.length === 0 && (
        <p className="px-4 py-10 text-center text-muted-foreground">
          Belum ada properti tersedia.
        </p>
      )}
    </section>
  );
}

export default PropertyCarousel;
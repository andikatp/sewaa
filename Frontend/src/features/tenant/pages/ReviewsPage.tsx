import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import EmptyState from "../components/EmptyState";
import { MOCK_TENANT_REVIEWS } from "../mock/tenant-mock";

export default function ReviewsPage() {
  if (MOCK_TENANT_REVIEWS.length === 0) {
    return (
      <EmptyState
        title="Belum ada ulasan"
        description="Ulasan dari tamu yang selesai menginap akan muncul di sini."
      />
    );
  }

  return (
    <div className="space-y-4">
      {MOCK_TENANT_REVIEWS.map((r) => (
        <Card key={r.id} className="gap-3 py-4">
          <CardContent className="space-y-2 px-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">{r.guestName}</p>
                <p className="text-xs text-muted-foreground">
                  {r.propertyName} · {r.roomName}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {r.createdAt.slice(0, 10)}
              </p>
            </div>
            <p className="text-sm">{r.comment}</p>
            {r.reply && (
              <>
                <Separator />
                <div className="rounded-md bg-primary/5 p-3">
                  <p className="text-xs font-semibold text-primary">
                    Balasan Anda
                  </p>
                  <p className="mt-1 text-sm">{r.reply}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

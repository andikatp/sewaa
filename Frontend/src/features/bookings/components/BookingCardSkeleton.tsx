import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function BookingCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex flex-col gap-3">
        <Skeleton className="w-full rounded-lg h-36" />

        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 space-y-1.5">
            <Skeleton className="w-2/3 h-5" />
            <Skeleton className="w-1/2 h-3" />
          </div>
          <Skeleton className="w-24 h-5 rounded-full" />
        </div>

        <div className="space-y-1">
          <Skeleton className="w-4/5 h-3" />
          <Skeleton className="w-2/5 h-3" />
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <Skeleton className="w-32 h-5" />
          <Skeleton className="w-24 h-3" />
        </div>

        <div className="flex gap-2 pt-1">
          <Skeleton className="h-8 rounded-full w-36" />
          <Skeleton className="w-20 h-8 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

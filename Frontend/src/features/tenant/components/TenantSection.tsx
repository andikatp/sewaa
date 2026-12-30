import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Props = Readonly<{
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}>;

export default function TenantSection({
  title,
  description,
  action,
  children,
}: Props) {
  return (
    <Card className="gap-3 py-4">
      <CardHeader className="flex flex-row items-start justify-between gap-2 px-4">
        <div className="min-w-0">
          <CardTitle className="text-base font-bold">{title}</CardTitle>
          {description && (
            <CardDescription className="mt-0.5 text-sm">
              {description}
            </CardDescription>
          )}
        </div>
        {action}
      </CardHeader>
      <CardContent className="px-4">{children}</CardContent>
    </Card>
  );
}

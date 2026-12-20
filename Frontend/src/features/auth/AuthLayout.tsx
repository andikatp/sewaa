import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  children: ReactNode;
};

export default function AuthLayout({ title, subtitle, footer, children }: Props) {
  return (
    <main className="flex min-h-[calc(100svh-3.5rem)] flex-col justify-center px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <Card className="py-0">
          <CardContent className="p-5">{children}</CardContent>
        </Card>
        {footer && (
          <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
        )}
      </div>
    </main>
  );
}

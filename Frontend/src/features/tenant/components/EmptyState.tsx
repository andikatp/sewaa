import type { ReactNode } from "react";

type Props = Readonly<{
  title: string;
  description?: string;
  action?: ReactNode;
}>;

export default function EmptyState({ title, description, action }: Props) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-background/50 px-4 py-10 text-center">
      <p className="font-semibold">{title}</p>
      {description && (
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

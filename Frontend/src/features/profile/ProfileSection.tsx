import type { ReactNode } from "react";

type Props = Readonly<{
  title: string;
  description?: string;
  children?: ReactNode;
}>;

export default function ProfileSection({
  title,
  description,
  children,
}: Props) {
  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="text-base font-bold">{title}</h2>
        {description && (
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

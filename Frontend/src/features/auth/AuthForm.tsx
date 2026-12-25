import type { FormEventHandler, ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Props = Readonly<{
  isSubmitting: boolean;
  serverError?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  submitLabel: string;
  submittingLabel?: string;
  children: ReactNode;
}>;

export default function AuthForm({
  isSubmitting,
  serverError,
  onSubmit,
  submitLabel,
  submittingLabel = "Memproses...",
  children,
}: Props) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {children}

      {serverError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="h-11 w-full">
        {isSubmitting ? submittingLabel : submitLabel}
      </Button>
    </form>
  );
}

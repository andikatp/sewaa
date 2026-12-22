import type { FormEventHandler, ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Props = Readonly<{
  submitLabel: string;
  submittingLabel?: string;
  isSubmitting: boolean;
  serverError?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}>;

export default function AuthForm({
  submitLabel,
  submittingLabel = "Memproses...",
  isSubmitting,
  serverError,
  onSubmit,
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

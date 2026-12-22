import { useState } from "react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthForm from "./AuthForm";
import FieldError from "./FieldError";
import { useAuthForm } from "./useAuthForm";

const schema = z.object({ email: z.email("Format email tidak valid") });
type FormValues = z.infer<typeof schema>;

type Props = Readonly<{
  request: (email: string) => Promise<unknown>;
  submitLabel: string;
  successMessage: string;
}>;

export default function EmailRequestForm({
  request,
  submitLabel,
  successMessage,
}: Props) {
  const [sent, setSent] = useState(false);
  const { form, serverError, submit } = useAuthForm<FormValues>({
    schema,
    defaultValues: { email: "" },
    onSubmit: async (v) => {
      await request(v.email.toLowerCase());
      setSent(true);
    },
  });

  if (sent) {
    return (
      <output className="block rounded-lg bg-primary/10 px-3 py-2 text-sm">
        {successMessage}
      </output>
    );
  }

  const { errors, isSubmitting } = form.formState;

  return (
    <AuthForm
      isSubmitting={isSubmitting}
      serverError={serverError}
      onSubmit={submit}
      submitLabel={submitLabel}
      submittingLabel="Mengirim...">
      <div className="space-y-1.5">
        <Label htmlFor="request-email">Email</Label>
        <Input
          id="request-email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          className="h-11"
          aria-invalid={!!errors.email}
          {...form.register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>
    </AuthForm>
  );
}

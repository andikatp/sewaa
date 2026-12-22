import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthForm from "./AuthForm";
import FieldError from "./FieldError";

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
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const submit = async (v: FormValues) => {
    setServerError("");
    try {
      await request(v.email.toLowerCase());
      setSent(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    }
  };

  if (sent) {
    return (
      <p role="status" className="rounded-lg bg-primary/10 px-3 py-2 text-sm">
        {successMessage}
      </p>
    );
  }

  return (
    <AuthForm
      submitLabel={submitLabel}
      submittingLabel="Mengirim..."
      isSubmitting={isSubmitting}
      serverError={serverError}
      onSubmit={handleSubmit(submit)}>
      <div className="space-y-1.5">
        <Label htmlFor="request-email">Email</Label>
        <Input
          id="request-email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          className="h-11"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>
    </AuthForm>
  );
}

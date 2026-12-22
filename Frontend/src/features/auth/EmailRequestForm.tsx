import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({ email: z.email("Format email tidak valid") });
type FormValues = z.infer<typeof schema>;

type Props = {
  request: (email: string) => Promise<unknown>;
  submitLabel: string;
  successMessage: string;
};

export default function EmailRequestForm({ request, submitLabel, successMessage }: Props) {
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

  return sent ? (
    <p role="status" className="rounded-lg bg-primary/10 px-3 py-2 text-sm">
      {successMessage}
    </p>
  ) : (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="request-email">Email</Label>
        <Input
          id="request-email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          className="h-11"
          {...register("email")}
        />
        {errors.email && (
          <p role="alert" className="text-xs text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>
      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="h-11 w-full">
        {isSubmitting ? "Mengirim..." : submitLabel}
      </Button>
    </form>
  );
}

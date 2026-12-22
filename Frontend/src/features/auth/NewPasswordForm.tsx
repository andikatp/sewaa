import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import PasswordInput from "./PasswordInput";

const schema = z
  .object({
    password: z.string().min(8, "Password minimal 8 karakter"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    error: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });
type FormValues = z.infer<typeof schema>;

const FIELDS = [
  { name: "password", label: "Password baru" },
  { name: "confirmPassword", label: "Konfirmasi password" },
] as const;

type Props = {
  submitLabel: string;
  onSubmit: (password: string) => Promise<void>;
};

export default function NewPasswordForm({ submitLabel, onSubmit }: Props) {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const submit = async (v: FormValues) => {
    setServerError("");
    try {
      await onSubmit(v.password);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      {FIELDS.map((f) => (
        <div key={f.name} className="space-y-1.5">
          <Label htmlFor={f.name}>{f.label}</Label>
          <PasswordInput
            id={f.name}
            autoComplete="new-password"
            aria-invalid={!!errors[f.name]}
            {...register(f.name)}
          />
          {errors[f.name] && (
            <p role="alert" className="text-xs text-destructive">
              {errors[f.name]?.message}
            </p>
          )}
        </div>
      ))}

      {serverError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="h-11 w-full">
        {isSubmitting ? "Memproses..." : submitLabel}
      </Button>
    </form>
  );
}

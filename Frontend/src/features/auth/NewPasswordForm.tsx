import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import AuthForm from "./AuthForm";
import FieldError from "./FieldError";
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

type Props = Readonly<{
  submitLabel: string;
  onSubmit: (password: string) => Promise<void>;
}>;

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
    <AuthForm
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      serverError={serverError}
      onSubmit={handleSubmit(submit)}>
      {FIELDS.map((f) => (
        <div key={f.name} className="space-y-1.5">
          <Label htmlFor={f.name}>{f.label}</Label>
          <PasswordInput
            id={f.name}
            autoComplete="new-password"
            aria-invalid={!!errors[f.name]}
            {...register(f.name)}
          />
          <FieldError message={errors[f.name]?.message} />
        </div>
      ))}
    </AuthForm>
  );
}

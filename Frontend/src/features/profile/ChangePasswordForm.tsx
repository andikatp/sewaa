import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthForm from "@/features/auth/AuthForm";
import FieldError from "@/features/auth/FieldError";
import { useAuthForm } from "@/features/auth/useAuthForm";
import { changePassword } from "./profileApi";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
    newPassword: z.string().min(8, "Password baru minimal 8 karakter"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    error: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });
type FormValues = z.infer<typeof schema>;

const FIELDS = [
  {
    name: "currentPassword",
    label: "Password saat ini",
    autoComplete: "current-password",
  },
  { name: "newPassword", label: "Password baru", autoComplete: "new-password" },
  {
    name: "confirmPassword",
    label: "Konfirmasi password baru",
    autoComplete: "new-password",
  },
] as const;

type Props = Readonly<{ onCancel: () => void }>;

export default function ChangePasswordForm({ onCancel }: Props) {
  const { form, serverError, submit } = useAuthForm<FormValues>({
    schema,
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    onSubmit: async (v) => {
      await changePassword({
        currentPassword: v.currentPassword,
        newPassword: v.newPassword,
      });
      form.reset();
      toast.success("Password berhasil diubah.");
      onCancel();
    },
  });

  const { errors, isSubmitting } = form.formState;

  return (
    <div className="space-y-2">
      <AuthForm
        isSubmitting={isSubmitting}
        serverError={serverError}
        onSubmit={submit}
        submitLabel="Ganti password">
        {FIELDS.map((f) => (
          <div key={f.name} className="space-y-1.5">
            <Label htmlFor={f.name}>{f.label}</Label>
            <Input
              id={f.name}
              type="password"
              autoComplete={f.autoComplete}
              className="h-11"
              aria-invalid={!!errors[f.name]}
              {...form.register(f.name)}
            />
            <FieldError message={errors[f.name]?.message} />
          </div>
        ))}
      </AuthForm>
      <Button
        type="button"
        variant="ghost"
        className="w-full"
        disabled={isSubmitting}
        onClick={onCancel}>
        Batal
      </Button>
    </div>
  );
}

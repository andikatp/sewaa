import { useState } from "react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import AuthForm from "./AuthForm";
import FieldError from "./FieldError";
import RegisterFooter from "./RegisterFooter";
import VerifyEmailSent from "./VerifyEmailSent";
import { useAuthForm } from "./useAuthForm";
import { registerUser } from "./authApi";

const schema = z.object({
  fullName: z.string().trim().min(1, "Nama lengkap wajib diisi"),
  email: z.email("Format email tidak valid"),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const [sentTo, setSentTo] = useState("");

  const { form, serverError, submit } = useAuthForm<FormValues>({
    schema,
    defaultValues: { fullName: "", email: "" },
    onSubmit: async (v) => {
      const email = v.email.toLowerCase();
      await registerUser({ ...v, email });
      setSentTo(email);
    },
  });

  const { errors, isSubmitting } = form.formState;

  return (
    <AuthLayout
      title={sentTo ? "Cek email Anda" : "Buat akun baru"}
      subtitle={sentTo ? undefined : "Daftar gratis, tanpa biaya."}
      footer={
        sentTo ? undefined : (
          <RegisterFooter
            prompt="Ingin menyewakan properti?"
            linkLabel="Daftar sebagai pemilik"
            linkTo="/register/tenant"
          />
        )
      }>
      {sentTo ? (
        <VerifyEmailSent email={sentTo} />
      ) : (
        <AuthForm
          isSubmitting={isSubmitting}
          serverError={serverError}
          onSubmit={submit}
          submitLabel="Daftar">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Nama lengkap</Label>
            <Input
              id="fullName"
              autoComplete="name"
              placeholder="John Doe"
              className="h-11"
              aria-invalid={!!errors.fullName}
              {...form.register("fullName")}
            />
            <FieldError message={errors.fullName?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              className="h-11"
              aria-invalid={!!errors.email}
              {...form.register("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>
          <p className="text-center text-xs text-muted-foreground">
            Link verifikasi akan dikirim ke email Anda untuk mengatur password.
          </p>
        </AuthForm>
      )}
    </AuthLayout>
  );
}

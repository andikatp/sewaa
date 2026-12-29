import { useState } from "react";
import { z } from "zod";
import AuthLayout from "./AuthLayout";
import AuthForm from "./AuthForm";
import BasicRegisterFields from "./BasicRegisterFields";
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
          <BasicRegisterFields register={form.register} errors={errors} />
          <p className="text-center text-xs text-muted-foreground">
            Link verifikasi akan dikirim ke email Anda untuk mengatur password.
          </p>
        </AuthForm>
      )}
    </AuthLayout>
  );
}

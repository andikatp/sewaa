import { useState } from "react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import AuthForm from "./AuthForm";
import BasicRegisterFields from "./BasicRegisterFields";
import FieldError from "./FieldError";
import RegisterFooter from "./RegisterFooter";
import VerifyEmailSent from "./VerifyEmailSent";
import { useAuthForm } from "./useAuthForm";
import { registerTenant } from "./authApi";

const schema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter"),
  email: z.email("Format email tidak valid"),
  businessName: z.string().trim().min(2, "Nama usaha minimal 2 karakter"),
});
type FormValues = z.infer<typeof schema>;

export default function TenantRegisterPage() {
  const [sentTo, setSentTo] = useState("");

  const { form, serverError, submit } = useAuthForm<FormValues>({
    schema,
    defaultValues: { fullName: "", email: "", businessName: "" },
    onSubmit: async (v) => {
      const email = v.email.toLowerCase();
      await registerTenant({
        fullName: v.fullName,
        email,
        businessName: v.businessName,
      });
      setSentTo(email);
    },
  });

  const { errors, isSubmitting } = form.formState;

  return (
    <AuthLayout
      title={sentTo ? "Cek email Anda" : "Daftar sebagai pemilik"}
      subtitle={sentTo ? undefined : "Sewakan properti Anda di Sewaa, gratis."}
      footer={
        sentTo ? undefined : (
          <RegisterFooter
            prompt="Ingin menyewa penginapan?"
            linkLabel="Daftar sebagai penyewa"
            linkTo="/register"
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

          <div className="space-y-1.5">
            <Label htmlFor="businessName">Nama usaha</Label>
            <Input
              id="businessName"
              placeholder="Contoh: Villa Bali Sejahtera"
              className="h-11"
              aria-invalid={!!errors.businessName}
              {...form.register("businessName")}
            />
            <FieldError message={errors.businessName?.message} />
          </div>

          <p className="text-xs text-muted-foreground">
            Link verifikasi akan dikirim ke email Anda untuk mengatur password.
          </p>
        </AuthForm>
      )}
    </AuthLayout>
  );
}

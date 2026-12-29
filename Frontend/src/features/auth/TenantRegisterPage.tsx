import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import AuthForm from "./AuthForm";
import FieldError from "./FieldError";
import { useAuthForm } from "./useAuthForm";
import { registerTenant, resendVerification } from "./authApi";

const schema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter"),
  email: z.email("Format email tidak valid"),
  businessName: z.string().trim().min(2, "Nama usaha minimal 2 karakter"),
});
type FormValues = z.infer<typeof schema>;

type ResendState = "idle" | "sending" | "sent" | "failed";

const RESEND_LABEL: Record<ResendState, string> = {
  idle: "Kirim ulang email",
  sending: "Mengirim...",
  sent: "Email dikirim ulang",
  failed: "Gagal, coba lagi",
};

export default function TenantRegisterPage() {
  const [sentTo, setSentTo] = useState("");
  const [resend, setResend] = useState<ResendState>("idle");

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

  const onResend = async () => {
    setResend("sending");
    try {
      await resendVerification(sentTo);
      setResend("sent");
    } catch {
      setResend("failed");
    }
  };

  return (
    <AuthLayout
      title={sentTo ? "Cek email Anda" : "Daftar sebagai pemilik"}
      subtitle={sentTo ? undefined : "Sewakan properti Anda di Sewaa, gratis."}
      footer={
        sentTo ? undefined : (
          <div className="space-y-2">
            <p>
              Sudah punya akun?{" "}
              <Link to="/login" className="font-semibold text-primary">
                Masuk
              </Link>
            </p>
            <p className="text-xs text-muted-foreground">
              Ingin menyewa penginapan?{" "}
              <Link to="/register" className="font-semibold text-primary">
                Daftar sebagai penyewa
              </Link>
            </p>
          </div>
        )
      }>
      {sentTo ? (
        <div className="text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Mail className="size-7" aria-hidden="true" />
          </div>
          <p className="mb-6 text-sm text-muted-foreground">
            Kami mengirim link verifikasi ke{" "}
            <span className="break-all font-semibold text-foreground">
              {sentTo}
            </span>
            . Link berlaku 1 jam dan dipakai untuk memverifikasi akun serta
            mengatur password.
          </p>
          <Button
            type="button"
            variant={resend === "sent" ? "outline" : "default"}
            disabled={resend === "sending" || resend === "sent"}
            onClick={async () => {
              if (resend === "sending" || resend === "sent") return;
              try {
                await onResend();
              } catch {
                setResend("failed");
              }
            }}
            className={
              resend === "sent"
                ? "h-11 w-full border-border bg-muted text-muted-foreground hover:bg-muted disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-100"
                : "h-11 w-full disabled:cursor-not-allowed"
            }>
            {RESEND_LABEL[resend]}
          </Button>
        </div>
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

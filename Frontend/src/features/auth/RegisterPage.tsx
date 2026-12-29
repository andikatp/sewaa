import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import { registerUser, resendVerification } from "./authApi";

const schema = z.object({
  fullName: z.string().trim().min(1, "Nama lengkap wajib diisi"),
  email: z.email("Format email tidak valid"),
});
type FormValues = z.infer<typeof schema>;

const FIELDS = [
  {
    name: "fullName",
    label: "Nama lengkap",
    type: "text",
    auto: "name",
    placeholder: "John Doe",
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    auto: "email",
    placeholder: "nama@email.com",
  },
] as const;

export default function RegisterPage() {
  const [sentTo, setSentTo] = useState("");
  const [serverError, setServerError] = useState("");
  const [resend, setResend] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle",
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", email: "" },
  });

  const onSubmit = async (v: FormValues) => {
    setServerError("");
    const email = v.email.toLowerCase();
    try {
      await registerUser({ ...v, email });
      setSentTo(email);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Registrasi gagal.");
    }
  };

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
      title={sentTo ? "Cek email Anda" : "Buat akun baru"}
      subtitle={sentTo ? undefined : "Daftar gratis, tanpa biaya."}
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
              Ingin menyewakan properti?{" "}
              <Link
                to="/register/tenant"
                className="font-semibold text-primary">
                Daftar sebagai pemilik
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
            {
              {
                idle: "Kirim ulang email",
                sending: "Mengirim...",
                sent: "Email dikirim ulang",
                failed: "Gagal, coba lagi",
              }[resend]
            }
          </Button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4">
          {FIELDS.map((f) => (
            <div key={f.name} className="space-y-1.5">
              <Label htmlFor={f.name}>{f.label}</Label>
              <Input
                id={f.name}
                type={f.type}
                autoComplete={f.auto}
                placeholder={f.placeholder}
                className="h-11"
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
            {isSubmitting ? "Memproses..." : "Daftar"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Link verifikasi akan dikirim ke email Anda untuk mengatur password.
          </p>
        </form>
      )}
    </AuthLayout>
  );
}

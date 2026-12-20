import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import PasswordInput from "./PasswordInput";
import ResendVerificationForm from "./ResendVerificationForm";
import { ApiError, verifyAccount } from "./authApi";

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
  { name: "password", label: "Password" },
  { name: "confirmPassword", label: "Konfirmasi password" },
] as const;

type Status = "form" | "invalid" | "done";

const TITLES: Record<Status, string> = {
  form: "Verifikasi akun",
  invalid: "Link tidak berlaku",
  done: "Akun terverifikasi",
};
const SUBTITLES: Record<Status, string> = {
  form: "Buat password untuk menyelesaikan verifikasi.",
  invalid:
    "Link kedaluwarsa, sudah dipakai, atau tidak valid. Masukkan email untuk meminta link baru.",
  done: "Silakan masuk kembali dengan email dan password yang baru dibuat.",
};

export default function VerifyPage() {
  const token = useSearchParams()[0].get("token");
  const [status, setStatus] = useState<Status>(token ? "form" : "invalid");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (v: FormValues) => {
    setServerError("");
    try {
      await verifyAccount(token ?? "", v.password);
      setStatus("done");
    } catch (err) {
      if (err instanceof ApiError && err.status === 410) return setStatus("invalid");
      setServerError(err instanceof Error ? err.message : "Verifikasi gagal.");
    }
  };

  return (
    <AuthLayout title={TITLES[status]} subtitle={SUBTITLES[status]}>
      {status === "form" && (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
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
            {isSubmitting ? "Memproses..." : "Simpan password"}
          </Button>
        </form>
      )}

      {status === "invalid" && <ResendVerificationForm />}

      {status === "done" && (
        <div className="text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check className="size-7" aria-hidden="true" />
          </div>
          <Link to="/login" className={buttonVariants({ className: "h-11 w-full" })}>
            Masuk
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}

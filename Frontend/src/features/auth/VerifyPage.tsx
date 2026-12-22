import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import AuthForm from "./AuthForm";
import FieldError from "./FieldError";
import PasswordInput from "./PasswordInput";
import ResendVerificationForm from "./ResendVerificationForm";
import { useAuthForm } from "./useAuthForm";
import {
  passwordSchema,
  PASSWORD_FIELDS,
  type PasswordFormValues,
} from "./passwordSchema";
import { ApiError, verifyAccount } from "./authApi";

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
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>(token ? "form" : "invalid");

  const { form, serverError, submit } = useAuthForm<PasswordFormValues>({
    schema: passwordSchema,
    defaultValues: { password: "", confirmPassword: "" },
    onSubmit: async (v) => {
      try {
        await verifyAccount(token ?? "", v.password);
        setStatus("done");
      } catch (err) {
        if (err instanceof ApiError && err.status === 410) {
          setStatus("invalid");
          return;
        }
        throw err;
      }
    },
  });

  const { errors, isSubmitting } = form.formState;

  return (
    <AuthLayout title={TITLES[status]} subtitle={SUBTITLES[status]}>
      {status === "form" && (
        <AuthForm
          isSubmitting={isSubmitting}
          serverError={serverError}
          onSubmit={submit}
          submitLabel="Simpan password">
          {PASSWORD_FIELDS.map((f) => (
            <div key={f.name} className="space-y-1.5">
              <Label htmlFor={f.name}>{f.label}</Label>
              <PasswordInput
                id={f.name}
                autoComplete="new-password"
                aria-invalid={!!errors[f.name]}
                {...form.register(f.name)}
              />
              <FieldError message={errors[f.name]?.message} />
            </div>
          ))}
        </AuthForm>
      )}

      {status === "invalid" && <ResendVerificationForm />}

      {status === "done" && (
        <div className="text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check className="size-7" aria-hidden="true" />
          </div>
          <Link
            to="/login"
            className={buttonVariants({ className: "h-11 w-full" })}>
            Masuk
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}

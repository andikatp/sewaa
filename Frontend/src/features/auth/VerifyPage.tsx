import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import AuthLayout from "./AuthLayout";
import AuthForm from "./AuthForm";
import PasswordFields from "./PasswordFields";
import ResendVerificationForm from "./ResendVerificationForm";
import { usePasswordForm } from "./usePasswordForm";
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

  const { form, serverError, submit } = usePasswordForm(async (password) => {
    try {
      await verifyAccount(token ?? "", password);
      setStatus("done");
    } catch (err) {
      if (err instanceof ApiError && err.status === 410) {
        setStatus("invalid");
        return;
      }
      throw err;
    }
  });

  const { isSubmitting } = form.formState;

  return (
    <AuthLayout title={TITLES[status]} subtitle={SUBTITLES[status]}>
      {status === "form" && (
        <AuthForm
          isSubmitting={isSubmitting}
          serverError={serverError}
          onSubmit={submit}
          submitLabel="Simpan password">
          <PasswordFields form={form} />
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

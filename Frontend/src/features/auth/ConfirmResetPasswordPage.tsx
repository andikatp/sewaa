import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import AuthLayout from "./AuthLayout";
import NewPasswordForm from "./NewPasswordForm";
import { ApiError, confirmPasswordReset } from "./authApi";

type Status = "form" | "invalid" | "done";

const TITLES: Record<Status, string> = {
  form: "Buat password baru",
  invalid: "Link tidak berlaku",
  done: "Password diperbarui",
};
const SUBTITLES: Record<Status, string> = {
  form: "Masukkan password baru untuk akun Anda.",
  invalid: "Link sudah dipakai atau tidak valid. Minta link reset yang baru.",
  done: "Silakan masuk dengan password baru Anda.",
};

export default function ConfirmResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>(token ? "form" : "invalid");

  const onSubmit = async (password: string) => {
    try {
      await confirmPasswordReset(token ?? "", password);
      setStatus("done");
    } catch (err) {
      if (err instanceof ApiError && err.status === 410)
        return setStatus("invalid");
      throw err;
    }
  };

  return (
    <AuthLayout title={TITLES[status]} subtitle={SUBTITLES[status]}>
      {status === "form" && (
        <NewPasswordForm
          submitLabel="Simpan password baru"
          onSubmit={onSubmit}
        />
      )}

      {status === "invalid" && (
        <Link
          to="/reset-password"
          className={buttonVariants({ className: "h-11 w-full" })}>
          Minta link baru
        </Link>
      )}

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

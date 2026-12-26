import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth/authStore";
import { verifyEmailChange } from "./profileApi";

type Status = "loading" | "done" | "invalid";

export default function VerifyEmailChangePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const setUser = useAuth((s) => s.setUser);
  const [status, setStatus] = useState<Status>(token ? "loading" : "invalid");

  useEffect(() => {
    if (!token) return;
    let active = true;
    verifyEmailChange(token)
      .then((user) => {
        if (!active) return;
        setUser(user);
        setStatus("done");
      })
      .catch(() => {
        if (active) setStatus("invalid");
      });
    return () => {
      active = false;
    };
  }, [token, setUser]);

  if (status === "loading") {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Memverifikasi...
      </p>
    );
  }

  if (status === "invalid") {
    return (
      <div className="mx-auto max-w-md px-4 py-10 text-center">
        <h1 className="text-xl font-bold">Link tidak berlaku</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Link sudah dipakai, kedaluwarsa, atau tidak valid.
        </p>
        <Link
          to="/profile"
          className={buttonVariants({ className: "mt-4 h-11 w-full" })}>
          Kembali ke profil
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Check className="size-7" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold">Email diperbarui</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Email akun Anda berhasil diganti.
      </p>
      <Link
        to="/profile"
        className={buttonVariants({ className: "mt-4 h-11 w-full" })}>
        Kembali ke profil
      </Link>
    </div>
  );
}

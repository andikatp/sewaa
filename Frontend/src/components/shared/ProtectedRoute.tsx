import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { toast } from "sonner";
import type { AuthUser } from "@/features/auth/authApi";
import { useAuth } from "@/features/auth/authStore";

type Props = { role?: AuthUser["role"]; requireVerified?: boolean };

// Mengembalikan pesan penolakan, atau null jika akses diizinkan
function denial(user: AuthUser | null, { role, requireVerified }: Props) {
  if (!user) return "Anda belum masuk atau belum terdaftar. Silakan masuk atau daftar.";
  if (role && user.role !== role) return "Halaman ini tidak tersedia untuk akun Anda.";
  if (requireVerified && !user.isVerified) {
    return "Akun Anda belum terverifikasi. Silakan verifikasi email Anda.";
  }
  return null;
}

export default function ProtectedRoute(props: Props) {
  const user = useAuth((s) => s.user);
  const status = useAuth((s) => s.status);
  const message = status === "loading" ? null : denial(user, props);

  useEffect(() => {
    if (message) toast.error(message, { id: "route-guard" });
  }, [message]);

  if (status === "loading") {
    return <p className="p-4 text-sm text-muted-foreground">Memuat...</p>;
  }
  return message ? <Navigate to="/" replace /> : <Outlet />;
}

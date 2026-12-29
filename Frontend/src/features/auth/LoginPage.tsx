import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";
import GoogleButton from "./GoogleButton";
import PasswordInput from "./PasswordInput";
import ResendVerificationForm from "./ResendVerificationForm";
import { ApiError, loginUser } from "./authApi";
import { useAuth } from "./authStore";

const schema = z.object({
  email: z.email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const setUser = useAuth((s) => s.setUser);
  const [serverError, setServerError] = useState("");
  const [unverified, setUnverified] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (v: FormValues) => {
    setServerError("");
    setUnverified("");
    const email = v.email.toLowerCase();
    try {
      const user = await loginUser({ email, password: v.password });
      setUser(user);
      void navigate(user.role === "TENANT" ? "/tenant/dashboard" : "/");
    } catch (err) {
      if (err instanceof ApiError && err.status === 403)
        return setUnverified(email);
      setServerError(err instanceof Error ? err.message : "Login gagal.");
    }
  };

  return (
    <AuthLayout
      title="Masuk"
      subtitle="Selamat datang kembali."
      footer={
        <>
          Belum punya akun?{" "}
          <Link to="/register" className="font-semibold text-primary">
            Daftar
          </Link>
        </>
      }>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            className="h-11"
            {...register("email")}
          />
          {errors.email && (
            <p role="alert" className="text-xs text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              to="/reset-password"
              className="text-xs font-medium text-primary">
              Lupa password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          {errors.password && (
            <p role="alert" className="text-xs text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError}
          </p>
        )}

        <Button type="submit" disabled={isSubmitting} className="h-11 w-full">
          {isSubmitting ? "Memproses..." : "Masuk"}
        </Button>
      </form>

      {unverified && (
        <div className="mt-4 space-y-3 border-t pt-4">
          <p role="alert" className="text-sm text-destructive">
            Email belum terverifikasi. Cek inbox Anda atau kirim ulang
            verifikasi.
          </p>
          <ResendVerificationForm key={unverified} defaultEmail={unverified} />
        </div>
      )}

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        atau
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton label="Masuk dengan Google" />
    </AuthLayout>
  );
}

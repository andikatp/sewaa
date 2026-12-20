import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resendVerification } from "./authApi";

const schema = z.object({ email: z.email("Format email tidak valid") });
type FormValues = z.infer<typeof schema>;

export default function ResendVerificationForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: defaultEmail },
  });

  const onSubmit = async (v: FormValues) => {
    setServerError("");
    try {
      await resendVerification(v.email.toLowerCase());
      setSent(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Gagal mengirim ulang.");
    }
  };

  return sent ? (
    <p role="status" className="rounded-lg bg-primary/10 px-3 py-2 text-sm">
      Jika email terdaftar dan belum terverifikasi, link verifikasi baru sudah dikirim.
      Link berlaku 1 jam.
    </p>
  ) : (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="resend-email">Email</Label>
        <Input
          id="resend-email"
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
      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="h-11 w-full">
        {isSubmitting ? "Mengirim..." : "Kirim ulang verifikasi"}
      </Button>
    </form>
  );
}

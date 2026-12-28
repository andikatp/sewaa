import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { resendVerification } from "@/features/auth/authApi";
import type { AuthUser } from "@/features/auth/authApi";
import ProfileSection from "./ProfileSection";

type Props = Readonly<{ user: AuthUser }>;
type ResendState = "idle" | "sending" | "sent";

const LABELS: Record<ResendState, string> = {
  idle: "Kirim ulang verifikasi",
  sending: "Mengirim...",
  sent: "Email terkirim",
};

export default function ReverifyEmail({ user }: Props) {
  const [state, setState] = useState<ResendState>("idle");

  if (user.isVerified) return null;

  const onResend = async () => {
    setState("sending");
    try {
      await resendVerification(user.email);
      setState("sent");
      toast.success("Email verifikasi dikirim ulang.");
    } catch {
      setState("idle");
      toast.error("Gagal mengirim ulang email verifikasi.");
    }
  };

  return (
    <ProfileSection
      title="Verifikasi email"
      description="Email Anda belum terverifikasi. Cek inbox atau kirim ulang.">
      <Button
        type="button"
        variant="outline"
        onClick={onResend}
        disabled={state !== "idle"}
        className="h-11 w-full">
        {LABELS[state]}
      </Button>
    </ProfileSection>
  );
}

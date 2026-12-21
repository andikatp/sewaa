import { useState } from "react";
import { Button } from "@/components/ui/button";
import { resendVerification } from "@/features/auth/authApi";
import { useAuth } from "@/features/auth/authStore";

type State = "idle" | "sending" | "sent" | "failed";

const LABELS: Record<State, string> = {
  idle: "Kirim ulang",
  sending: "Mengirim...",
  sent: "Terkirim",
  failed: "Coba lagi",
};

export default function VerifyNotice() {
  const user = useAuth((s) => s.user);
  const [state, setState] = useState<State>("idle");

  if (!user || user.isVerified) return null;

  const onResend = async () => {
    setState("sending");
    try {
      await resendVerification(user.email);
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 border-b bg-secondary/20 px-4 py-2 text-sm">
      <p>Email Anda belum terverifikasi.</p>
      <Button
        size="sm"
        variant="outline"
        disabled={state === "sending" || state === "sent"}
        onClick={onResend}>
        {LABELS[state]}
      </Button>
    </div>
  );
}

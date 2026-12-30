import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resendVerification } from "./authApi";

type ResendState = "idle" | "sending" | "sent" | "failed";

const RESEND_LABEL: Record<ResendState, string> = {
  idle: "Kirim ulang email",
  sending: "Mengirim...",
  sent: "Email dikirim ulang",
  failed: "Gagal, coba lagi",
};

type Props = Readonly<{ email: string }>;

export default function VerifyEmailSent({ email }: Props) {
  const [resend, setResend] = useState<ResendState>("idle");

  const onResend = async () => {
    setResend("sending");
    try {
      await resendVerification(email);
      setResend("sent");
    } catch {
      setResend("failed");
    }
  };

  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Mail className="size-7" aria-hidden="true" />
      </div>
      <p className="mb-6 text-sm text-muted-foreground">
        Kami mengirim link verifikasi ke{" "}
        <span className="break-all font-semibold text-foreground">{email}</span>
        . Link berlaku 1 jam dan dipakai untuk memverifikasi akun serta mengatur
        password.
      </p>
      <Button
        type="button"
        variant={resend === "sent" ? "outline" : "default"}
        disabled={resend === "sending" || resend === "sent"}
        onClick={async () => {
          if (resend === "sending" || resend === "sent") return;
          try {
            await onResend();
          } catch {
            setResend("failed");
          }
        }}
        className={
          resend === "sent"
            ? "h-11 w-full border-border bg-muted text-muted-foreground hover:bg-muted disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-100"
            : "h-11 w-full disabled:cursor-not-allowed"
        }>
        {RESEND_LABEL[resend]}
      </Button>
    </div>
  );
}

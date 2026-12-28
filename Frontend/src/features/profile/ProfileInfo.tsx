import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/authStore";
import type { AuthUser } from "@/features/auth/authApi";
import AvatarUpload from "./AvatarUpload";
import {
  requestEmailChange,
  resendEmailChangeVerification,
  updateProfile,
} from "./profileApi";
import ProfileSection from "./ProfileSection";

type Props = Readonly<{ user: AuthUser }>;
type EditMode = "none" | "name" | "email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ProfileInfo({ user }: Props) {
  const setUser = useAuth((s) => s.setUser);
  const [edit, setEdit] = useState<EditMode>("none");
  const [name, setName] = useState(user.fullName);
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");

  const closeEdit = () => {
    setEdit("none");
    setError("");
    setPassword("");
  };

  const startName = () => {
    setName(user.fullName);
    setError("");
    setEdit("name");
  };

  const startEmail = () => {
    setNewEmail("");
    setPassword("");
    setError("");
    setEdit("email");
  };

  const saveName = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) return setError("Nama minimal 2 karakter.");
    setBusy(true);
    setError("");
    try {
      const updated = await updateProfile({ fullName: trimmed });
      setUser(updated);
      closeEdit();
      toast.success("Nama diperbarui.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan nama.");
    } finally {
      setBusy(false);
    }
  };

  const saveEmail = async () => {
    const email = newEmail.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return setError("Format email tidak valid.");
    if (email === user.email.toLowerCase())
      return setError("Email baru harus berbeda.");
    if (!password) return setError("Password saat ini wajib diisi.");
    setBusy(true);
    setError("");
    try {
      const updated = await requestEmailChange({
        newEmail: email,
        currentPassword: password,
      });
      setUser(updated);
      closeEdit();
      toast.success("Link verifikasi dikirim ke email baru.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah email.");
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      await resendEmailChangeVerification();
      toast.success("Email verifikasi dikirim ulang.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengirim ulang.");
    } finally {
      setResending(false);
    }
  };

  const isEmailAccount = user.provider === "EMAIL";

  return (
    <ProfileSection title="Profil">
      <AvatarUpload />

      <div className="mt-4 divide-y divide-border border-t border-border">
        {/* Nama */}
        <div className="flex items-start justify-between gap-2 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Nama</p>
            {edit === "name" ? (
              <div className="mt-1 space-y-2">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-9"
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => void saveName()}>
                    <Check className="size-4" aria-hidden="true" /> Simpan
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={closeEdit}>
                    <X className="size-4" aria-hidden="true" /> Batal
                  </Button>
                </div>
              </div>
            ) : (
              <p className="truncate font-medium">{user.fullName}</p>
            )}
          </div>
          {edit !== "name" && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ubah nama"
              onClick={startName}>
              <Pencil className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>

        {/* Email */}
        <div className="flex items-start justify-between gap-2 py-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Email</p>
            {edit === "email" ? (
              <div className="mt-1 space-y-2">
                <Input
                  type="email"
                  placeholder="Email baru"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="h-9"
                  autoFocus
                />
                <Input
                  type="password"
                  placeholder="Password saat ini"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-9"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => void saveEmail()}>
                    <Check className="size-4" aria-hidden="true" /> Simpan
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={closeEdit}>
                    <X className="size-4" aria-hidden="true" /> Batal
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className="break-all font-medium">{user.email}</p>
                {isEmailAccount && user.pendingEmail && (
                  <div className="mt-1 space-y-1">
                    <p className="text-xs text-secondary">
                      Menunggu verifikasi: {user.pendingEmail}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={resending}
                      onClick={() => void resend()}>
                      {resending ? "Mengirim..." : "Kirim ulang verifikasi"}
                    </Button>
                  </div>
                )}
                {!isEmailAccount && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Dikelola oleh Google
                  </p>
                )}
              </>
            )}
          </div>

          {edit !== "email" && isEmailAccount && !user.pendingEmail && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Ubah email"
              onClick={startEmail}>
              <Pencil className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </ProfileSection>
  );
}

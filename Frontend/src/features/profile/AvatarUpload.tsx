import { useRef, useState, type ChangeEvent } from "react";
import { User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/authStore";
import { uploadAvatar } from "./profileApi";

const MAX_BYTES = 1024 * 1024;
const ALLOWED_EXT = ["jpg", "jpeg", "png", "gif"];
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/gif"];

function isAllowed(file: File): boolean {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return ALLOWED_EXT.includes(ext) && ALLOWED_MIME.includes(file.type);
}

export default function AvatarUpload() {
  const user = useAuth((s) => s.user);
  const setUser = useAuth((s) => s.setUser);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const onChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isAllowed(file)) {
      toast.error("Format foto harus JPG, PNG, atau GIF.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Ukuran foto maksimal 1MB.");
      e.target.value = "";
      return;
    }

    setBusy(true);
    try {
      const updated = await uploadAvatar(file);
      setUser(updated);
      toast.success("Foto profil diperbarui.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal mengunggah foto.",
      );
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <div className="grid size-20 place-items-center overflow-hidden rounded-full bg-muted">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt="Foto profil"
            className="size-full object-cover"
          />
        ) : (
          <User className="size-8 text-muted-foreground" aria-hidden="true" />
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
        className="hidden"
        onChange={onChange}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        className="mt-3"
        onClick={() => inputRef.current?.click()}>
        {busy ? "Mengunggah..." : "Pilih Foto"}
      </Button>
      <p className="mt-2 text-xs text-muted-foreground">
        JPG, PNG, atau GIF. Maksimal 1MB
      </p>
    </div>
  );
}

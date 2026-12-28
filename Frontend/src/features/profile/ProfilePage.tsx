import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/authStore";
import ChangePasswordForm from "./ChangePasswordForm";
import ProfileInfo from "./ProfileInfo";
import ProfileSection from "./ProfileSection";
import ReverifyEmail from "./ReverifyEmail";

export default function ProfilePage() {
  const user = useAuth((s) => s.user);
  const [showPassword, setShowPassword] = useState(false);
  if (!user) return null;

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      <h1 className="text-2xl font-extrabold tracking-tight">Profil</h1>

      <ProfileInfo user={user} />
      <ReverifyEmail user={user} />

      {user.provider === "EMAIL" ? (
        <ProfileSection
          title="Password"
          description={showPassword ? undefined : "Ubah password akun Anda."}>
          {showPassword ? (
            <ChangePasswordForm onCancel={() => setShowPassword(false)} />
          ) : (
            <Button
              type="button"
              variant="default"
              className="h-11 w-full"
              onClick={() => setShowPassword(true)}>
              Ubah Password
            </Button>
          )}
        </ProfileSection>
      ) : (
        <ProfileSection
          title="Akun Google"
          description="Password dan email akun Anda dikelola oleh Google."
        />
      )}
    </main>
  );
}

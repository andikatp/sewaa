import { Link } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import EmailRequestForm from "./EmailRequestForm";
import { requestPasswordReset } from "./authApi";

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Reset password"
      subtitle="Masukkan email akun Anda. Kami akan mengirim link untuk membuat password baru."
      footer={
        <Link to="/login" className="font-semibold text-primary">
          Kembali ke halaman login
        </Link>
      }>
      <EmailRequestForm
        request={requestPasswordReset}
        submitLabel="Kirim link reset"
        successMessage="Jika email terdaftar, link reset password sudah dikirim. Link hanya dapat dipakai sekali."
      />
      <p className="mt-4 text-xs text-muted-foreground">
        Akun yang mendaftar dengan Google tidak memiliki password, sehingga tidak dapat direset
        di sini.
      </p>
    </AuthLayout>
  );
}

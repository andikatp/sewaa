import AuthForm from "./AuthForm";
import PasswordFields from "./PasswordFields";
import { usePasswordForm } from "./usePasswordForm";

type Props = Readonly<{
  submitLabel: string;
  onSubmit: (password: string) => Promise<void>;
}>;

export default function NewPasswordForm({ submitLabel, onSubmit }: Props) {
  const { form, serverError, submit } = usePasswordForm(onSubmit);
  const { isSubmitting } = form.formState;

  return (
    <AuthForm
      isSubmitting={isSubmitting}
      serverError={serverError}
      onSubmit={submit}
      submitLabel={submitLabel}>
      <PasswordFields form={form} />
    </AuthForm>
  );
}

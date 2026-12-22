import { Label } from "@/components/ui/label";
import AuthForm from "./AuthForm";
import FieldError from "./FieldError";
import PasswordInput from "./PasswordInput";
import { useAuthForm } from "./useAuthForm";
import {
  passwordSchema,
  PASSWORD_FIELDS,
  type PasswordFormValues,
} from "./passwordSchema";

type Props = Readonly<{
  submitLabel: string;
  onSubmit: (password: string) => Promise<void>;
}>;

export default function NewPasswordForm({ submitLabel, onSubmit }: Props) {
  const { form, serverError, submit } = useAuthForm<PasswordFormValues>({
    schema: passwordSchema,
    defaultValues: { password: "", confirmPassword: "" },
    onSubmit: async (v) => {
      await onSubmit(v.password);
    },
  });

  const { errors, isSubmitting } = form.formState;

  return (
    <AuthForm
      isSubmitting={isSubmitting}
      serverError={serverError}
      onSubmit={submit}
      submitLabel={submitLabel}>
      {PASSWORD_FIELDS.map((f) => (
        <div key={f.name} className="space-y-1.5">
          <Label htmlFor={f.name}>{f.label}</Label>
          <PasswordInput
            id={f.name}
            autoComplete="new-password"
            aria-invalid={!!errors[f.name]}
            {...form.register(f.name)}
          />
          <FieldError message={errors[f.name]?.message} />
        </div>
      ))}
    </AuthForm>
  );
}

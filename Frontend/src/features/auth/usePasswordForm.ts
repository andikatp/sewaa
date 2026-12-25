import { useAuthForm } from "./useAuthForm";
import { passwordSchema, type PasswordFormValues } from "./passwordSchema";

export function usePasswordForm(onSubmit: (password: string) => Promise<void>) {
  return useAuthForm<PasswordFormValues>({
    schema: passwordSchema,
    defaultValues: { password: "", confirmPassword: "" },
    onSubmit: async (v) => {
      await onSubmit(v.password);
    },
  });
}

import type { UseFormReturn } from "react-hook-form";
import { Label } from "@/components/ui/label";
import FieldError from "./FieldError";
import PasswordInput from "./PasswordInput";
import { PASSWORD_FIELDS, type PasswordFormValues } from "./passwordSchema";

type Props = Readonly<{
  form: UseFormReturn<PasswordFormValues>;
}>;

export default function PasswordFields({ form }: Props) {
  const { errors } = form.formState;

  return (
    <>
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
    </>
  );
}

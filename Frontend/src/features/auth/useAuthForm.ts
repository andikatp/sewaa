import { useState, type BaseSyntheticEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type {
  DefaultValues,
  FieldValues,
  Resolver,
  UseFormReturn,
} from "react-hook-form";
import type { ZodType } from "zod";

type Options<T extends FieldValues> = Readonly<{
  schema: ZodType<T>;
  defaultValues: DefaultValues<T>;
  onSubmit: (values: T) => Promise<void>;
}>;

type Result<T extends FieldValues> = Readonly<{
  form: UseFormReturn<T>;
  serverError: string;
  submit: (e?: BaseSyntheticEvent) => Promise<void>;
}>;

export function useAuthForm<T extends FieldValues>({
  schema,
  defaultValues,
  onSubmit,
}: Options<T>): Result<T> {
  const [serverError, setServerError] = useState("");
  const form = useForm<T>({
    resolver: zodResolver(schema as ZodType<T, FieldValues>) as Resolver<T>,
    defaultValues,
  });

  const submit = form.handleSubmit(async (values) => {
    setServerError("");
    try {
      await onSubmit(values);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    }
  });

  return { form, serverError, submit };
}

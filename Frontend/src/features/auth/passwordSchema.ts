import { z } from "zod";

export const passwordSchema = z
  .object({
    password: z.string().min(8, "Password minimal 8 karakter"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    error: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

export type PasswordFormValues = z.infer<typeof passwordSchema>;

export const PASSWORD_FIELDS = [
  { name: "password", label: "Password baru" },
  { name: "confirmPassword", label: "Konfirmasi password" },
] as const;
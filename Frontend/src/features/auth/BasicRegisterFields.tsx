import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import FieldError from "./FieldError";

type BasicValues = {
  fullName: string;
  email: string;
};

type Props = Readonly<{
  register: UseFormRegister<BasicValues>;
  errors: FieldErrors<BasicValues>;
}>;

export default function BasicRegisterFields({ register, errors }: Props) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="fullName">Nama lengkap</Label>
        <Input
          id="fullName"
          autoComplete="name"
          placeholder="John Doe"
          className="h-11"
          aria-invalid={!!errors.fullName}
          {...register("fullName")}
        />
        <FieldError message={errors.fullName?.message} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          className="h-11"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>
    </>
  );
}

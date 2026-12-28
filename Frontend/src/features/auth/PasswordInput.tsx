import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function PasswordInput({ className, ...props }: ComponentProps<"input">) {
  const [show, setShow] = useState(false);
  const Icon = show ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input
        {...props}
        type={show ? "text" : "password"}
        className={cn("h-11 pr-11", className)}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground">
        <Icon className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

import { Link, useNavigate } from "react-router-dom";
import { LogOut, User } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/authStore";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { cn } from "@/lib/utils";
import Logo from "@/assets/logo.svg";

export default function Navbar() {
  const navigate = useNavigate();
  const status = useAuth((s) => s.status);
  const logout = useAuth((s) => s.logout);
  const hidden = useHideOnScroll();

  return (
    <nav
      aria-label="Navigasi utama"
      className={cn(
        "sticky top-0 z-50 border-b border-border bg-card shadow-sm",
        "transition-transform duration-300 motion-reduce:transition-none",
        "focus-within:translate-y-0",
        hidden && "-translate-y-full",
      )}>
      <div className="flex h-14 items-center justify-between px-4">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-1.5 font-extrabold tracking-tight text-primary">
          <img src={Logo} alt="" className="h-6 w-6 object-contain" />
          <span className="text-xl">
            Sewaa<span className="text-secondary">.</span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          {status === "authenticated" && (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Menu akun"
                className={buttonVariants({
                  variant: "outline",
                  size: "icon",
                  className: "rounded-full",
                })}>
                <User aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => void navigate("/profile")}>
                  <User aria-hidden="true" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => void logout()}>
                  <LogOut aria-hidden="true" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {status === "guest" && (
            <>
              <Link
                to="/login"
                className={buttonVariants({ variant: "outline" })}>
                Login
              </Link>
              <Link
                to="/register"
                className={buttonVariants({ variant: "secondary" })}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

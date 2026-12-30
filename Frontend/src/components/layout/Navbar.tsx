import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Menu, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/features/auth/authStore";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { cn } from "@/lib/utils";
import TenantMenu from "@/features/tenant/TenantMenu";
import Logo from "@/assets/logo.svg";

function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");
}

export default function Navbar() {
  const navigate = useNavigate();
  const status = useAuth((s) => s.status);
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const hidden = useHideOnScroll();
  const [menuOpen, setMenuOpen] = useState(false);

  const isAuthed = status === "authenticated";
  const isTenant = isAuthed && user?.role === "TENANT";

  const logoNode = (
    <Link
      to="/"
      className="inline-flex shrink-0 items-center gap-1.5 font-extrabold tracking-tight text-primary">
      <img src={Logo} alt="" className="h-6 w-6 object-contain" />
      <span className="text-xl">
        Sewaa<span className="text-secondary">.</span>
      </span>
    </Link>
  );

  return (
    <nav
      aria-label="Navigasi utama"
      className={cn(
        "sticky top-0 z-50 border-b border-border bg-card shadow-sm",
        "transition-transform duration-300 motion-reduce:transition-none",
        "focus-within:translate-y-0",
        hidden && "-translate-y-full",
      )}>
      <div className="grid h-14 grid-cols-3 items-center px-4">
        {/* LEFT — tenant: burger; selain tenant: logo */}
        <div className="justify-self-start">
          {isTenant ? (
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Buka menu navigasi"
                  />
                }>
                <Menu className="size-5" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent side="left" className="w-64">
                <SheetHeader>
                  <SheetTitle>Menu Sewaa</SheetTitle>
                  <SheetDescription className="sr-only">
                    Navigasi menu tenant
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-4">
                  <TenantMenu
                    onNavigate={() => setMenuOpen(false)}
                    showLogout
                  />
                </div>
              </SheetContent>
            </Sheet>
          ) : (
            logoNode
          )}
        </div>

        {/* CENTER — tenant: logo; selain tenant: kosong */}
        <div className="justify-self-center">{isTenant ? logoNode : null}</div>

        {/* RIGHT — identitas/auth */}
        <div className="flex items-center gap-2 justify-self-end">
          {isTenant && user && (
            <Link
              to="/profile"
              aria-label="Profile"
              className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar>
                {user.avatarUrl ? (
                  <AvatarImage src={user.avatarUrl} alt={user.fullName} />
                ) : null}
                <AvatarFallback>
                  {initialsOf(user.fullName) || "T"}
                </AvatarFallback>
              </Avatar>
            </Link>
          )}

          {isAuthed && !isTenant && (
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

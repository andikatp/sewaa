import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import Logo from "@/assets/logo.svg";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

function Navbar() {
  const isLoggedIn = false; // sementara
  const hidden = useHideOnScroll();

  return (
    <nav
      aria-label="Navigasi utama"
      className={cn(
        "sticky top-0 z-50 bg-card border-b border-border shadow-sm",
        "transition-transform duration-300 motion-reduce:transition-none",
        "focus-within:translate-y-0",
        hidden && "-translate-y-full",
      )}>
      <div className="flex items-center justify-between h-14 px-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-extrabold tracking-tight text-primary shrink-0">
          <img src={Logo} alt="" className="h-6 w-6 object-contain" />
          <span className="text-xl">
            Sewaa<span className="text-secondary">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          {isLoggedIn ? (
            <Link to="/profile" className={buttonVariants()}>
              Profile
            </Link>
          ) : (
            <>
              <Link to="/login" className={buttonVariants({ variant: "outline" })}>
                Login
              </Link>
              <Link to="/register" className={buttonVariants({ variant: "secondary" })}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
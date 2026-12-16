import { Link } from "react-router-dom";
import Logo from "../../src/assets/logo.svg";

function Navbar() {
  const isLoggedIn = false; // sementara

  return (
    <nav className="sticky top-0 z-50 bg-background text-surface shadow-md">
      <div className="flex items-center justify-between h-14 px-4">
        {/* Logo */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-bold tracking-tight text-primary shrink-0">
          <img src={Logo} alt="Sewaa logo" className="h-6 w-6 object-contain" />
          <span className="text-xl">
            Sewaa<span className="text-secondary">.</span>
          </span>
        </Link>

        {/* Auth */}
        <div className="flex items-center gap-2 shrink-0">
          {isLoggedIn ? (
            <Link
              to="/profile"
              className="inline-flex items-center justify-center h-9 px-3.5 rounded-lg text-sm font-medium bg-primary-hover active:bg-surface active:text-primary">
              Profile
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-9 px-3 rounded-lg text-sm font-medium text-text-primary active:bg-primary-hover active:text-background">
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center h-9 px-3.5 rounded-lg text-sm font-semibold bg-secondary text-text-primary active:opacity-80">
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

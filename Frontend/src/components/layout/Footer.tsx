import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="mt-12 border-t border-border/60 bg-muted/20 px-4 py-8 text-sm text-muted-foreground">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="text-center sm:text-left">
          <p className="font-semibold text-primary">
            sewaa<span className="text-secondary">.</span>
          </p>
          <p className="mt-0.5 text-xs">
            Hotel, villa, hostel dan glamping pilihan untuk waktu istirahatmu.
          </p>
        </div>

        <nav
          aria-label="Navigasi footer"
          className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium">
          <Link
            to="/properties"
            className="transition-colors hover:text-foreground">
            Jelajahi
          </Link>
          <Link to="/about" className="transition-colors hover:text-foreground">
            Tentang
          </Link>
          <Link to="/help" className="transition-colors hover:text-foreground">
            Bantuan
          </Link>
          <Link to="/terms" className="transition-colors hover:text-foreground">
            Syarat & Ketentuan
          </Link>
        </nav>
      </div>

      {/* Hak Cipta */}
      <div className="mx-auto mt-6 max-w-5xl border-t border-border/40 pt-4 text-center text-xs text-muted-foreground/80 sm:text-left">
        © {new Date().getFullYear()} sewaa. Hak cipta dilindungi.
      </div>
    </footer>
  );
}

export default Footer;

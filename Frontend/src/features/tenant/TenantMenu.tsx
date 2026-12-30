import { NavLink } from "react-router-dom";
import {
  BarChart3,
  Building2,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  Star,
  User,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/features/auth/authStore";

export type TenantMenuItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
};

export const TENANT_MENU: TenantMenuItem[] = [
  { to: "/tenant", label: "Ringkasan", icon: LayoutDashboard, end: true },
  { to: "/tenant/properties", label: "Properti", icon: Building2 },
  { to: "/tenant/availability", label: "Ketersediaan", icon: CalendarClock },
  { to: "/tenant/orders", label: "Pesanan", icon: ShoppingBag },
  { to: "/tenant/reviews", label: "Ulasan", icon: Star },
  { to: "/tenant/reports", label: "Laporan", icon: BarChart3 },
  { to: "/profile", label: "Profile", icon: User },
];

const NAV_BASE =
  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors";
const NAV_INACTIVE =
  "text-muted-foreground hover:bg-muted hover:text-foreground";
const NAV_ACTIVE = "bg-primary/10 text-primary";

type Props = Readonly<{
  onNavigate?: () => void;
  showLogout?: boolean;
}>;

export default function TenantMenu({ onNavigate, showLogout }: Props) {
  const logout = useAuth((s) => s.logout);

  return (
    <div className="space-y-1">
      <ul className="space-y-1">
        {TENANT_MENU.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `${NAV_BASE} ${isActive ? NAV_ACTIVE : NAV_INACTIVE}`
              }>
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {showLogout && (
        <>
          <Separator className="my-3" />
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
            onClick={() => {
              void logout();
              onNavigate?.();
            }}>
            <LogOut className="size-4" aria-hidden="true" />
            Logout
          </Button>
        </>
      )}
    </div>
  );
}

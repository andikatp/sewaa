import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/authStore";
import TenantMenu from "./TenantMenu";

export default function TenantDashboard() {
  const user = useAuth((s) => s.user);
  const status = useAuth((s) => s.status);

  if (status === "loading") return null;
  if (!user || user.role !== "TENANT") return <Navigate to="/" replace />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <h1 className="mb-4 text-xl font-extrabold tracking-tight md:text-2xl">
        Dashboard Tenant
      </h1>

      <div className="flex gap-4">
        <aside className="hidden w-56 shrink-0 md:block">
          <nav aria-label="Navigasi dashboard tenant">
            <TenantMenu />
          </nav>
        </aside>
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

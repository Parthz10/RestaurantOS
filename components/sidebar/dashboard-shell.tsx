"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useMemo } from "react";
import {
  DASHBOARD_LABEL_MAP,
  DASHBOARD_ROUTE_MAP,
  getAccessibleModules,
  toDashboardModule,
} from "@/lib/auth/access";
import { useSession } from "@/components/forms/session-provider";
import { DashboardSidebar } from "@/components/sidebar/dashboard-sidebar";
import { DashboardTopbar } from "@/components/navbar/dashboard-topbar";

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, user, canAccess } = useSession();

  const currentModule = toDashboardModule(pathname);

  const fallbackRoute = useMemo(() => {
    if (!user) {
      return "/dashboard";
    }

    const accessible = getAccessibleModules(user.role);
    if (accessible.length === 0) {
      return "/home";
    }

    return DASHBOARD_ROUTE_MAP[accessible[0]];
  }, [user]);

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!user) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <main className="container" style={{ padding: "4rem 0" }}>
        <div className="card card-padding">Loading dashboard...</div>
      </main>
    );
  }

  if (!canAccess(currentModule)) {
    return (
      <main className="container" style={{ padding: "4rem 0" }}>
        <div className="card card-padding">
          <h2 style={{ fontSize: "1.25rem" }}>Access restricted</h2>
          <p style={{ marginTop: "0.5rem" }}>
            Your role does not have permission for {DASHBOARD_LABEL_MAP[currentModule]}.
          </p>
          <div style={{ marginTop: "1rem" }}>
            <Link href={fallbackRoute} className="btn btn-primary">
              Go to permitted module
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="dashboard-shell">
      <DashboardSidebar user={user} />
      <div className="dashboard-main">
        <DashboardTopbar currentModule={currentModule} user={user} />
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}

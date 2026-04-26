"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import {
  BarChart3,
  Briefcase,
  CalendarClock,
  LayoutDashboard,
  Package2,
  Receipt,
  Settings,
  ShoppingBasket,
  Soup,
  Table2,
  Truck,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import {
  DASHBOARD_LABEL_MAP,
  DASHBOARD_ROUTE_MAP,
  DashboardModule,
  getAccessibleModules,
} from "@/lib/auth/access";
import { SessionUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

const iconMap: Record<DashboardModule, ReactNode> = {
  dashboard: <LayoutDashboard size={16} />,
  pos: <Receipt size={16} />,
  orders: <ShoppingBasket size={16} />,
  tables: <Table2 size={16} />,
  kitchen: <Soup size={16} />,
  inventory: <Package2 size={16} />,
  suppliers: <Truck size={16} />,
  reservations: <CalendarClock size={16} />,
  staff: <Briefcase size={16} />,
  customers: <Users size={16} />,
  reports: <BarChart3 size={16} />,
  settings: <Settings size={16} />,
};

interface DashboardSidebarProps {
  user: SessionUser;
}

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  const pathname = usePathname();
  const modules = getAccessibleModules(user.role);

  return (
    <aside className="dashboard-sidebar no-print">
      <div className="sidebar-brand">
        <UtensilsCrossed size={18} />
        <div>
          <div style={{ fontWeight: 800, fontSize: "0.92rem" }}>RestaurantOS Nepal</div>
          <div style={{ fontSize: "0.72rem", color: "#a9bcdf" }}>{user.role}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {modules.map((module) => {
          const href = DASHBOARD_ROUTE_MAP[module];
          const isActive = pathname === href;

          return (
            <Link
              key={module}
              href={href}
              className={cn("sidebar-link", isActive && "sidebar-link-active")}
            >
              {iconMap[module]}
              <span className="sidebar-label">{DASHBOARD_LABEL_MAP[module]}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

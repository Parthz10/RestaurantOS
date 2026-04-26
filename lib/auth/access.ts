import { RoleName } from "@/lib/database/types";

export type DashboardModule =
  | "dashboard"
  | "pos"
  | "orders"
  | "tables"
  | "kitchen"
  | "inventory"
  | "suppliers"
  | "reservations"
  | "staff"
  | "customers"
  | "reports"
  | "settings";

const MODULE_ACCESS: Record<RoleName, DashboardModule[]> = {
  Admin: [
    "dashboard",
    "pos",
    "orders",
    "tables",
    "kitchen",
    "inventory",
    "suppliers",
    "reservations",
    "staff",
    "customers",
    "reports",
    "settings",
  ],
  Manager: [
    "dashboard",
    "pos",
    "orders",
    "tables",
    "kitchen",
    "inventory",
    "suppliers",
    "reservations",
    "staff",
    "customers",
    "reports",
  ],
  Cashier: ["dashboard", "pos", "orders", "customers", "reports"],
  Waiter: ["dashboard", "pos", "tables", "reservations", "customers"],
  "Kitchen Staff": ["dashboard", "kitchen", "orders"],
  "Inventory Manager": ["dashboard", "inventory", "suppliers", "reports"],
};

export const DASHBOARD_ROUTE_MAP: Record<DashboardModule, string> = {
  dashboard: "/dashboard",
  pos: "/dashboard/pos",
  orders: "/dashboard/orders",
  tables: "/dashboard/tables",
  kitchen: "/dashboard/kitchen",
  inventory: "/dashboard/inventory",
  suppliers: "/dashboard/suppliers",
  reservations: "/dashboard/reservations",
  staff: "/dashboard/staff",
  customers: "/dashboard/customers",
  reports: "/dashboard/reports",
  settings: "/dashboard/settings",
};

export const DASHBOARD_LABEL_MAP: Record<DashboardModule, string> = {
  dashboard: "Dashboard",
  pos: "POS Billing",
  orders: "Orders",
  tables: "Tables",
  kitchen: "Kitchen Display",
  inventory: "Inventory",
  suppliers: "Suppliers",
  reservations: "Reservations",
  staff: "Staff Management",
  customers: "Customers",
  reports: "Reports",
  settings: "Settings",
};

export function getAccessibleModules(role: RoleName): DashboardModule[] {
  return MODULE_ACCESS[role] ?? [];
}

export function canAccessModule(role: RoleName, module: DashboardModule) {
  return getAccessibleModules(role).includes(module);
}

export function toDashboardModule(pathname: string): DashboardModule {
  const parts = pathname.split("/").filter(Boolean);
  const segment = parts[1];

  if (!segment) {
    return "dashboard";
  }

  const knownModules = Object.keys(DASHBOARD_ROUTE_MAP) as DashboardModule[];
  return knownModules.includes(segment as DashboardModule)
    ? (segment as DashboardModule)
    : "dashboard";
}

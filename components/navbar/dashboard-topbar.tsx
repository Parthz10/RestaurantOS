"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Bell, LogOut } from "lucide-react";
import { DashboardModule, DASHBOARD_LABEL_MAP } from "@/lib/auth/access";
import { SessionUser } from "@/lib/auth/session";
import { useSession } from "@/components/forms/session-provider";

interface DashboardTopbarProps {
  currentModule: DashboardModule;
  user: SessionUser;
}

export function DashboardTopbar({ currentModule, user }: DashboardTopbarProps) {
  const {
    activeBranchId,
    accessibleBranches,
    setActiveBranchId,
    logout,
  } = useSession();

  const currentTitle = DASHBOARD_LABEL_MAP[currentModule];

  const branchLabel = useMemo(
    () => accessibleBranches.find((entry) => entry.id === activeBranchId)?.branch_name,
    [accessibleBranches, activeBranchId],
  );

  return (
    <header className="dashboard-topbar no-print">
      <div>
        <h1 style={{ fontSize: "1.28rem" }}>{currentTitle}</h1>
        <p style={{ fontSize: "0.85rem", marginTop: "0.2rem" }}>
          {branchLabel ?? "Branch"} | {user.fullName}
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexWrap: "wrap" }}>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span className="label" style={{ marginBottom: 0 }}>
            Active Branch
          </span>
          <select
            className="field"
            value={activeBranchId}
            onChange={(event) => setActiveBranchId(event.target.value)}
          >
            {accessibleBranches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.branch_name}
              </option>
            ))}
          </select>
        </label>

        <button className="btn btn-ghost" type="button" aria-label="Notifications">
          <Bell size={15} />
          Alerts
        </button>

        <Link href="/home" className="btn btn-secondary">
          Website
        </Link>

        <button className="btn btn-danger" type="button" onClick={logout}>
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </header>
  );
}

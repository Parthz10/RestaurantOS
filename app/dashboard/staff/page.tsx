"use client";

import { useEffect, useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { DataTable } from "@/components/tables/data-table";
import {
  getRoleName,
  getUsersByBranch,
  orders,
} from "@/lib/database/mock-data";
import { User } from "@/lib/database/types";
import { formatDateTime } from "@/lib/utils";
import { useSession } from "@/components/forms/session-provider";
import { getScopedBranchId } from "@/lib/auth/scope";

export default function StaffPage() {
  const { user, activeBranchId } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const [staffRows, setStaffRows] = useState<User[]>(() => getUsersByBranch(scopeBranchId));

  useEffect(() => {
    setStaffRows(getUsersByBranch(scopeBranchId));
  }, [scopeBranchId]);

  const staffMetrics = useMemo(() => {
    return staffRows.map((staff) => ({
      id: staff.id,
      handledOrders: orders.filter((order) => order.created_by === staff.id).length,
    }));
  }, [staffRows]);

  const addStaffMember = () => {
    setStaffRows((current) => [
      {
        id: `user_live_${Date.now()}`,
        full_name: "New Team Member",
        email: `new.staff.${Date.now()}@restaurantosnepal.com`,
        phone: "+977-9800000000",
        password_hash: "hashed",
        role_id: "role_waiter",
        branch_id: scopeBranchId,
        created_at: new Date().toISOString(),
      },
      ...current,
    ]);
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="Staff Management"
        subtitle="Role-based staff profiles, performance visibility, and branch assignment"
        action={
          <button className="btn btn-primary" type="button" onClick={addStaffMember}>
            <UserPlus size={14} />
            Add Staff
          </button>
        }
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Staff Count</div>
          <div className="kpi-value">{staffRows.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Managers</div>
          <div className="kpi-value">
            {staffRows.filter((entry) => getRoleName(entry.role_id) === "Manager").length}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Kitchen Team</div>
          <div className="kpi-value">
            {staffRows.filter((entry) => getRoleName(entry.role_id) === "Kitchen Staff").length}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Cashiers</div>
          <div className="kpi-value">
            {staffRows.filter((entry) => getRoleName(entry.role_id) === "Cashier").length}
          </div>
        </div>
      </section>

      <section className="card card-padding">
        <DataTable
          data={staffRows}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "name",
              header: "Name",
              render: (row) => (
                <div>
                  <div style={{ fontWeight: 700 }}>{row.full_name}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{row.email}</div>
                </div>
              ),
            },
            {
              key: "role",
              header: "Role",
              render: (row) => <span className="pill pill-brand">{getRoleName(row.role_id)}</span>,
            },
            {
              key: "phone",
              header: "Phone",
              render: (row) => row.phone,
            },
            {
              key: "orders",
              header: "Orders Handled",
              render: (row) =>
                staffMetrics.find((metric) => metric.id === row.id)?.handledOrders ?? 0,
            },
            {
              key: "joined",
              header: "Created",
              render: (row) => formatDateTime(row.created_at),
            },
          ]}
        />
      </section>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Gift } from "lucide-react";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { DataTable } from "@/components/tables/data-table";
import { customerProfiles } from "@/lib/database/mock-data";
import { CustomerProfile } from "@/lib/database/types";
import { formatCurrencyNPR, formatDateTime } from "@/lib/utils";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerProfile[]>(customerProfiles);

  const metrics = useMemo(() => {
    const totalLtv = customers.reduce((sum, customer) => sum + customer.lifetime_value, 0);
    const avgOrders = customers.length
      ? Math.round(customers.reduce((sum, customer) => sum + customer.total_orders, 0) / customers.length)
      : 0;
    const highValue = customers.filter((customer) => customer.lifetime_value >= 25000).length;

    return {
      totalCustomers: customers.length,
      totalLtv,
      avgOrders,
      highValue,
    };
  }, [customers]);

  const rewardCustomer = (customerId: string) => {
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === customerId
          ? {
              ...customer,
              loyalty_points: customer.loyalty_points + 50,
            }
          : customer,
      ),
    );
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="Customers"
        subtitle="Track repeat guests, loyalty points, and customer lifetime value"
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Customers</div>
          <div className="kpi-value">{metrics.totalCustomers}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Combined LTV</div>
          <div className="kpi-value">{formatCurrencyNPR(metrics.totalLtv)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Avg Orders / Customer</div>
          <div className="kpi-value">{metrics.avgOrders}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">High Value Customers</div>
          <div className="kpi-value">{metrics.highValue}</div>
        </div>
      </section>

      <section className="card card-padding">
        <DataTable
          data={customers}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "customer",
              header: "Customer",
              render: (row) => (
                <div>
                  <div style={{ fontWeight: 700 }}>{row.full_name}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{row.phone}</div>
                </div>
              ),
            },
            {
              key: "lastVisit",
              header: "Last Visit",
              render: (row) => formatDateTime(row.last_visit),
            },
            {
              key: "orders",
              header: "Orders",
              render: (row) => row.total_orders,
            },
            {
              key: "ltv",
              header: "Lifetime Value",
              render: (row) => formatCurrencyNPR(row.lifetime_value),
            },
            {
              key: "loyalty",
              header: "Loyalty",
              render: (row) => (
                <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <span className="pill pill-success">{row.loyalty_points} pts</span>
                  <button className="btn btn-ghost" type="button" onClick={() => rewardCustomer(row.id)}>
                    <Gift size={14} />
                    +50
                  </button>
                </div>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}

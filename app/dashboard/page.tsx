"use client";

import { useMemo } from "react";
import { MetricCard } from "@/components/dashboard-cards/metric-card";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { MiniLineChart } from "@/components/charts/mini-line-chart";
import { SimpleBarChart } from "@/components/charts/simple-bar-chart";
import { HorizontalBars } from "@/components/charts/horizontal-bars";
import { DataTable } from "@/components/tables/data-table";
import {
  getBestSellingItems,
  getBranchPerformance,
  getDashboardOverview,
  getLowStockRows,
  getMonthlyRevenue,
  getPendingKitchenOrders,
  getRecentOrders,
  getWeeklySales,
} from "@/lib/analytics/metrics";
import { getBranchLabel, getTableLabel } from "@/lib/database/selectors";
import { useSession } from "@/components/forms/session-provider";
import { formatCurrencyNPR, formatDateTime } from "@/lib/utils";
import { getOrderStatusPill } from "@/lib/ui";

export default function DashboardPage() {
  const { activeBranchId, user } = useSession();

  const scopeBranchId = user?.role === "Admin" ? activeBranchId : user?.branchId ?? activeBranchId;

  const overview = useMemo(() => getDashboardOverview(scopeBranchId), [scopeBranchId]);
  const weeklySales = useMemo(() => getWeeklySales(scopeBranchId), [scopeBranchId]);
  const monthlyRevenue = useMemo(() => getMonthlyRevenue(scopeBranchId), [scopeBranchId]);
  const bestSelling = useMemo(() => getBestSellingItems(scopeBranchId), [scopeBranchId]);
  const branchPerformance = useMemo(() => getBranchPerformance(), []);
  const recentOrders = useMemo(() => getRecentOrders(scopeBranchId), [scopeBranchId]);
  const pendingKitchen = useMemo(() => getPendingKitchenOrders(scopeBranchId), [scopeBranchId]);
  const lowStockRows = useMemo(() => getLowStockRows(scopeBranchId), [scopeBranchId]);

  return (
    <div className="content-grid">
      <SectionHeading
        title="Operations Snapshot"
        subtitle="Real-time branch metrics from billing, kitchen, and inventory"
      />

      <section className="kpi-grid">
        <MetricCard
          title="Today Revenue"
          value={formatCurrencyNPR(overview.todayRevenue)}
          note="Paid transactions only"
        />
        <MetricCard title="Orders Today" value={String(overview.ordersToday)} note="All order types" />
        <MetricCard title="Active Tables" value={String(overview.activeTables)} note="Occupied now" />
        <MetricCard
          title="Low Stock Alerts"
          value={String(overview.lowStockCount)}
          note="Needs purchase action"
        />
      </section>

      <section className="grid-2">
        <div>
          <SectionHeading title="Weekly Sales" subtitle="Last 7 days performance" />
          <SimpleBarChart data={weeklySales} />
        </div>
        <div>
          <SectionHeading title="Monthly Revenue" subtitle="Last 6 months trend" />
          <MiniLineChart data={monthlyRevenue} />
        </div>
      </section>

      <section className="grid-2">
        <div>
          <SectionHeading title="Best-Selling Items" subtitle="Most ordered menu items" />
          <HorizontalBars data={bestSelling.slice(0, 6)} />
        </div>

        <div>
          <SectionHeading title="Branch Performance" subtitle="Revenue by city" />
          <HorizontalBars data={branchPerformance} />
        </div>
      </section>

      <section className="grid-2">
        <div className="card card-padding">
          <SectionHeading title="Recent Orders" subtitle="Latest order activity" />
          <DataTable
            data={recentOrders.slice(0, 8)}
            rowKey={(row) => row.id}
            columns={[
              {
                key: "order",
                header: "Order",
                render: (row) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>{row.id}</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      {formatDateTime(row.created_at)}
                    </div>
                  </div>
                ),
              },
              {
                key: "branch",
                header: "Branch / Table",
                render: (row) => (
                  <div>
                    <div>{getBranchLabel(row.branch_id)}</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      {getTableLabel(row.table_id)}
                    </div>
                  </div>
                ),
              },
              {
                key: "amount",
                header: "Amount",
                render: (row) => formatCurrencyNPR(row.total_amount),
              },
              {
                key: "status",
                header: "Status",
                render: (row) => (
                  <span className={getOrderStatusPill(row.order_status)}>{row.order_status}</span>
                ),
              },
            ]}
          />
        </div>

        <div className="card card-padding">
          <SectionHeading title="Pending Kitchen Orders" subtitle="Orders waiting in KDS" />
          <DataTable
            data={pendingKitchen.slice(0, 8)}
            rowKey={(row) => row.id}
            columns={[
              {
                key: "order",
                header: "Order ID",
                render: (row) => row.id,
              },
              {
                key: "type",
                header: "Type",
                render: (row) => row.order_type,
              },
              {
                key: "customer",
                header: "Customer",
                render: (row) => row.customer_name,
              },
              {
                key: "status",
                header: "Kitchen Status",
                render: (row) => (
                  <span className={getOrderStatusPill(row.order_status)}>{row.order_status}</span>
                ),
              },
            ]}
          />
        </div>
      </section>

      <section className="card card-padding">
        <SectionHeading title="Low Stock Inventory" subtitle="Immediate purchasing requirements" />
        <DataTable
          data={lowStockRows}
          rowKey={(row) => row.id}
          columns={[
            { key: "item", header: "Item", render: (row) => row.item_name },
            { key: "branch", header: "Branch", render: (row) => getBranchLabel(row.branch_id) },
            {
              key: "stock",
              header: "Current / Min",
              render: (row) => `${row.current_stock} ${row.unit} / ${row.minimum_stock} ${row.unit}`,
            },
            {
              key: "severity",
              header: "Alert",
              render: (row) =>
                row.current_stock < row.minimum_stock ? (
                  <span className="pill pill-danger">Critical</span>
                ) : (
                  <span className="pill pill-warning">At threshold</span>
                ),
            },
          ]}
        />
      </section>
    </div>
  );
}

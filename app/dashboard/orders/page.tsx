"use client";

import { useEffect, useMemo, useState } from "react";
import { DataTable } from "@/components/tables/data-table";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { getOrdersByBranch } from "@/lib/database/mock-data";
import { Order, OrderStatus } from "@/lib/database/types";
import { formatCurrencyNPR, formatDateTime } from "@/lib/utils";
import { getScopedBranchId } from "@/lib/auth/scope";
import { useSession } from "@/components/forms/session-provider";
import { getOrderStatusPill, getPaymentStatusPill } from "@/lib/ui";
import { getTableLabel } from "@/lib/database/selectors";

const orderStatusOptions: Array<OrderStatus | "all"> = [
  "all",
  "pending",
  "preparing",
  "ready",
  "served",
  "completed",
  "cancelled",
];

export default function OrdersPage() {
  const { user, activeBranchId } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const [orders, setOrders] = useState<Order[]>(() =>
    getOrdersByBranch(scopeBranchId)
      .slice()
      .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)),
  );
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "dine-in" | "takeaway" | "delivery">("all");
  const [paymentFilter, setPaymentFilter] = useState<"all" | "paid" | "pending" | "failed" | "refunded">(
    "all",
  );

  useEffect(() => {
    setOrders(
      getOrdersByBranch(scopeBranchId)
        .slice()
        .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)),
    );
  }, [scopeBranchId]);

  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          (statusFilter === "all" || order.order_status === statusFilter) &&
          (typeFilter === "all" || order.order_type === typeFilter) &&
          (paymentFilter === "all" || order.payment_status === paymentFilter),
      ),
    [orders, paymentFilter, statusFilter, typeFilter],
  );

  const stats = useMemo(() => {
    const total = filteredOrders.reduce((sum, entry) => sum + entry.total_amount, 0);
    return {
      total,
      totalOrders: filteredOrders.length,
      pendingKitchen: filteredOrders.filter((entry) =>
        ["pending", "preparing", "ready"].includes(entry.order_status),
      ).length,
      refunds: filteredOrders.filter((entry) => entry.payment_status === "refunded").length,
    };
  }, [filteredOrders]);

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? {
              ...order,
              order_status: status,
            }
          : order,
      ),
    );
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="Orders"
        subtitle="Live order timeline with payment visibility and workflow controls"
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Filtered Revenue</div>
          <div className="kpi-value">{formatCurrencyNPR(stats.total)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Orders</div>
          <div className="kpi-value">{stats.totalOrders}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Kitchen Queue</div>
          <div className="kpi-value">{stats.pendingKitchen}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Refunded</div>
          <div className="kpi-value">{stats.refunds}</div>
        </div>
      </section>

      <section className="card card-padding">
        <div className="grid-4">
          <label>
            <span className="label">Order Status</span>
            <select
              className="field"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
            >
              {orderStatusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="label">Order Type</span>
            <select
              className="field"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}
            >
              <option value="all">all</option>
              <option value="dine-in">dine-in</option>
              <option value="takeaway">takeaway</option>
              <option value="delivery">delivery</option>
            </select>
          </label>

          <label>
            <span className="label">Payment</span>
            <select
              className="field"
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value as typeof paymentFilter)}
            >
              <option value="all">all</option>
              <option value="paid">paid</option>
              <option value="pending">pending</option>
              <option value="failed">failed</option>
              <option value="refunded">refunded</option>
            </select>
          </label>

          <div>
            <span className="label">Online Integrations</span>
            <div className="grid" style={{ gap: "0.35rem" }}>
              <span className="pill pill-success">Foodmandu sync: active</span>
              <span className="pill">Pathao Food: staged</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card card-padding">
        <DataTable
          data={filteredOrders}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "order",
              header: "Order",
              render: (row) => (
                <div>
                  <div style={{ fontWeight: 700 }}>{row.id}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{formatDateTime(row.created_at)}</div>
                </div>
              ),
            },
            {
              key: "customer",
              header: "Customer",
              render: (row) => (
                  <div>
                    <div>{row.customer_name}</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      {row.order_type} | {getTableLabel(row.table_id)}
                    </div>
                  </div>
                ),
            },
            {
              key: "amount",
              header: "Amount",
              render: (row) => (
                <div>
                  <div>{formatCurrencyNPR(row.total_amount)}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{row.payment_method}</div>
                </div>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (row) => (
                <div className="grid" style={{ gap: "0.35rem" }}>
                  <span className={getOrderStatusPill(row.order_status)}>{row.order_status}</span>
                  <span className={getPaymentStatusPill(row.payment_status)}>{row.payment_status}</span>
                </div>
              ),
            },
            {
              key: "workflow",
              header: "Workflow",
              render: (row) => (
                <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                  {row.order_status !== "completed" ? (
                    <button
                      className="btn btn-secondary"
                      type="button"
                      onClick={() => updateOrderStatus(row.id, "completed")}
                    >
                      Complete
                    </button>
                  ) : null}
                  {row.order_status !== "cancelled" ? (
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => updateOrderStatus(row.id, "cancelled")}
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}

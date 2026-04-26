"use client";

import { useEffect, useMemo, useState } from "react";
import { Flame, TimerReset } from "lucide-react";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { getOrdersByBranch } from "@/lib/database/mock-data";
import { getDetailedOrderItems } from "@/lib/database/selectors";
import { Order, OrderStatus } from "@/lib/database/types";
import { useSession } from "@/components/forms/session-provider";
import { getScopedBranchId } from "@/lib/auth/scope";
import { formatTime } from "@/lib/utils";
import { getOrderStatusPill } from "@/lib/ui";

const kitchenStatuses: OrderStatus[] = ["pending", "preparing", "ready", "served"];

function nextKitchenStatus(status: OrderStatus): OrderStatus {
  if (status === "pending") {
    return "preparing";
  }
  if (status === "preparing") {
    return "ready";
  }
  if (status === "ready") {
    return "served";
  }
  return status;
}

export default function KitchenPage() {
  const { user, activeBranchId } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const [orders, setOrders] = useState<Order[]>(() =>
    getOrdersByBranch(scopeBranchId).filter((order) => kitchenStatuses.includes(order.order_status)),
  );
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => setTick((count) => count + 1), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setOrders(getOrdersByBranch(scopeBranchId).filter((order) => kitchenStatuses.includes(order.order_status)));
  }, [scopeBranchId]);

  const getAgeMinutes = (createdAt: string, nowMs: number) => {
    return Math.max(0, Math.floor((nowMs - new Date(createdAt).getTime()) / 60_000));
  };

  const grouped = useMemo(() => {
    const nowMs = Date.now() + tick;
    const byStatus = new Map<OrderStatus, Order[]>();
    kitchenStatuses.forEach((status) => byStatus.set(status, []));

    orders.forEach((order) => {
      byStatus.get(order.order_status)?.push(order);
    });

    kitchenStatuses.forEach((status) => {
      const bucket = byStatus.get(status) ?? [];
      bucket.sort((a, b) => {
        const urgencyA = getAgeMinutes(a.created_at, nowMs) + getDetailedOrderItems(a.id).length * 2;
        const urgencyB = getAgeMinutes(b.created_at, nowMs) + getDetailedOrderItems(b.id).length * 2;
        return urgencyB - urgencyA;
      });
    });

    return byStatus;
  }, [orders, tick]);

  const kpi = useMemo(() => {
    const nowMs = Date.now() + tick;
    const lateOrders = orders.filter((order) => getAgeMinutes(order.created_at, nowMs) > 20).length;
    const avgPrep =
      orders.length === 0
        ? 0
        : Math.round(
            orders.reduce((sum, order) => sum + getAgeMinutes(order.created_at, nowMs), 0) /
              orders.length,
          );

    return {
      incoming: orders.filter((order) => order.order_status === "pending").length,
      preparing: orders.filter((order) => order.order_status === "preparing").length,
      ready: orders.filter((order) => order.order_status === "ready").length,
      lateOrders,
      avgPrep,
    };
  }, [orders, tick]);

  const advanceStatus = (orderId: string) => {
    setOrders((current) =>
      current
        .map((order) =>
          order.id === orderId
            ? {
                ...order,
                order_status: nextKitchenStatus(order.order_status),
              }
            : order,
        )
        .filter((order) => order.order_status !== "served"),
    );
  };

  const resetToPending = (orderId: string) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? {
              ...order,
              order_status: "pending",
            }
          : order,
      ),
    );
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="Kitchen Display System"
        subtitle="Incoming tickets, prep timers, special notes, and station priorities"
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Incoming</div>
          <div className="kpi-value">{kpi.incoming}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Preparing</div>
          <div className="kpi-value">{kpi.preparing}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Ready to Serve</div>
          <div className="kpi-value">{kpi.ready}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Orders Over 20 Min</div>
          <div className="kpi-value">{kpi.lateOrders}</div>
          <div className="kpi-note">Avg prep: {kpi.avgPrep} min</div>
        </div>
      </section>

      <section className="grid-4">
        {kitchenStatuses.map((status) => (
          <div className="card card-padding" key={status}>
            <div className="section-header" style={{ marginBottom: "0.6rem" }}>
              <h3 style={{ fontSize: "1rem", textTransform: "capitalize" }}>{status}</h3>
              <span className={getOrderStatusPill(status)}>{(grouped.get(status) ?? []).length}</span>
            </div>

            <div className="grid" style={{ gap: "0.55rem" }}>
              {(grouped.get(status) ?? []).length === 0 ? (
                <p style={{ fontSize: "0.82rem" }}>No orders in this lane.</p>
              ) : null}

              {(grouped.get(status) ?? []).map((order) => {
                const lines = getDetailedOrderItems(order.id);
                const ageMinutes = getAgeMinutes(order.created_at, Date.now() + tick);
                const isUrgent = ageMinutes > 18;

                return (
                  <article key={order.id} className="card card-padding" style={{ padding: "0.7rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "0.4rem" }}>
                      <strong style={{ fontSize: "0.88rem" }}>{order.id}</strong>
                      <span className={isUrgent ? "pill pill-danger" : "pill pill-brand"}>
                        <Flame size={12} />
                        {isUrgent ? "High" : "Normal"}
                      </span>
                    </div>

                    <p style={{ marginTop: "0.3rem", fontSize: "0.78rem" }}>
                      {order.order_type} | {order.customer_name}
                    </p>
                    <p style={{ fontSize: "0.78rem" }}>
                      Placed {ageMinutes} min ago ({formatTime(order.created_at)})
                    </p>

                    <div style={{ marginTop: "0.45rem" }}>
                      {lines.map((line) => (
                        <div key={line.id} style={{ fontSize: "0.77rem", marginBottom: "0.28rem" }}>
                          {line.item_name} x{line.quantity}
                          {line.kitchen_notes ? (
                            <span style={{ color: "#b45309" }}> | note: {line.kitchen_notes}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: "0.55rem", display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                      {status !== "served" ? (
                        <button className="btn btn-secondary" type="button" onClick={() => advanceStatus(order.id)}>
                          Next Status
                        </button>
                      ) : null}
                      {status !== "pending" ? (
                        <button className="btn btn-ghost" type="button" onClick={() => resetToPending(order.id)}>
                          <TimerReset size={13} />
                          Reset
                        </button>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

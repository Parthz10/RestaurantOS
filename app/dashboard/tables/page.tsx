"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Combine, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { TableQrCard } from "@/components/qr-generator/table-qr-card";
import {
  getReservationsByBranch,
  getTablesByBranch,
  getUser,
} from "@/lib/database/mock-data";
import { Reservation, RestaurantTable, TableStatus } from "@/lib/database/types";
import { useSession } from "@/components/forms/session-provider";
import { getScopedBranchId } from "@/lib/auth/scope";
import { formatDateTime } from "@/lib/utils";
import { getTableStatusPill } from "@/lib/ui";

const tableStatusFlow: TableStatus[] = ["available", "occupied", "reserved", "cleaning"];

export default function TablesPage() {
  const { user, activeBranchId, activeBranch } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const [tables, setTables] = useState<RestaurantTable[]>(() => getTablesByBranch(scopeBranchId));
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    getReservationsByBranch(scopeBranchId),
  );

  useEffect(() => {
    setTables(getTablesByBranch(scopeBranchId));
    setReservations(getReservationsByBranch(scopeBranchId));
  }, [scopeBranchId]);

  const tableSummary = useMemo(() => {
    return {
      available: tables.filter((table) => table.status === "available").length,
      occupied: tables.filter((table) => table.status === "occupied").length,
      reserved: tables.filter((table) => table.status === "reserved").length,
      cleaning: tables.filter((table) => table.status === "cleaning").length,
    };
  }, [tables]);

  const cycleStatus = (tableId: string) => {
    setTables((current) =>
      current.map((table) => {
        if (table.id !== tableId) {
          return table;
        }

        const currentIndex = tableStatusFlow.indexOf(table.status);
        const nextStatus = tableStatusFlow[(currentIndex + 1) % tableStatusFlow.length];
        return { ...table, status: nextStatus };
      }),
    );
  };

  const assignWaiter = (tableId: string, waiterName: string) => {
    setTables((current) =>
      current.map((table) =>
        table.id === tableId
          ? {
              ...table,
              assigned_waiter_id: waiterName,
            }
          : table,
      ),
    );
  };

  const moveTable = (fromTableId: string, toTableId: string) => {
    setTables((current) =>
      current.map((table) => {
        if (table.id === fromTableId) {
          return { ...table, status: "available" };
        }
        if (table.id === toTableId) {
          return { ...table, status: "occupied" };
        }
        return table;
      }),
    );
  };

  const mergeTables = (tableAId: string, tableBId: string) => {
    setTables((current) =>
      current.map((table) => {
        if (table.id === tableAId) {
          return {
            ...table,
            table_number: `${table.table_number}+${
              current.find((entry) => entry.id === tableBId)?.table_number ?? ""
            }`,
            capacity:
              table.capacity +
              (current.find((entry) => entry.id === tableBId)?.capacity ?? 0),
            status: "occupied",
          };
        }

        if (table.id === tableBId) {
          return {
            ...table,
            status: "cleaning",
          };
        }

        return table;
      }),
    );
  };

  const confirmReservation = (reservationId: string) => {
    setReservations((current) =>
      current.map((reservation) =>
        reservation.id === reservationId ? { ...reservation, status: "confirmed" } : reservation,
      ),
    );
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="Table Management"
        subtitle="Live floor map, reservations, waiter assignment, and QR ordering setup"
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Available</div>
          <div className="kpi-value">{tableSummary.available}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Occupied</div>
          <div className="kpi-value">{tableSummary.occupied}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Reserved</div>
          <div className="kpi-value">{tableSummary.reserved}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Cleaning</div>
          <div className="kpi-value">{tableSummary.cleaning}</div>
        </div>
      </section>

      <section className="card card-padding">
        <SectionHeading title="Live Table Grid" subtitle="Tap status to cycle through workflow" />
        <div className="grid-3">
          {tables.map((table) => {
            const assignedWaiter = table.assigned_waiter_id
              ? getUser(table.assigned_waiter_id)?.full_name ?? table.assigned_waiter_id
              : "Unassigned";

            return (
              <article key={table.id} className="table-tile">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3 style={{ fontSize: "1rem" }}>{table.table_number}</h3>
                  <span className={getTableStatusPill(table.status)}>{table.status}</span>
                </div>
                <p style={{ marginTop: "0.45rem", fontSize: "0.83rem" }}>Capacity: {table.capacity}</p>
                <p style={{ marginTop: "0.2rem", fontSize: "0.83rem" }}>Waiter: {assignedWaiter}</p>

                <div style={{ marginTop: "0.7rem", display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                  <button className="btn btn-secondary" type="button" onClick={() => cycleStatus(table.id)}>
                    <Sparkles size={14} />
                    Toggle Status
                  </button>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() => assignWaiter(table.id, "Rotating Waiter")}
                  >
                    Assign Waiter
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {tables.length >= 2 ? (
          <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => moveTable(tables[0].id, tables[1].id)}
            >
              <ArrowRightLeft size={14} />
              Move Table {tables[0].table_number} to {tables[1].table_number}
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => mergeTables(tables[0].id, tables[1].id)}
            >
              <Combine size={14} />
              Merge {tables[0].table_number} + {tables[1].table_number}
            </button>
          </div>
        ) : null}
      </section>

      <section className="grid-2">
        <div className="card card-padding">
          <SectionHeading title="Reservation Schedule" subtitle="Upcoming reservation queue" />

          <div className="grid" style={{ gap: "0.55rem" }}>
            {reservations.map((reservation) => (
              <article key={reservation.id} className="card card-padding" style={{ padding: "0.75rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                  <div>
                    <strong style={{ fontSize: "0.92rem" }}>{reservation.customer_name}</strong>
                    <p style={{ fontSize: "0.78rem", marginTop: "0.2rem" }}>
                      {reservation.phone} | {reservation.guest_count} guests
                    </p>
                  </div>
                  <span className={reservation.status === "confirmed" ? "pill pill-success" : "pill pill-warning"}>
                    {reservation.status}
                  </span>
                </div>
                <p style={{ marginTop: "0.35rem", fontSize: "0.8rem" }}>
                  Table {tables.find((table) => table.id === reservation.table_id)?.table_number} |
                  {" "}
                  {formatDateTime(reservation.reservation_date)}
                </p>
                {reservation.status !== "confirmed" ? (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    style={{ marginTop: "0.55rem" }}
                    onClick={() => confirmReservation(reservation.id)}
                  >
                    Confirm Reservation
                  </button>
                ) : null}
              </article>
            ))}
          </div>
        </div>

        <div className="card card-padding">
          <SectionHeading title="QR Ordering" subtitle="Generate print-ready table QR cards" />

          <div className="grid-2">
            {tables.slice(0, 4).map((table) => (
              <TableQrCard
                key={table.id}
                branchId={scopeBranchId}
                branchName={activeBranch?.branch_name ?? "Branch"}
                tableNumber={table.table_number}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

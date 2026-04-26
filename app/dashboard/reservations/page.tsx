"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { DataTable } from "@/components/tables/data-table";
import {
  getReservationsByBranch,
  getTablesByBranch,
} from "@/lib/database/mock-data";
import { Reservation } from "@/lib/database/types";
import { formatDateTime } from "@/lib/utils";
import { useSession } from "@/components/forms/session-provider";
import { getScopedBranchId } from "@/lib/auth/scope";

export default function ReservationsPage() {
  const { user, activeBranchId } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const [reservations, setReservations] = useState<Reservation[]>(() =>
    getReservationsByBranch(scopeBranchId)
      .slice()
      .sort((a, b) => +new Date(a.reservation_date) - +new Date(b.reservation_date)),
  );

  useEffect(() => {
    setReservations(
      getReservationsByBranch(scopeBranchId)
        .slice()
        .sort((a, b) => +new Date(a.reservation_date) - +new Date(b.reservation_date)),
    );
  }, [scopeBranchId]);

  const tables = useMemo(() => getTablesByBranch(scopeBranchId), [scopeBranchId]);

  const stats = useMemo(() => {
    return {
      total: reservations.length,
      pending: reservations.filter((entry) => entry.status === "pending").length,
      confirmed: reservations.filter((entry) => entry.status === "confirmed").length,
      seated: reservations.filter((entry) => entry.status === "seated").length,
    };
  }, [reservations]);

  const updateReservationStatus = (reservationId: string, status: Reservation["status"]) => {
    setReservations((current) =>
      current.map((reservation) =>
        reservation.id === reservationId
          ? {
              ...reservation,
              status,
            }
          : reservation,
      ),
    );
  };

  const createReservation = () => {
    if (tables.length === 0) {
      return;
    }

    const table = tables[0];
    setReservations((current) => [
      {
        id: `res_live_${Date.now()}`,
        table_id: table.id,
        customer_name: "New Guest",
        phone: "+977-9800000000",
        reservation_date: new Date(Date.now() + 86_400_000).toISOString(),
        reservation_time: "19:00",
        guest_count: 2,
        status: "pending",
      },
      ...current,
    ]);
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="Reservations"
        subtitle="Plan guest flow, assign tables, and manage upcoming bookings"
        action={
          <button className="btn btn-primary" type="button" onClick={createReservation}>
            <Plus size={14} />
            New Reservation
          </button>
        }
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Total</div>
          <div className="kpi-value">{stats.total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Pending</div>
          <div className="kpi-value">{stats.pending}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Confirmed</div>
          <div className="kpi-value">{stats.confirmed}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Seated</div>
          <div className="kpi-value">{stats.seated}</div>
        </div>
      </section>

      <section className="card card-padding">
        <DataTable
          data={reservations}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "guest",
              header: "Guest",
              render: (row) => (
                <div>
                  <div style={{ fontWeight: 700 }}>{row.customer_name}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{row.phone}</div>
                </div>
              ),
            },
            {
              key: "table",
              header: "Table",
              render: (row) => tables.find((table) => table.id === row.table_id)?.table_number ?? "Unknown",
            },
            {
              key: "time",
              header: "Date & Time",
              render: (row) => (
                <div>
                  <div>{formatDateTime(row.reservation_date)}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{row.reservation_time}</div>
                </div>
              ),
            },
            {
              key: "guests",
              header: "Guests",
              render: (row) => row.guest_count,
            },
            {
              key: "status",
              header: "Status",
              render: (row) =>
                row.status === "confirmed" ? (
                  <span className="pill pill-success">confirmed</span>
                ) : row.status === "pending" ? (
                  <span className="pill pill-warning">pending</span>
                ) : row.status === "cancelled" ? (
                  <span className="pill pill-danger">cancelled</span>
                ) : (
                  <span className="pill">seated</span>
                ),
            },
            {
              key: "actions",
              header: "Actions",
              render: (row) => (
                <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                  {row.status !== "confirmed" ? (
                    <button
                      className="btn btn-secondary"
                      type="button"
                      onClick={() => updateReservationStatus(row.id, "confirmed")}
                    >
                      Confirm
                    </button>
                  ) : null}
                  {row.status !== "seated" ? (
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => updateReservationStatus(row.id, "seated")}
                    >
                      Seat
                    </button>
                  ) : null}
                  {row.status !== "cancelled" ? (
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => updateReservationStatus(row.id, "cancelled")}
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

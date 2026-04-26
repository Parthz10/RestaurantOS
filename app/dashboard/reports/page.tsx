"use client";

import { useMemo } from "react";
import jsPDF from "jspdf";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { HorizontalBars } from "@/components/charts/horizontal-bars";
import { MiniLineChart } from "@/components/charts/mini-line-chart";
import { DataTable } from "@/components/tables/data-table";
import {
  getBestSellingItems,
  getMonthlyRevenue,
  getPeakHours,
  getStaffPerformance,
} from "@/lib/analytics/metrics";
import { getOrdersByBranch } from "@/lib/database/mock-data";
import { useSession } from "@/components/forms/session-provider";
import { getScopedBranchId } from "@/lib/auth/scope";
import { formatCurrencyNPR, formatDateTime } from "@/lib/utils";

function exportReportPdf(payload: {
  branch: string;
  generatedAt: string;
  totalRevenue: number;
  totalOrders: number;
  topItem: string;
}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  doc.setFontSize(18);
  doc.text("RestaurantOS Nepal - Reports", 42, 46);

  doc.setFontSize(11);
  doc.text(`Branch: ${payload.branch}`, 42, 74);
  doc.text(`Generated: ${payload.generatedAt}`, 42, 92);

  doc.text(`Total Revenue: ${formatCurrencyNPR(payload.totalRevenue)}`, 42, 128);
  doc.text(`Total Orders: ${payload.totalOrders}`, 42, 144);
  doc.text(`Best Seller: ${payload.topItem}`, 42, 160);

  doc.text("This export is generated from the phase 1 analytics module.", 42, 196);
  doc.save(`restaurantos-report-${Date.now()}.pdf`);
}

export default function ReportsPage() {
  const { user, activeBranchId, activeBranch } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const monthlyRevenue = useMemo(() => getMonthlyRevenue(scopeBranchId), [scopeBranchId]);
  const bestSelling = useMemo(() => getBestSellingItems(scopeBranchId), [scopeBranchId]);
  const peakHours = useMemo(() => getPeakHours(scopeBranchId), [scopeBranchId]);
  const staffPerformance = useMemo(() => getStaffPerformance(scopeBranchId), [scopeBranchId]);

  const orders = useMemo(() => getOrdersByBranch(scopeBranchId), [scopeBranchId]);
  const totalRevenue = orders
    .filter((order) => order.payment_status === "paid")
    .reduce((sum, order) => sum + order.total_amount, 0);

  return (
    <div className="content-grid">
      <SectionHeading
        title="Reports & Analytics"
        subtitle="Revenue trends, peak hour analysis, staff productivity, and export tools"
        action={
          <button
            className="btn btn-primary"
            type="button"
            onClick={() =>
              exportReportPdf({
                branch: activeBranch?.branch_name ?? "Branch",
                generatedAt: formatDateTime(new Date()),
                totalRevenue,
                totalOrders: orders.length,
                topItem: bestSelling[0]?.label ?? "N/A",
              })
            }
          >
            Export PDF Report
          </button>
        }
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Paid Revenue</div>
          <div className="kpi-value">{formatCurrencyNPR(totalRevenue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Order Count</div>
          <div className="kpi-value">{orders.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Best Seller</div>
          <div className="kpi-value" style={{ fontSize: "1.1rem" }}>
            {bestSelling[0]?.label ?? "-"}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Peak Hour</div>
          <div className="kpi-value">{peakHours[0]?.label ?? "-"}</div>
        </div>
      </section>

      <section className="grid-2">
        <div>
          <SectionHeading title="Monthly Revenue" subtitle="6-month trend" />
          <MiniLineChart data={monthlyRevenue} />
        </div>
        <div>
          <SectionHeading title="Best-Selling Items" subtitle="Top menu movers" />
          <HorizontalBars data={bestSelling.slice(0, 6)} />
        </div>
      </section>

      <section className="grid-2">
        <div>
          <SectionHeading title="Peak Business Hours" subtitle="Order density by hour" />
          <HorizontalBars data={peakHours.slice(0, 6)} />
        </div>
        <div className="card card-padding">
          <SectionHeading title="Staff Performance" subtitle="Orders handled by team" />
          <DataTable
            data={staffPerformance}
            rowKey={(row) => row.id}
            columns={[
              { key: "staff", header: "Staff", render: (row) => row.label },
              { key: "orders", header: "Orders", render: (row) => row.value },
            ]}
          />
        </div>
      </section>
    </div>
  );
}

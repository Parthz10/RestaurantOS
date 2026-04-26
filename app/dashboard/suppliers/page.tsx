"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { DataTable } from "@/components/tables/data-table";
import {
  getInventoryByBranch,
  getPurchasesByBranch,
  suppliers,
} from "@/lib/database/mock-data";
import { Supplier } from "@/lib/database/types";
import { useSession } from "@/components/forms/session-provider";
import { getScopedBranchId } from "@/lib/auth/scope";
import { formatCurrencyNPR, formatDateTime } from "@/lib/utils";

export default function SuppliersPage() {
  const { user, activeBranchId } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const [supplierRows, setSupplierRows] = useState<Supplier[]>(suppliers);

  const purchases = useMemo(() => getPurchasesByBranch(scopeBranchId), [scopeBranchId]);
  const inventory = useMemo(() => getInventoryByBranch(scopeBranchId), [scopeBranchId]);

  const supplierStats = useMemo(() => {
    const spendBySupplier = new Map<string, number>();

    purchases.forEach((purchase) => {
      spendBySupplier.set(
        purchase.supplier_id,
        (spendBySupplier.get(purchase.supplier_id) ?? 0) + purchase.total_cost,
      );
    });

    return supplierRows.map((supplier) => ({
      supplierId: supplier.id,
      spend: spendBySupplier.get(supplier.id) ?? 0,
      linkedItems: inventory.filter((item) => item.supplier_id === supplier.id).length,
    }));
  }, [purchases, inventory, supplierRows]);

  const totalSpend = supplierStats.reduce((sum, row) => sum + row.spend, 0);

  const addSupplier = () => {
    const id = `sup_live_${Date.now()}`;
    setSupplierRows((current) => [
      {
        id,
        supplier_name: "New Supplier",
        phone: "+977-9800000000",
        address: "Kathmandu",
        created_at: new Date().toISOString(),
      },
      ...current,
    ]);
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="Suppliers"
        subtitle="Manage vendor contacts, procurement history, and branch-level spend"
        action={
          <button className="btn btn-primary" type="button" onClick={addSupplier}>
            <Plus size={14} />
            Add Supplier
          </button>
        }
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Suppliers</div>
          <div className="kpi-value">{supplierRows.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Purchase Spend</div>
          <div className="kpi-value">{formatCurrencyNPR(totalSpend)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Linked Inventory Items</div>
          <div className="kpi-value">{inventory.filter((item) => item.supplier_id).length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Recent Purchases</div>
          <div className="kpi-value">{purchases.length}</div>
        </div>
      </section>

      <section className="card card-padding">
        <DataTable
          data={supplierRows}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "supplier",
              header: "Supplier",
              render: (row) => (
                <div>
                  <div style={{ fontWeight: 700 }}>{row.supplier_name}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    Added {formatDateTime(row.created_at)}
                  </div>
                </div>
              ),
            },
            { key: "phone", header: "Phone", render: (row) => row.phone },
            { key: "address", header: "Address", render: (row) => row.address },
            {
              key: "spend",
              header: "Spend",
              render: (row) => {
                const stat = supplierStats.find((entry) => entry.supplierId === row.id);
                return formatCurrencyNPR(stat?.spend ?? 0);
              },
            },
            {
              key: "linked",
              header: "Linked Items",
              render: (row) => {
                const stat = supplierStats.find((entry) => entry.supplierId === row.id);
                return stat?.linkedItems ?? 0;
              },
            },
          ]}
        />
      </section>

      <section className="card card-padding">
        <SectionHeading title="Purchase History" subtitle="Latest procurement records" />
        <DataTable
          data={purchases}
          rowKey={(row) => row.id}
          columns={[
            { key: "id", header: "Purchase ID", render: (row) => row.id },
            {
              key: "supplier",
              header: "Supplier",
              render: (row) =>
                supplierRows.find((supplier) => supplier.id === row.supplier_id)?.supplier_name ?? "Unknown",
            },
            {
              key: "date",
              header: "Date",
              render: (row) => formatDateTime(row.purchase_date),
            },
            {
              key: "cost",
              header: "Amount",
              render: (row) => formatCurrencyNPR(row.total_cost),
            },
          ]}
        />
      </section>
    </div>
  );
}

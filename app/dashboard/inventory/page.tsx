"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, PackagePlus, Trash2 } from "lucide-react";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { DataTable } from "@/components/tables/data-table";
import {
  getInventoryByBranch,
  getPurchasesByBranch,
  stockMovements,
  suppliers,
} from "@/lib/database/mock-data";
import { InventoryItem, StockMovement } from "@/lib/database/types";
import { formatCurrencyNPR, formatDateTime } from "@/lib/utils";
import { useSession } from "@/components/forms/session-provider";
import { getScopedBranchId } from "@/lib/auth/scope";
import {
  estimateRecipeConsumption,
  getWastageSummary,
} from "@/lib/inventory-engine";

type MovementType = "stock_in" | "stock_out" | "wastage";

export default function InventoryPage() {
  const { user, activeBranchId } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const [inventory, setInventory] = useState<InventoryItem[]>(() => getInventoryByBranch(scopeBranchId));
  const [movementReason, setMovementReason] = useState("Manual adjustment");

  useEffect(() => {
    setInventory(getInventoryByBranch(scopeBranchId));
  }, [scopeBranchId]);

  const lowStock = useMemo(
    () =>
      inventory
        .map((item) => ({
          ...item,
          shortfall: Math.max(0, item.minimum_stock - item.current_stock),
          stockRatio: item.current_stock / Math.max(item.minimum_stock, 1),
        }))
        .filter((item) => item.current_stock <= item.minimum_stock)
        .sort((a, b) => a.stockRatio - b.stockRatio),
    [inventory],
  );
  const wastageSummary = useMemo(() => getWastageSummary(scopeBranchId), [scopeBranchId]);
  const purchases = useMemo(() => getPurchasesByBranch(scopeBranchId), [scopeBranchId]);
  const purchasePlan = useMemo(
    () =>
      lowStock.map((item) => ({
        inventoryItemId: item.id,
        itemName: item.item_name,
        suggestedQuantity: Math.max(item.minimum_stock * 1.5 - item.current_stock, item.shortfall),
        unit: item.unit,
      })),
    [lowStock],
  );
  const recipeConsumption = useMemo(() => estimateRecipeConsumption(scopeBranchId), [scopeBranchId]);

  const adjustStock = (itemId: string, movementType: MovementType, quantity: number) => {
    if (quantity <= 0) {
      return;
    }

    const now = new Date().toISOString();

    setInventory((current) =>
      current.map((item) => {
        if (item.id !== itemId) {
          return item;
        }

        const currentStock = item.current_stock;
        const nextStock =
          movementType === "stock_in"
            ? currentStock + quantity
            : Math.max(0, currentStock - quantity);

        return {
          ...item,
          current_stock: nextStock,
          last_updated: now,
        };
      }),
    );

    const movement: StockMovement = {
      id: `stock_mv_live_${Date.now()}`,
      inventory_item_id: itemId,
      branch_id: scopeBranchId,
      movement_type: movementType,
      quantity,
      reason: movementReason,
      created_at: now,
      created_by: user?.id ?? "user_inventory_1",
    };

    stockMovements.unshift(movement);
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="Inventory Management"
        subtitle="Track stock movements, low-stock alerts, supplier purchases, and wastage"
      />

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Inventory Items</div>
          <div className="kpi-value">{inventory.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Low Stock Alerts</div>
          <div className="kpi-value">{lowStock.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Wastage Events</div>
          <div className="kpi-value">{wastageSummary.totalWastageEvents}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Purchase Spend (Recent)</div>
          <div className="kpi-value">{formatCurrencyNPR(purchases.reduce((sum, entry) => sum + entry.total_cost, 0))}</div>
        </div>
      </section>

      <section className="card card-padding">
        <div className="grid-3">
          <label>
            <span className="label">Movement Reason</span>
            <input
              className="field"
              value={movementReason}
              onChange={(event) => setMovementReason(event.target.value)}
            />
          </label>
          <div>
            <span className="label">Top Wastage Reasons</span>
            <div className="grid" style={{ gap: "0.35rem" }}>
              {wastageSummary.topReasons.map((reason) => (
                <span className="pill pill-warning" key={reason}>
                  {reason}
                </span>
              ))}
            </div>
          </div>
          <div>
            <span className="label">Recipe Consumption Model</span>
            <p style={{ fontSize: "0.8rem" }}>
              Estimated {recipeConsumption.length} ingredient consumption entries from menu sales.
            </p>
          </div>
        </div>
      </section>

      <section className="card card-padding">
        <SectionHeading title="Inventory Stock Ledger" subtitle="Stock in/out operations with live updates" />

        <DataTable
          data={inventory}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "item",
              header: "Item",
              render: (row) => (
                <div>
                  <div style={{ fontWeight: 700 }}>{row.item_name}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Updated {formatDateTime(row.last_updated)}</div>
                </div>
              ),
            },
            {
              key: "stock",
              header: "Current / Min",
              render: (row) => `${row.current_stock} ${row.unit} / ${row.minimum_stock} ${row.unit}`,
            },
            {
              key: "supplier",
              header: "Supplier",
              render: (row) =>
                suppliers.find((supplier) => supplier.id === row.supplier_id)?.supplier_name ?? "Unlinked",
            },
            {
              key: "status",
              header: "Status",
              render: (row) =>
                row.current_stock <= row.minimum_stock ? (
                  <span className="pill pill-danger">Low stock</span>
                ) : (
                  <span className="pill pill-success">Healthy</span>
                ),
            },
            {
              key: "actions",
              header: "Adjust",
              render: (row) => (
                <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => adjustStock(row.id, "stock_in", 5)}
                  >
                    <PackagePlus size={14} /> +5
                  </button>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() => adjustStock(row.id, "stock_out", 3)}
                  >
                    <ArrowDownUp size={14} /> -3
                  </button>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() => adjustStock(row.id, "wastage", 1)}
                  >
                    <Trash2 size={14} /> wastage
                  </button>
                </div>
              ),
            },
          ]}
        />
      </section>

      <section className="grid-2">
        <div className="card card-padding">
          <SectionHeading title="Low Stock Purchase Plan" subtitle="Suggested replenishment list" />
          <DataTable
            data={purchasePlan}
            rowKey={(row) => row.inventoryItemId}
            columns={[
              { key: "item", header: "Item", render: (row) => row.itemName },
              {
                key: "quantity",
                header: "Suggested Qty",
                render: (row) => `${Math.ceil(row.suggestedQuantity)} ${row.unit}`,
              },
            ]}
          />
        </div>

        <div className="card card-padding">
          <SectionHeading title="Recent Purchases" subtitle="Supplier purchase history" />
          <DataTable
            data={purchases}
            rowKey={(row) => row.id}
            columns={[
              { key: "id", header: "Purchase ID", render: (row) => row.id },
              {
                key: "supplier",
                header: "Supplier",
                render: (row) =>
                  suppliers.find((supplier) => supplier.id === row.supplier_id)?.supplier_name ?? "Unknown",
              },
              {
                key: "date",
                header: "Date",
                render: (row) => formatDateTime(row.purchase_date),
              },
              {
                key: "cost",
                header: "Total Cost",
                render: (row) => formatCurrencyNPR(row.total_cost),
              },
            ]}
          />
        </div>
      </section>
    </div>
  );
}

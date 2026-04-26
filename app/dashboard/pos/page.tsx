"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  getOrdersByBranch,
  getTablesByBranch,
  menuCategories,
  menuItems,
} from "@/lib/database/mock-data";
import {
  Order,
  PaymentMethod,
  PaymentSplit,
  PosCartItem,
  RestaurantTable,
} from "@/lib/database/types";
import { DataTable } from "@/components/tables/data-table";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { formatCurrencyNPR, formatDateTime } from "@/lib/utils";
import {
  calculateTotals,
  issueRefund,
  processPayment,
  validateSplitPayment,
} from "@/lib/payments/gateway";
import { getBranchLabel, getTableLabel } from "@/lib/database/selectors";
import { useSession } from "@/components/forms/session-provider";
import { getScopedBranchId } from "@/lib/auth/scope";
import { getOrderStatusPill, getPaymentStatusPill } from "@/lib/ui";
import { ReceiptCard, ReceiptLine } from "@/components/receipt-print/receipt-card";

type PosOrder = Order & { split_payments?: PaymentSplit[] };

const paymentMethods: PaymentMethod[] = ["cash", "card", "eSewa", "Khalti"];

function toCartLine(itemId: string): PosCartItem {
  return {
    menu_item_id: itemId,
    quantity: 1,
    kitchen_notes: "",
  };
}

export default function PosPage() {
  const { user, activeBranchId } = useSession();
  const scopeBranchId = getScopedBranchId(user, activeBranchId);

  const [categoryId, setCategoryId] = useState("all");
  const [orderType, setOrderType] = useState<"dine-in" | "takeaway" | "delivery">("dine-in");
  const [customerName, setCustomerName] = useState("Walk-in");
  const [tableId, setTableId] = useState<string>("");
  const [discount, setDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [splitPaymentEnabled, setSplitPaymentEnabled] = useState(false);
  const [splitPayments, setSplitPayments] = useState<PaymentSplit[]>([
    { method: "cash", amount: 0 },
    { method: "card", amount: 0 },
  ]);
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [orderHistory, setOrderHistory] = useState<PosOrder[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [receipt, setReceipt] = useState<{
    order: PosOrder;
    lines: ReceiptLine[];
    splitPayments?: PaymentSplit[];
  } | null>(null);

  const branchTables = useMemo<RestaurantTable[]>(
    () => getTablesByBranch(scopeBranchId),
    [scopeBranchId],
  );

  const filteredItems = useMemo(
    () =>
      menuItems.filter(
        (item) => item.availability_status && (categoryId === "all" || item.category_id === categoryId),
      ),
    [categoryId],
  );

  useEffect(() => {
    const scoped = getOrdersByBranch(scopeBranchId)
      .slice()
      .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));

    setOrderHistory(scoped);
  }, [scopeBranchId]);

  const cartRows = useMemo(() => {
    return cart
      .map((line) => {
        const item = menuItems.find((entry) => entry.id === line.menu_item_id);
        if (!item) {
          return null;
        }

        const subtotal = item.price * line.quantity;

        return {
          ...line,
          item_name: item.item_name,
          unit_price: item.price,
          subtotal,
        };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row));
  }, [cart]);

  const subtotal = useMemo(
    () => cartRows.reduce((sum, line) => sum + line.subtotal, 0),
    [cartRows],
  );

  const totals = useMemo(() => calculateTotals(subtotal, discount), [subtotal, discount]);

  const splitValidation = useMemo(
    () => validateSplitPayment(totals.totalAmount, splitPayments),
    [totals.totalAmount, splitPayments],
  );

  const addToCart = (itemId: string) => {
    setCart((current) => {
      const existing = current.find((entry) => entry.menu_item_id === itemId);
      if (!existing) {
        return [...current, toCartLine(itemId)];
      }

      return current.map((entry) =>
        entry.menu_item_id === itemId
          ? {
              ...entry,
              quantity: entry.quantity + 1,
            }
          : entry,
      );
    });
  };

  const updateCart = (itemId: string, patch: Partial<PosCartItem>) => {
    setCart((current) =>
      current.map((line) => (line.menu_item_id === itemId ? { ...line, ...patch } : line)),
    );
  };

  const removeCartLine = (itemId: string) => {
    setCart((current) => current.filter((line) => line.menu_item_id !== itemId));
  };

  const resetCart = () => {
    setCart([]);
    setDiscount(0);
    setSplitPaymentEnabled(false);
    setSplitPayments([
      { method: "cash", amount: 0 },
      { method: "card", amount: 0 },
    ]);
  };

  const submitOrder = () => {
    if (cart.length === 0) {
      setStatusMessage("Add at least one item to create an order.");
      return;
    }

    if (orderType === "dine-in" && !tableId) {
      setStatusMessage("Select a table for dine-in orders.");
      return;
    }

    if (splitPaymentEnabled && !splitValidation.isValid) {
      setStatusMessage("Split payment total must match final amount.");
      return;
    }

    const orderId = `ord_live_${Date.now()}`;
    const paymentPayload = splitPaymentEnabled
      ? splitPayments.filter((entry) => entry.amount > 0)
      : [{ method: paymentMethod, amount: totals.totalAmount }];

    const paymentResults = paymentPayload.map((entry) => processPayment(entry.method, entry.amount));
    const paymentStatus = paymentResults.some((entry) => entry.paymentStatus === "failed")
      ? "failed"
      : paymentResults.some((entry) => entry.paymentStatus === "pending")
        ? "pending"
        : "paid";

    const newOrder: PosOrder = {
      id: orderId,
      branch_id: scopeBranchId,
      table_id: orderType === "dine-in" ? tableId : null,
      customer_name: customerName.trim() || "Walk-in",
      order_type: orderType,
      order_status: paymentStatus === "failed" ? "cancelled" : "pending",
      subtotal: totals.subtotal,
      tax: totals.tax,
      discount: totals.discount,
      total_amount: totals.totalAmount,
      payment_status: paymentStatus,
      payment_method: splitPaymentEnabled ? paymentPayload[0]?.method ?? paymentMethod : paymentMethod,
      created_by: user?.id ?? "user_cashier_1",
      created_at: new Date().toISOString(),
      split_payments: splitPaymentEnabled ? paymentPayload : undefined,
    };

    const receiptLines: ReceiptLine[] = cartRows.map((line) => ({
      id: `${orderId}_${line.menu_item_id}`,
      item_name: line.item_name,
      quantity: line.quantity,
      unit_price: line.unit_price,
      subtotal: line.subtotal,
      kitchen_notes: line.kitchen_notes,
    }));

    setOrderHistory((current) => [newOrder, ...current]);
    setReceipt({
      order: newOrder,
      lines: receiptLines,
      splitPayments: splitPaymentEnabled ? paymentPayload : undefined,
    });
    setStatusMessage(
      paymentStatus === "paid"
        ? `Order ${orderId} created and paid successfully.`
        : `Order ${orderId} created with ${paymentStatus} payment status.`,
    );

    resetCart();
  };

  const triggerRefund = (orderId: string) => {
    const target = orderHistory.find((entry) => entry.id === orderId);
    if (!target) {
      return;
    }

    if (target.payment_status !== "paid") {
      setStatusMessage("Only paid orders can be refunded.");
      return;
    }

    const refund = issueRefund(orderId, target.total_amount);
    setOrderHistory((current) =>
      current.map((entry) =>
        entry.id === orderId
          ? {
              ...entry,
              payment_status: "refunded",
              order_status: "cancelled",
            }
          : entry,
      ),
    );

    setStatusMessage(`Refund issued for ${orderId}: ${refund.refundReference}`);
  };

  return (
    <div className="content-grid">
      <SectionHeading
        title="POS Billing"
        subtitle="Create orders, split bills, process payments, and generate invoices"
      />

      <section className="grid-2">
        <div className="card card-padding">
          <h3 style={{ fontSize: "1rem" }}>Order Builder</h3>

          <div className="grid" style={{ marginTop: "0.8rem", gap: "0.6rem" }}>
            <label>
              <span className="label">Order Type</span>
              <select
                className="field"
                value={orderType}
                onChange={(event) => setOrderType(event.target.value as typeof orderType)}
              >
                <option value="dine-in">Dine-in</option>
                <option value="takeaway">Takeaway</option>
                <option value="delivery">Delivery</option>
              </select>
            </label>

            {orderType === "dine-in" ? (
              <label>
                <span className="label">Table</span>
                <select className="field" value={tableId} onChange={(event) => setTableId(event.target.value)}>
                  <option value="">Select table</option>
                  {branchTables.map((table) => (
                  <option key={table.id} value={table.id}>
                      {table.table_number} | {table.status}
                  </option>
                ))}
                </select>
              </label>
            ) : null}

            <label>
              <span className="label">Customer Name</span>
              <input
                className="field"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
              />
            </label>

            <label>
              <span className="label">Discount (NPR)</span>
              <input
                className="field"
                type="number"
                min={0}
                value={discount}
                onChange={(event) => setDiscount(Number(event.target.value || 0))}
              />
            </label>

            <label>
              <span className="label">Category</span>
              <select
                className="field"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                <option value="all">All Categories</option>
                {menuCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid-2" style={{ marginTop: "0.8rem" }}>
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="btn btn-ghost"
                style={{ justifyContent: "space-between" }}
                onClick={() => addToCart(item.id)}
              >
                <span style={{ textAlign: "left" }}>
                  <strong style={{ display: "block", fontSize: "0.82rem" }}>{item.item_name}</strong>
                  <span style={{ fontSize: "0.74rem", color: "#64748b" }}>{item.prep_time} min prep</span>
                </span>
                <span>{formatCurrencyNPR(item.price)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card card-padding">
          <h3 style={{ fontSize: "1rem" }}>Cart & Payments</h3>

          <div className="grid" style={{ marginTop: "0.8rem", gap: "0.55rem" }}>
            {cartRows.length === 0 ? (
              <p>Cart is empty. Add menu items to start billing.</p>
            ) : (
              cartRows.map((line) => (
                <div key={line.menu_item_id} className="card card-padding" style={{ padding: "0.7rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                    <strong style={{ fontSize: "0.9rem" }}>{line.item_name}</strong>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => removeCartLine(line.menu_item_id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "74px 1fr", gap: "0.45rem", marginTop: "0.5rem" }}>
                    <input
                      className="field"
                      type="number"
                      min={1}
                      value={line.quantity}
                      onChange={(event) =>
                        updateCart(line.menu_item_id, {
                          quantity: Math.max(1, Number(event.target.value || 1)),
                        })
                      }
                    />
                    <input
                      className="field"
                      value={line.kitchen_notes}
                      placeholder="Kitchen note"
                      onChange={(event) =>
                        updateCart(line.menu_item_id, {
                          kitchen_notes: event.target.value,
                        })
                      }
                    />
                  </div>

                  <div style={{ marginTop: "0.45rem", fontSize: "0.82rem" }}>
                    {formatCurrencyNPR(line.unit_price)} x {line.quantity} =
                    <strong> {formatCurrencyNPR(line.subtotal)}</strong>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card card-padding" style={{ marginTop: "0.8rem", padding: "0.8rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Subtotal</span>
              <strong>{formatCurrencyNPR(totals.subtotal)}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.3rem" }}>
              <span>Discount</span>
              <strong>-{formatCurrencyNPR(totals.discount)}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.3rem" }}>
              <span>VAT (13%)</span>
              <strong>{formatCurrencyNPR(totals.tax)}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.45rem" }}>
              <span style={{ fontWeight: 700 }}>Total</span>
              <strong>{formatCurrencyNPR(totals.totalAmount)}</strong>
            </div>
          </div>

          <div style={{ marginTop: "0.8rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <input
                type="checkbox"
                checked={splitPaymentEnabled}
                onChange={(event) => setSplitPaymentEnabled(event.target.checked)}
              />
              <span className="label" style={{ marginBottom: 0 }}>
                Enable split bill
              </span>
            </label>

            {splitPaymentEnabled ? (
              <div className="grid" style={{ marginTop: "0.6rem", gap: "0.5rem" }}>
                {splitPayments.map((split, index) => (
                  <div key={`${split.method}_${index}`} className="grid-2" style={{ gap: "0.5rem" }}>
                    <select
                      className="field"
                      value={split.method}
                      onChange={(event) =>
                        setSplitPayments((current) =>
                          current.map((entry, idx) =>
                            idx === index
                              ? { ...entry, method: event.target.value as PaymentMethod }
                              : entry,
                          ),
                        )
                      }
                    >
                      {paymentMethods.map((method) => (
                        <option key={method} value={method}>
                          {method}
                        </option>
                      ))}
                    </select>

                    <input
                      className="field"
                      type="number"
                      min={0}
                      value={split.amount}
                      onChange={(event) =>
                        setSplitPayments((current) =>
                          current.map((entry, idx) =>
                            idx === index
                              ? { ...entry, amount: Number(event.target.value || 0) }
                              : entry,
                          ),
                        )
                      }
                    />
                  </div>
                ))}

                <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    onClick={() =>
                      setSplitPayments((current) => [...current, { method: "cash", amount: 0 }])
                    }
                  >
                    <Plus size={14} />
                    Add split
                  </button>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => {
                      const half = totals.totalAmount / 2;
                      setSplitPayments([
                        { method: "cash", amount: Number(half.toFixed(2)) },
                        { method: "card", amount: Number((totals.totalAmount - half).toFixed(2)) },
                      ]);
                    }}
                  >
                    Auto 50/50
                  </button>
                </div>

                <span className={splitValidation.isValid ? "pill pill-success" : "pill pill-danger"}>
                  Split total {formatCurrencyNPR(splitValidation.splitTotal)}
                </span>
              </div>
            ) : (
              <label style={{ marginTop: "0.6rem", display: "block" }}>
                <span className="label">Payment Method</span>
                <select
                  className="field"
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}
                >
                  {paymentMethods.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div style={{ marginTop: "0.8rem", display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
            <button className="btn btn-primary" type="button" onClick={submitOrder}>
              Create Order + Invoice
            </button>
            <button className="btn btn-ghost" type="button" onClick={resetCart}>
              <RotateCcw size={14} />
              Clear
            </button>
          </div>

          {statusMessage ? <p style={{ marginTop: "0.6rem", fontSize: "0.82rem" }}>{statusMessage}</p> : null}
        </div>
      </section>

      <section className="grid-2">
        <div className="card card-padding">
          <SectionHeading title="Order History" subtitle="Recent billing records and refund actions" />

          <DataTable
            data={orderHistory.slice(0, 12)}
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
                key: "type",
                header: "Type / Table",
                render: (row) => (
                  <div>
                    <div>{row.order_type}</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{getTableLabel(row.table_id)}</div>
                  </div>
                ),
              },
              {
                key: "total",
                header: "Total",
                render: (row) => formatCurrencyNPR(row.total_amount),
              },
              {
                key: "payment",
                header: "Payment",
                render: (row) => (
                  <div className="grid" style={{ gap: "0.3rem" }}>
                    <span className={getPaymentStatusPill(row.payment_status)}>{row.payment_status}</span>
                    <span className={getOrderStatusPill(row.order_status)}>{row.order_status}</span>
                  </div>
                ),
              },
              {
                key: "actions",
                header: "Actions",
                render: (row) => (
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() =>
                        setReceipt({
                          order: row,
                          lines: [],
                          splitPayments: row.split_payments,
                        })
                      }
                    >
                      Invoice
                    </button>
                    <button className="btn btn-secondary" type="button" onClick={() => triggerRefund(row.id)}>
                      Refund
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>

        <div className="card card-padding">
          <SectionHeading
            title="Invoice & Receipt"
            subtitle="Print or export PDF for any generated order"
          />

          {receipt ? (
            <ReceiptCard
              order={receipt.order}
              lines={
                receipt.lines.length > 0
                  ? receipt.lines
                  : [
                      {
                        id: `${receipt.order.id}_total`,
                        item_name: "Order total (history)",
                        quantity: 1,
                        unit_price: receipt.order.total_amount,
                        subtotal: receipt.order.total_amount,
                      },
                    ]
              }
              branchLabel={getBranchLabel(receipt.order.branch_id)}
              splitPayments={receipt.splitPayments}
            />
          ) : (
            <p>Create or select an order to preview receipt.</p>
          )}
        </div>
      </section>
    </div>
  );
}

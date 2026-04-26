"use client";

import jsPDF from "jspdf";
import { Order, PaymentSplit } from "@/lib/database/types";
import { formatCurrencyNPR, formatDateTime } from "@/lib/utils";
import { generateInvoiceNumber } from "@/lib/payments/gateway";

export interface ReceiptLine {
  id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  kitchen_notes?: string;
}

interface ReceiptCardProps {
  order: Order;
  branchLabel: string;
  lines: ReceiptLine[];
  splitPayments?: PaymentSplit[];
}

export function ReceiptCard({
  order,
  branchLabel,
  lines,
  splitPayments,
}: ReceiptCardProps) {
  const invoiceNumber = generateInvoiceNumber(order.id);

  const handleExportPdf = () => {
    const doc = new jsPDF({ unit: "pt", format: [236, 560] });

    let y = 20;
    const addLine = (text: string, size = 9, gap = 13) => {
      doc.setFontSize(size);
      doc.text(text, 12, y);
      y += gap;
    };

    addLine("RestaurantOS Nepal", 11, 14);
    addLine(branchLabel, 9, 12);
    addLine(`Invoice: ${invoiceNumber}`);
    addLine(`Order ID: ${order.id}`);
    addLine(`Date: ${formatDateTime(order.created_at)}`);
    addLine("--------------------------------", 8, 12);

    lines.forEach((line) => {
      addLine(`${line.item_name} x${line.quantity}`, 8, 11);
      addLine(`@ ${line.unit_price} = ${line.subtotal}`, 8, 11);
      if (line.kitchen_notes) {
        addLine(`Note: ${line.kitchen_notes}`, 8, 11);
      }
    });

    addLine("--------------------------------", 8, 12);
    addLine(`Subtotal: ${formatCurrencyNPR(order.subtotal)}`);
    addLine(`Discount: -${formatCurrencyNPR(order.discount)}`);
    addLine(`VAT (13%): ${formatCurrencyNPR(order.tax)}`);
    addLine(`Total: ${formatCurrencyNPR(order.total_amount)}`, 10, 15);

    if (splitPayments && splitPayments.length > 0) {
      addLine("Split Payments:", 9, 12);
      splitPayments.forEach((split) => addLine(`${split.method}: ${formatCurrencyNPR(split.amount)}`));
    } else {
      addLine(`Payment: ${order.payment_method}`);
    }

    addLine("--------------------------------", 8, 12);
    addLine("Thank you. Visit again.", 9, 12);

    doc.save(`${invoiceNumber}.pdf`);
  };

  return (
    <div className="grid" style={{ gap: "0.8rem" }}>
      <div style={{ display: "flex", gap: "0.55rem" }} className="no-print">
        <button className="btn btn-secondary" type="button" onClick={() => window.print()}>
          Print Receipt
        </button>
        <button className="btn btn-primary" type="button" onClick={handleExportPdf}>
          Export PDF
        </button>
      </div>

      <article className="receipt">
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 700 }}>RestaurantOS Nepal</div>
          <div>{branchLabel}</div>
        </div>
        <hr />
        <div>Invoice: {invoiceNumber}</div>
        <div>Order: {order.id}</div>
        <div>{formatDateTime(order.created_at)}</div>
        <div>Type: {order.order_type}</div>
        <div>Customer: {order.customer_name || "Walk-in"}</div>
        <hr />

        {lines.map((line) => (
          <div key={line.id} style={{ marginBottom: "0.35rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "0.4rem" }}>
              <span>
                {line.item_name} x{line.quantity}
              </span>
              <span>{formatCurrencyNPR(line.subtotal)}</span>
            </div>
            {line.kitchen_notes ? <div>Note: {line.kitchen_notes}</div> : null}
          </div>
        ))}

        <hr />
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Subtotal</span>
          <span>{formatCurrencyNPR(order.subtotal)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Discount</span>
          <span>-{formatCurrencyNPR(order.discount)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>VAT (13%)</span>
          <span>{formatCurrencyNPR(order.tax)}</span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontWeight: 700,
            marginTop: "0.2rem",
          }}
        >
          <span>Total</span>
          <span>{formatCurrencyNPR(order.total_amount)}</span>
        </div>

        <hr />
        {splitPayments && splitPayments.length > 0 ? (
          <>
            <div style={{ fontWeight: 700 }}>Split Payments</div>
            {splitPayments.map((split, idx) => (
              <div key={`${split.method}_${idx}`} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{split.method}</span>
                <span>{formatCurrencyNPR(split.amount)}</span>
              </div>
            ))}
          </>
        ) : (
          <div>Payment Method: {order.payment_method}</div>
        )}
        <div>Status: {order.payment_status}</div>
        <hr />
        <div style={{ textAlign: "center" }}>Thank you for dining with us.</div>
      </article>
    </div>
  );
}

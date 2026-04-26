import { PaymentMethod, PaymentSplit } from "@/lib/database/types";

export interface PaymentResult {
  paymentStatus: "paid" | "pending" | "failed" | "refunded";
  transactionReference: string;
}

function randomRef(prefix: string) {
  const token = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${token}`;
}

export function calculateTotals(subtotal: number, discount: number, vatRate = 0.13) {
  const discounted = Math.max(0, subtotal - discount);
  const tax = discounted * vatRate;
  const totalAmount = discounted + tax;

  return {
    subtotal,
    discount,
    tax,
    totalAmount,
  };
}

export function validateSplitPayment(totalAmount: number, splits: PaymentSplit[]) {
  const splitTotal = splits.reduce((acc, entry) => acc + entry.amount, 0);
  const diff = Math.abs(totalAmount - splitTotal);

  return {
    splitTotal,
    isValid: diff <= 1,
    difference: diff,
  };
}

export function processPayment(method: PaymentMethod, amount: number): PaymentResult {
  if (amount <= 0) {
    return {
      paymentStatus: "failed",
      transactionReference: randomRef("ERR"),
    };
  }

  if (method === "cash") {
    return {
      paymentStatus: "paid",
      transactionReference: randomRef("CASH"),
    };
  }

  if (method === "card") {
    return {
      paymentStatus: amount > 10000 ? "pending" : "paid",
      transactionReference: randomRef("CARD"),
    };
  }

  if (method === "eSewa") {
    return {
      paymentStatus: "paid",
      transactionReference: randomRef("ESEWA"),
    };
  }

  return {
    paymentStatus: "paid",
    transactionReference: randomRef("KHALTI"),
  };
}

export function issueRefund(orderId: string, amount: number) {
  return {
    orderId,
    amount,
    refundedAt: new Date().toISOString(),
    refundReference: randomRef("REFUND"),
  };
}

export function generateInvoiceNumber(orderId: string) {
  const now = new Date();
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, "0");
  const d = `${now.getDate()}`.padStart(2, "0");
  return `INV-${y}${m}${d}-${orderId.replace("ord_", "")}`;
}

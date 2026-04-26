import { OrderStatus, PaymentStatus, TableStatus } from "@/lib/database/types";

export function getTableStatusPill(status: TableStatus) {
  switch (status) {
    case "available":
      return "pill pill-success";
    case "occupied":
      return "pill pill-brand";
    case "reserved":
      return "pill pill-warning";
    case "cleaning":
      return "pill pill-danger";
    default:
      return "pill";
  }
}

export function getOrderStatusPill(status: OrderStatus) {
  switch (status) {
    case "pending":
      return "pill pill-warning";
    case "preparing":
      return "pill pill-brand";
    case "ready":
      return "pill pill-success";
    case "served":
      return "pill";
    case "completed":
      return "pill pill-success";
    case "cancelled":
      return "pill pill-danger";
    default:
      return "pill";
  }
}

export function getPaymentStatusPill(status: PaymentStatus) {
  switch (status) {
    case "paid":
      return "pill pill-success";
    case "pending":
      return "pill pill-warning";
    case "failed":
      return "pill pill-danger";
    case "refunded":
      return "pill";
    default:
      return "pill";
  }
}

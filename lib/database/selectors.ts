import {
  branches,
  getBranch,
  getMenuItem,
  getOrderItems,
  getUser,
  menuCategories,
  orders,
  restaurantTables,
} from "@/lib/database/mock-data";
import { Order, OrderItem } from "@/lib/database/types";

export interface DetailedOrderItem extends OrderItem {
  item_name: string;
  category_name: string;
}

export interface DetailedOrder extends Order {
  branch_name: string;
  table_number: string;
  created_by_name: string;
}

export function getTableLabel(tableId: string | null) {
  if (!tableId) {
    return "N/A";
  }

  return (
    restaurantTables.find((table) => table.id === tableId)?.table_number ??
    "Unknown table"
  );
}

export function getBranchLabel(branchId: string) {
  return getBranch(branchId)?.branch_name ?? "Unknown branch";
}

export function getUserLabel(userId: string) {
  return getUser(userId)?.full_name ?? "Unknown user";
}

export function getDetailedOrderItems(orderId: string): DetailedOrderItem[] {
  return getOrderItems(orderId).map((line) => {
    const item = getMenuItem(line.menu_item_id);
    const category = menuCategories.find((entry) => entry.id === item?.category_id);

    return {
      ...line,
      item_name: item?.item_name ?? "Unknown item",
      category_name: category?.name ?? "Uncategorized",
    };
  });
}

export function getDetailedOrders(branchId?: string): DetailedOrder[] {
  const scopedOrders = branchId
    ? orders.filter((order) => order.branch_id === branchId)
    : orders;

  return scopedOrders.map((order) => ({
    ...order,
    branch_name: getBranchLabel(order.branch_id),
    table_number: getTableLabel(order.table_id),
    created_by_name: getUserLabel(order.created_by),
  }));
}

export function getBranchOptions() {
  return branches.map((branch) => ({
    id: branch.id,
    label: branch.branch_name,
  }));
}

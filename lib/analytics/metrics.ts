import {
  branches,
  getInventoryByBranch,
  getOrdersByBranch,
  getTablesByBranch,
  inventoryItems,
  menuItems,
  orderItems,
  orders,
  users,
} from "@/lib/database/mock-data";
import { Order } from "@/lib/database/types";

function isSameDay(dateA: Date, dateB: Date) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function isSameMonth(dateA: Date, dateB: Date) {
  return dateA.getFullYear() === dateB.getFullYear() && dateA.getMonth() === dateB.getMonth();
}

function sumBy<T>(entries: T[], selector: (item: T) => number) {
  return entries.reduce((acc, entry) => acc + selector(entry), 0);
}

function getOrderDate(order: Order) {
  return new Date(order.created_at);
}

export function getDashboardOverview(branchId?: string) {
  const scopedOrders = getOrdersByBranch(branchId);
  const scopedTables = getTablesByBranch(branchId);
  const scopedInventory = getInventoryByBranch(branchId);
  const today = new Date();

  const todayOrders = scopedOrders.filter((order) => isSameDay(getOrderDate(order), today));
  const todayRevenue = sumBy(
    todayOrders.filter((order) => order.payment_status === "paid"),
    (order) => order.total_amount,
  );

  const activeTables = scopedTables.filter((table) => table.status === "occupied").length;
  const lowStockCount = scopedInventory.filter(
    (item) => item.current_stock <= item.minimum_stock,
  ).length;

  return {
    todayRevenue,
    ordersToday: todayOrders.length,
    activeTables,
    lowStockCount,
  };
}

export function getWeeklySales(branchId?: string) {
  const scopedOrders = getOrdersByBranch(branchId).filter((order) => order.payment_status === "paid");

  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();

  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (6 - index));
    const revenue = scopedOrders
      .filter((order) => isSameDay(getOrderDate(order), date))
      .reduce((sum, order) => sum + order.total_amount, 0);

    return {
      label: labels[date.getDay()],
      value: Math.round(revenue),
    };
  });
}

export function getMonthlyRevenue(branchId?: string) {
  const scopedOrders = getOrdersByBranch(branchId).filter((order) => order.payment_status === "paid");
  const now = new Date();

  return Array.from({ length: 6 }).map((_, index) => {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const total = scopedOrders
      .filter((order) => isSameMonth(getOrderDate(order), monthDate))
      .reduce((sum, order) => sum + order.total_amount, 0);

    return {
      label: monthDate.toLocaleString("en-NP", { month: "short" }),
      value: Math.round(total),
    };
  });
}

export function getBestSellingItems(branchId?: string) {
  const scopedOrderIds = new Set(getOrdersByBranch(branchId).map((order) => order.id));

  const itemCountMap = new Map<string, number>();
  orderItems
    .filter((item) => scopedOrderIds.has(item.order_id))
    .forEach((line) => {
      itemCountMap.set(line.menu_item_id, (itemCountMap.get(line.menu_item_id) ?? 0) + line.quantity);
    });

  return Array.from(itemCountMap.entries())
    .map(([menuItemId, count]) => ({
      label: menuItems.find((item) => item.id === menuItemId)?.item_name ?? menuItemId,
      value: count,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

export function getBranchPerformance() {
  return branches.map((branch) => {
    const branchOrders = orders.filter(
      (order) => order.branch_id === branch.id && order.payment_status === "paid",
    );

    const revenue = branchOrders.reduce((sum, order) => sum + order.total_amount, 0);

    return {
      label: branch.city,
      value: Math.round(revenue),
    };
  });
}

export function getRecentOrders(branchId?: string) {
  return getOrdersByBranch(branchId)
    .slice()
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
    .slice(0, 10);
}

export function getPendingKitchenOrders(branchId?: string) {
  return getOrdersByBranch(branchId).filter((order) =>
    ["pending", "preparing", "ready"].includes(order.order_status),
  );
}

export function getLowStockRows(branchId?: string) {
  return (branchId ? getInventoryByBranch(branchId) : inventoryItems).filter(
    (item) => item.current_stock <= item.minimum_stock,
  );
}

export function getPeakHours(branchId?: string) {
  const bucket = new Map<number, number>();

  getOrdersByBranch(branchId).forEach((order) => {
    const hour = new Date(order.created_at).getHours();
    bucket.set(hour, (bucket.get(hour) ?? 0) + 1);
  });

  return Array.from(bucket.entries())
    .map(([hour, total]) => ({
      label: `${hour.toString().padStart(2, "0")}:00`,
      value: total,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

export function getStaffPerformance(branchId?: string) {
  const scopedUsers = branchId ? users.filter((user) => user.branch_id === branchId) : users;

  return scopedUsers.map((staff) => {
    const handledOrders = orders.filter((order) => order.created_by === staff.id).length;
    return {
      id: staff.id,
      label: staff.full_name,
      value: handledOrders,
    };
  });
}

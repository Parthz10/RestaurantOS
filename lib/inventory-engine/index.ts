import {
  getInventoryByBranch,
  getOrdersByBranch,
  menuRecipeUsage,
  orderItems,
  stockMovements,
} from "@/lib/database/mock-data";

export function getLowStockInsights(branchId?: string) {
  return getInventoryByBranch(branchId)
    .map((item) => ({
      ...item,
      shortfall: Math.max(0, item.minimum_stock - item.current_stock),
      stockRatio: item.current_stock / Math.max(item.minimum_stock, 1),
    }))
    .filter((item) => item.current_stock <= item.minimum_stock)
    .sort((a, b) => a.stockRatio - b.stockRatio);
}

export function getWastageSummary(branchId?: string) {
  const scopedMovements = stockMovements.filter(
    (movement) => movement.movement_type === "wastage" && (!branchId || movement.branch_id === branchId),
  );

  const totalWastageQuantity = scopedMovements.reduce((sum, item) => sum + item.quantity, 0);

  return {
    totalWastageEvents: scopedMovements.length,
    totalWastageQuantity,
    topReasons: scopedMovements.slice(0, 3).map((item) => item.reason),
  };
}

export function estimateRecipeConsumption(branchId?: string) {
  const scopedOrderIds = new Set(getOrdersByBranch(branchId).map((order) => order.id));
  const consumptionMap = new Map<string, number>();

  orderItems
    .filter((line) => scopedOrderIds.has(line.order_id))
    .forEach((line) => {
      const recipe = menuRecipeUsage[line.menu_item_id] ?? [];

      recipe.forEach((ingredient) => {
        const usage = ingredient.quantity * line.quantity;
        consumptionMap.set(
          ingredient.inventory_item_id,
          (consumptionMap.get(ingredient.inventory_item_id) ?? 0) + usage,
        );
      });
    });

  return Array.from(consumptionMap.entries()).map(([inventoryItemId, estimatedUsage]) => ({
    inventoryItemId,
    estimatedUsage: Number(estimatedUsage.toFixed(2)),
  }));
}

export function getSuggestedPurchasePlan(branchId?: string) {
  return getLowStockInsights(branchId).map((item) => ({
    inventoryItemId: item.id,
    itemName: item.item_name,
    suggestedQuantity: Math.max(item.minimum_stock * 1.5 - item.current_stock, item.shortfall),
    unit: item.unit,
  }));
}

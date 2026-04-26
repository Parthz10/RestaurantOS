export type PaymentMethod = "cash" | "card" | "eSewa" | "Khalti";

export type RoleName =
  | "Admin"
  | "Manager"
  | "Cashier"
  | "Waiter"
  | "Kitchen Staff"
  | "Inventory Manager";

export type TableStatus = "available" | "occupied" | "reserved" | "cleaning";

export type OrderType = "dine-in" | "takeaway" | "delivery";

export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "served"
  | "completed"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  role_id: string;
  branch_id: string;
  created_at: string;
}

export interface Role {
  id: string;
  name: RoleName;
}

export interface Branch {
  id: string;
  branch_name: string;
  address: string;
  phone: string;
  city: string;
  created_at: string;
}

export interface RestaurantTable {
  id: string;
  branch_id: string;
  table_number: string;
  capacity: number;
  status: TableStatus;
  assigned_waiter_id: string | null;
  created_at: string;
}

export interface MenuCategory {
  id: string;
  name: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  item_name: string;
  description: string;
  price: number;
  image_url: string;
  availability_status: boolean;
  prep_time: number;
  created_at: string;
}

export interface Order {
  id: string;
  branch_id: string;
  table_id: string | null;
  customer_name: string;
  order_type: OrderType;
  order_status: OrderStatus;
  subtotal: number;
  tax: number;
  discount: number;
  total_amount: number;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  created_by: string;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  kitchen_notes: string;
}

export interface InventoryItem {
  id: string;
  branch_id: string;
  item_name: string;
  unit: string;
  current_stock: number;
  minimum_stock: number;
  supplier_id: string | null;
  last_updated: string;
}

export interface Supplier {
  id: string;
  supplier_name: string;
  phone: string;
  address: string;
  created_at: string;
}

export interface Purchase {
  id: string;
  supplier_id: string;
  branch_id: string;
  total_cost: number;
  purchase_date: string;
  created_by: string;
}

export interface PurchaseItem {
  id: string;
  purchase_id: string;
  inventory_item_id: string;
  quantity: number;
  unit_cost: number;
}

export interface Reservation {
  id: string;
  table_id: string;
  customer_name: string;
  phone: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  status: "pending" | "confirmed" | "seated" | "cancelled";
}

export interface Payment {
  id: string;
  order_id: string;
  payment_method: PaymentMethod;
  amount: number;
  payment_status: PaymentStatus;
  transaction_reference: string;
  created_at: string;
}

export interface CustomerProfile {
  id: string;
  full_name: string;
  phone: string;
  last_visit: string;
  total_orders: number;
  lifetime_value: number;
  loyalty_points: number;
}

export interface StockMovement {
  id: string;
  inventory_item_id: string;
  branch_id: string;
  movement_type: "stock_in" | "stock_out" | "wastage";
  quantity: number;
  reason: string;
  created_at: string;
  created_by: string;
}

export interface PaymentSplit {
  method: PaymentMethod;
  amount: number;
}

export interface PosCartItem {
  menu_item_id: string;
  quantity: number;
  kitchen_notes: string;
}

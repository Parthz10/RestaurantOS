-- RestaurantOS Nepal Phase 1 MVP schema
-- PostgreSQL / Supabase compatible

create extension if not exists "uuid-ossp";

create table if not exists roles (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique
);

create table if not exists branches (
  id uuid primary key default uuid_generate_v4(),
  branch_name text not null,
  address text not null,
  phone text not null,
  city text not null,
  created_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  email text not null unique,
  phone text not null,
  password_hash text not null,
  role_id uuid not null references roles(id),
  branch_id uuid not null references branches(id),
  created_at timestamptz not null default now()
);

create table if not exists tables (
  id uuid primary key default uuid_generate_v4(),
  branch_id uuid not null references branches(id),
  table_number text not null,
  capacity integer not null check (capacity > 0),
  status text not null check (status in ('available', 'occupied', 'reserved', 'cleaning')),
  assigned_waiter_id uuid references users(id),
  created_at timestamptz not null default now(),
  unique(branch_id, table_number)
);

create table if not exists menu_categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique
);

create table if not exists menu_items (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid not null references menu_categories(id),
  item_name text not null,
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  image_url text not null default '',
  availability_status boolean not null default true,
  prep_time integer not null default 10 check (prep_time >= 0),
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  branch_id uuid not null references branches(id),
  table_id uuid references tables(id),
  customer_name text not null default 'Walk-in',
  order_type text not null check (order_type in ('dine-in', 'takeaway', 'delivery')),
  order_status text not null check (order_status in ('pending', 'preparing', 'ready', 'served', 'completed', 'cancelled')),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  tax numeric(12,2) not null check (tax >= 0),
  discount numeric(12,2) not null check (discount >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  payment_status text not null check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_method text not null check (payment_method in ('cash', 'card', 'eSewa', 'Khalti')),
  created_by uuid not null references users(id),
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  menu_item_id uuid not null references menu_items(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  kitchen_notes text not null default ''
);

create table if not exists suppliers (
  id uuid primary key default uuid_generate_v4(),
  supplier_name text not null,
  phone text not null,
  address text not null,
  created_at timestamptz not null default now()
);

create table if not exists inventory_items (
  id uuid primary key default uuid_generate_v4(),
  branch_id uuid not null references branches(id),
  item_name text not null,
  unit text not null,
  current_stock numeric(12,3) not null default 0 check (current_stock >= 0),
  minimum_stock numeric(12,3) not null default 0 check (minimum_stock >= 0),
  supplier_id uuid references suppliers(id),
  last_updated timestamptz not null default now()
);

create table if not exists purchases (
  id uuid primary key default uuid_generate_v4(),
  supplier_id uuid not null references suppliers(id),
  branch_id uuid not null references branches(id),
  total_cost numeric(12,2) not null check (total_cost >= 0),
  purchase_date timestamptz not null,
  created_by uuid not null references users(id)
);

create table if not exists purchase_items (
  id uuid primary key default uuid_generate_v4(),
  purchase_id uuid not null references purchases(id) on delete cascade,
  inventory_item_id uuid not null references inventory_items(id),
  quantity numeric(12,3) not null check (quantity > 0),
  unit_cost numeric(12,2) not null check (unit_cost >= 0)
);

create table if not exists reservations (
  id uuid primary key default uuid_generate_v4(),
  table_id uuid not null references tables(id),
  customer_name text not null,
  phone text not null,
  reservation_date date not null,
  reservation_time time not null,
  guest_count integer not null check (guest_count > 0),
  status text not null check (status in ('pending', 'confirmed', 'seated', 'cancelled'))
);

create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  payment_method text not null check (payment_method in ('cash', 'card', 'eSewa', 'Khalti')),
  amount numeric(12,2) not null check (amount >= 0),
  payment_status text not null check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  transaction_reference text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_branch_created_at on orders(branch_id, created_at desc);
create index if not exists idx_orders_status on orders(order_status);
create index if not exists idx_inventory_branch_stock on inventory_items(branch_id, current_stock);
create index if not exists idx_reservations_date_time on reservations(reservation_date, reservation_time);
create index if not exists idx_payments_order_id on payments(order_id);

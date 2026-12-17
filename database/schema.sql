-- Schema Database Online Gratis (Supabase PostgreSQL / Cloudflare D1)
create table if not exists products (
  id text primary key,
  name text not null,
  category text not null default 'Umum',
  cost integer not null default 0,
  price integer not null default 0,
  old_price integer default 0,
  stock integer not null default 0,
  warranty_days integer not null default 30,
  flash_sale boolean default false,
  bundle boolean default false,
  description text default '',
  updated_at timestamp with time zone default now()
);

create table if not exists orders (
  invoice text primary key,
  customer text not null,
  contact text not null,
  product_id text references products(id),
  product_name text not null,
  cost integer not null default 0,
  base_price integer not null default 0,
  unique_code integer not null default 0,
  total_price integer not null default 0,
  payment_method text not null default 'QRIS',
  status text not null default 'Menunggu Pembayaran',
  warranty_days integer not null default 30,
  created_at timestamp with time zone default now()
);

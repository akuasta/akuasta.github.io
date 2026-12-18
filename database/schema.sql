-- ============================================================
-- Asthapedia Web Order — schema Supabase (jalankan di SQL Editor)
-- Aman dijalankan ulang (idempotent) untuk tabel & kebijakan.
-- ============================================================

-- 1. Tabel admin: user Supabase Auth yang boleh mengelola toko
create table if not exists admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- 2. Pengaturan (QRIS statis, batas kode unik)
create table if not exists settings (
  key text primary key,
  value text not null default ''
);
insert into settings (key, value) values
  ('qris_static', ''),
  ('unique_code_max', '25')
on conflict (key) do nothing;

-- 3. Produk
create table if not exists products (
  id text primary key default ('PRD-' || substr(md5(random()::text), 1, 8)),
  name text not null,
  category text not null default 'Umum',
  cost integer not null default 0,
  price integer not null default 0,
  old_price integer not null default 0,
  stock integer not null default 0 check (stock >= 0),
  warranty_days integer not null default 30,
  flash_sale boolean not null default false,
  bundle boolean not null default false,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Pesanan
create sequence if not exists invoice_seq;

create table if not exists orders (
  invoice text primary key,
  customer text not null,
  contact text not null,
  product_id text references products(id) on delete set null,
  product_name text not null,
  cost integer not null default 0,
  base_price integer not null default 0,
  unique_code integer not null default 0,
  total_price integer not null default 0,
  status text not null default 'Menunggu Pembayaran'
    check (status in ('Menunggu Pembayaran', 'Selesai', 'Dibatalkan')),
  warranty_days integer not null default 30,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists orders_status_idx on orders (status);
create index if not exists orders_paid_idx on orders (paid_at);

-- 5. Pengeluaran operasional
create table if not exists expenses (
  id bigint generated always as identity primary key,
  note text not null,
  amount integer not null check (amount >= 0),
  created_at timestamptz not null default now()
);

-- ============================================================
-- Fungsi bantu & keamanan
-- ============================================================
create or replace function is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- Buat pesanan: kunci baris produk, cek stok, kurangi stok, beri kode unik & invoice
create or replace function create_order(p_product_id text, p_customer text, p_contact text)
returns table (r_invoice text, r_total int, r_unique int, r_product text)
language plpgsql security definer set search_path = public
as $$
declare
  pr products%rowtype;
  uc int;
  maxc int;
  inv text;
begin
  if length(trim(coalesce(p_customer, ''))) < 2 or length(trim(p_customer)) > 60 then
    raise exception 'Nama pembeli harus 2-60 karakter';
  end if;
  if length(trim(coalesce(p_contact, ''))) < 5 or length(trim(p_contact)) > 40 then
    raise exception 'Nomor WhatsApp / username tidak valid';
  end if;

  select * into pr from products where id = p_product_id and active for update;
  if not found then raise exception 'Produk tidak tersedia'; end if;
  if pr.stock <= 0 then raise exception 'Stok habis'; end if;

  select coalesce((select value::int from settings where key = 'unique_code_max'), 25) into maxc;

  -- Kode unik yang belum dipakai pesanan menunggu dengan harga dasar sama
  select g::int into uc
  from generate_series(0, maxc) g
  where not exists (
    select 1 from orders x
    where x.status = 'Menunggu Pembayaran'
      and x.base_price = pr.price
      and x.unique_code = g
  )
  order by random() limit 1;
  if uc is null then raise exception 'Antrean pembayaran penuh, coba beberapa menit lagi'; end if;

  inv := 'AST-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD')
         || '-' || lpad(nextval('invoice_seq')::text, 4, '0');

  update products set stock = stock - 1, updated_at = now() where id = pr.id;

  insert into orders (invoice, customer, contact, product_id, product_name, cost,
                      base_price, unique_code, total_price, warranty_days)
  values (inv, trim(p_customer), trim(p_contact), pr.id, pr.name, pr.cost,
          pr.price, uc, pr.price + uc, pr.warranty_days);

  return query select inv, pr.price + uc, uc, pr.name;
end;
$$;

-- Cek pesanan: hanya bisa jika invoice DAN kontak cocok (tidak bisa ditebak dari nomor saja)
create or replace function lookup_order(p_invoice text, p_contact text)
returns table (r_invoice text, r_product text, r_total int, r_status text,
               r_created timestamptz, r_warranty int, r_days_left int)
language plpgsql security definer set search_path = public
as $$
begin
  return query
  select o.invoice, o.product_name, o.total_price, o.status, o.created_at, o.warranty_days,
         greatest(0, o.warranty_days - floor(extract(epoch from (now() - coalesce(o.paid_at, o.created_at))) / 86400))::int
  from orders o
  where o.invoice = upper(trim(p_invoice))
    and lower(trim(o.contact)) = lower(trim(p_contact))
  limit 1;
end;
$$;

-- Batalkan pesanan (admin): stok dikembalikan jika belum dibayar
create or replace function cancel_order(p_invoice text)
returns void
language plpgsql security definer set search_path = public
as $$
declare o orders%rowtype;
begin
  if not is_admin() then raise exception 'Akses ditolak'; end if;
  select * into o from orders where invoice = p_invoice for update;
  if not found then raise exception 'Pesanan tidak ditemukan'; end if;
  if o.status = 'Dibatalkan' then return; end if;
  if o.status = 'Menunggu Pembayaran' and o.product_id is not null then
    update products set stock = stock + 1, updated_at = now() where id = o.product_id;
  end if;
  update orders set status = 'Dibatalkan' where invoice = p_invoice;
end;
$$;

grant execute on function is_admin() to anon, authenticated;
grant execute on function create_order(text, text, text) to anon, authenticated;
grant execute on function lookup_order(text, text) to anon, authenticated;
grant execute on function cancel_order(text) to authenticated;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table admins   enable row level security;   -- tanpa policy: tidak bisa dibaca dari luar
alter table settings enable row level security;
alter table products enable row level security;
alter table orders   enable row level security;
alter table expenses enable row level security;

drop policy if exists "settings public read"  on settings;
drop policy if exists "settings admin all"    on settings;
drop policy if exists "products public read"  on products;
drop policy if exists "products admin all"    on products;
drop policy if exists "orders admin all"      on orders;
drop policy if exists "expenses admin all"    on expenses;

create policy "settings public read" on settings for select using (true);
create policy "settings admin all"   on settings for all using (is_admin()) with check (is_admin());

create policy "products public read" on products for select using (active);
create policy "products admin all"   on products for all using (is_admin()) with check (is_admin());

create policy "orders admin all"     on orders for all using (is_admin()) with check (is_admin());

create policy "expenses admin all"   on expenses for all using (is_admin()) with check (is_admin());

-- ============================================================
-- Setelah membuat akun admin di Authentication > Users, jalankan (ganti email):
--   insert into admins (user_id)
--   select id from auth.users where email = 'email-admin@contoh.com'
--   on conflict do nothing;
-- ============================================================

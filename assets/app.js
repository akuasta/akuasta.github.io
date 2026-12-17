/* Asthapedia Store Engine v2 — QRIS-Only (Static -> Dynamic DANA Bisnis) + Database Gratis */
const ASTHA_CONFIG = {
  storeName: "Asthapedia",
  waNumber: "6281234567890",
  discordUrl: "https://discord.com",
  telegramUrl: "https://t.me",

  // === QRIS STATIS DANA BISNIS ===
  // Tempel string QRIS statis DANA Bisnis kamu (yang diawali 000201...) di sini.
  // Bisa juga diatur langsung dari admin.html -> Tab Pengaturan QRIS & DB.
  staticQrisString: "",
  uniqueCodeMin: 0,
  uniqueCodeMax: 25,

  // === SUPABASE DATABASE ONLINE ===
  supabaseUrl: "https://dmeskvgqmkffmbejwja.supabase.co",
  supabaseAnonKey: "",

  // === OPSIONAL: CLOUDFLARE WORKER (API SUPPLIER) ===
  supplierWorkerUrl: ""
};

const STORAGE_KEYS = {
  products: "astha_products_v2",
  orders: "astha_orders_v2",
  expenses: "astha_expenses_v2",
  accounts: "astha_accounts_v2",
  reviews: "astha_reviews_v2",
  theme: "astha_theme_v2",
  settings: "astha_settings_v2",
  adminPin: "astha_admin_pin_v2"
};

const DEFAULT_PRODUCTS = [
  {
    id: "PRD-101",
    name: "Netflix Premium 1 Bulan (Sharing)",
    category: "Streaming",
    cost: 18000,
    price: 25000,
    oldPrice: 32000,
    stock: 14,
    warrantyDays: 30,
    flashSale: true,
    bundle: false,
    source: "manual",
    desc: "4K UHD, profil privat, garansi penuh 30 hari."
  },
  {
    id: "PRD-102",
    name: "Spotify Premium 1 Bulan (Individual)",
    category: "Musik",
    cost: 12000,
    price: 19000,
    oldPrice: 25000,
    stock: 20,
    warrantyDays: 30,
    flashSale: true,
    bundle: false,
    source: "manual",
    desc: "Tanpa iklan, bebas download offline, kualitas audio tinggi."
  },
  {
    id: "PRD-103",
    name: "Canva Pro 1 Bulan (Invite Email)",
    category: "Desain",
    cost: 4000,
    price: 10000,
    oldPrice: 15000,
    stock: 35,
    warrantyDays: 30,
    flashSale: false,
    bundle: false,
    source: "manual",
    desc: "Akses fitur Pro, brand kit, dan template premium."
  },
  {
    id: "PRD-104",
    name: "CapCut Pro 1 Bulan",
    category: "Editing",
    cost: 14000,
    price: 22000,
    oldPrice: 30000,
    stock: 9,
    warrantyDays: 25,
    flashSale: false,
    bundle: false,
    source: "manual",
    desc: "Bebas efek Pro, export tanpa watermark."
  },
  {
    id: "PRD-105",
    name: "Paket Bundling: Netflix + Spotify",
    category: "Bundling",
    cost: 29000,
    price: 40000,
    oldPrice: 55000,
    stock: 8,
    warrantyDays: 30,
    flashSale: true,
    bundle: true,
    source: "manual",
    desc: "Lebih hemat untuk hiburan harian 1 bulan penuh."
  },
  {
    id: "PRD-106",
    name: "YouTube Premium 1 Bulan",
    category: "Streaming",
    cost: 8000,
    price: 15000,
    oldPrice: 20000,
    stock: 18,
    warrantyDays: 30,
    flashSale: false,
    bundle: false,
    source: "manual",
    desc: "Bebas iklan, putar di latar belakang, termasuk YT Music."
  }
];

const DEFAULT_ORDERS = [
  {
    invoice: "AST-261217-001",
    customer: "Raka",
    contact: "081234567891",
    productId: "PRD-101",
    productName: "Netflix Premium 1 Bulan (Sharing)",
    cost: 18000,
    basePrice: 25000,
    uniqueCode: 12,
    price: 25012,
    paymentMethod: "QRIS",
    status: "Selesai",
    warrantyDays: 30,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
  }
];

const DEFAULT_REVIEWS = [
  { name: "Dina", product: "Canva Pro 1 Bulan", text: "Proses cepat, langsung aktif di email.", rating: 5 },
  { name: "Fajar", product: "Netflix Premium", text: "Aman, lancar 4K, admin ramah.", rating: 5 }
];

function formatRp(num) {
  return "Rp" + Number(num || 0).toLocaleString("id-ID");
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getSettings() {
  const s = readJSON(STORAGE_KEYS.settings, {});
  return {
    staticQrisString: s.staticQrisString ?? ASTHA_CONFIG.staticQrisString,
    uniqueCodeMax: s.uniqueCodeMax ?? ASTHA_CONFIG.uniqueCodeMax,
    supplierWorkerUrl: s.supplierWorkerUrl ?? ASTHA_CONFIG.supplierWorkerUrl,
    supabaseUrl: s.supabaseUrl || ASTHA_CONFIG.supabaseUrl,
    supabaseAnonKey: s.supabaseAnonKey || ASTHA_CONFIG.supabaseAnonKey
  };
}

function saveSettings(obj) {
  writeJSON(STORAGE_KEYS.settings, obj);
}

function getProducts() {
  const data = readJSON(STORAGE_KEYS.products, null);
  if (!data || !Array.isArray(data)) {
    writeJSON(STORAGE_KEYS.products, DEFAULT_PRODUCTS);
    return [...DEFAULT_PRODUCTS];
  }
  return data;
}

function saveProducts(list) {
  writeJSON(STORAGE_KEYS.products, list);
}

function getOrders() {
  const data = readJSON(STORAGE_KEYS.orders, null);
  if (!data || !Array.isArray(data)) {
    writeJSON(STORAGE_KEYS.orders, DEFAULT_ORDERS);
    return [...DEFAULT_ORDERS];
  }
  return data;
}

function saveOrders(list) {
  writeJSON(STORAGE_KEYS.orders, list);
}

function getExpenses() {
  return readJSON(STORAGE_KEYS.expenses, []);
}

function saveExpenses(list) {
  writeJSON(STORAGE_KEYS.expenses, list);
}

function getAccounts() {
  return readJSON(STORAGE_KEYS.accounts, []);
}

function saveAccounts(list) {
  writeJSON(STORAGE_KEYS.accounts, list);
}

function getReviews() {
  const data = readJSON(STORAGE_KEYS.reviews, null);
  if (!data || !Array.isArray(data)) {
    writeJSON(STORAGE_KEYS.reviews, DEFAULT_REVIEWS);
    return [...DEFAULT_REVIEWS];
  }
  return data;
}

function saveReviews(list) {
  writeJSON(STORAGE_KEYS.reviews, list);
}

function showToast(msg) {
  let el = document.getElementById("astha-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "astha-toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    el.style.display = "none";
  }, 2600);
}

function applySavedTheme() {
  const t = localStorage.getItem(STORAGE_KEYS.theme) || "light";
  document.body.classList.toggle("dark", t === "dark");
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = t === "dark" ? "Mode Terang" : "Mode Malam";
}

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem(STORAGE_KEYS.theme, isDark ? "dark" : "light");
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = isDark ? "Mode Terang" : "Mode Malam";
}

function maskPhone(phone) {
  const s = String(phone || "").replace(/\s+/g, "");
  if (s.length <= 6) return s;
  return s.slice(0, 4) + "****" + s.slice(-3);
}

function generateInvoice() {
  const d = new Date();
  const y = String(d.getFullYear()).slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.floor(100 + Math.random() * 900);
  return `AST-${y}${m}${day}-${rand}`;
}

/* ====== KONVERSI QRIS STATIS -> QRIS DINAMIS (CRC16 CCITT-FALSE) ====== */
function qrisCRC16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      } else {
        crc = (crc << 1) & 0xFFFF;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function convertStaticToDynamicQRIS(staticQris, amount) {
  if (!staticQris || !staticQris.startsWith("000201")) return "";
  let clean = staticQris.trim();
  // Buang tag CRC lama (6304XXXX)
  const crcIdx = clean.lastIndexOf("6304");
  if (crcIdx !== -1) clean = clean.slice(0, crcIdx);
  // Ubah POI Method 010211 (statis) -> 010212 (dinamis)
  clean = clean.replace("010211", "010212");

  const nominalStr = String(Math.round(Number(amount || 0)));
  const tag54 = "54" + String(nominalStr.length).padStart(2, "0") + nominalStr;

  const marker = "5802ID";
  const mIdx = clean.indexOf(marker);
  if (mIdx === -1) return "";

  const payload = clean.slice(0, mIdx) + tag54 + clean.slice(mIdx) + "6304";
  return payload + qrisCRC16(payload);
}

function getQrisImageUrl(qrisPayload) {
  return "https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=" + encodeURIComponent(qrisPayload);
}

function attach3DTilt() {
  document.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -8;
      const ry = ((x / rect.width) - 0.5) * 8;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px)";
    });
  });
}

function initFlashTimer() {
  const hEl = document.getElementById("cd-h");
  const mEl = document.getElementById("cd-m");
  const sEl = document.getElementById("cd-s");
  if (!hEl || !mEl || !sEl) return;

  function tick() {
    const now = new Date();
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    let diff = Math.max(0, Math.floor((end - now) / 1000));
    const h = Math.floor(diff / 3600);
    diff %= 3600;
    const m = Math.floor(diff / 60);
    const s = diff % 60;
    hEl.textContent = String(h).padStart(2, "0");
    mEl.textContent = String(m).padStart(2, "0");
    sEl.textContent = String(s).padStart(2, "0");
  }
  tick();
  setInterval(tick, 1000);
}

/* ====== ORDER & QRIS MODAL ====== */
function openOrderModal(productId) {
  const p = getProducts().find(x => x.id === productId);
  if (!p) return;
  const modal = document.getElementById("order-modal");
  if (!modal) return;

  document.getElementById("om-form-view").style.display = "block";
  document.getElementById("om-qris-view").style.display = "none";
  document.getElementById("om-product-id").value = p.id;
  document.getElementById("om-product-name").textContent = p.name;
  document.getElementById("om-product-price").textContent = formatRp(p.price);
  modal.classList.add("open");
}

function closeOrderModal() {
  const modal = document.getElementById("order-modal");
  if (modal) modal.classList.remove("open");
}

function submitOrder(event) {
  event.preventDefault();
  const productId = document.getElementById("om-product-id").value;
  const customer = document.getElementById("om-customer").value.trim();
  const contact = document.getElementById("om-contact").value.trim();

  const products = getProducts();
  const p = products.find(x => x.id === productId);
  if (!p || !customer || !contact) {
    showToast("Lengkapi nama & kontak terlebih dahulu.");
    return;
  }

  const settings = getSettings();
  const maxCode = Number(settings.uniqueCodeMax || 25);
  const uniqueCode = Math.floor(Math.random() * (maxCode + 1)); // 0..25
  const totalAmount = Number(p.price || 0) + uniqueCode;
  const invoice = generateInvoice();

  const orders = getOrders();
  orders.unshift({
    invoice,
    customer,
    contact,
    productId: p.id,
    productName: p.name,
    cost: Number(p.cost || 0),
    basePrice: Number(p.price || 0),
    uniqueCode,
    price: totalAmount,
    paymentMethod: "QRIS",
    status: "Menunggu Pembayaran",
    warrantyDays: Number(p.warrantyDays || 30),
    createdAt: new Date().toISOString()
  });
  saveOrders(orders);
  sbUpsertOrder(orders[0]);

  if (p.stock > 0) {
    p.stock -= 1;
    saveProducts(products);
    sbUpsertProduct(p);
  }

  // Tampilkan view QRIS di dalam modal
  document.getElementById("om-form-view").style.display = "none";
  document.getElementById("om-qris-view").style.display = "block";
  document.getElementById("qris-inv").textContent = invoice;
  document.getElementById("qris-prod").textContent = p.name;
  document.getElementById("qris-unique").textContent = "+" + uniqueCode;
  document.getElementById("qris-total").textContent = formatRp(totalAmount);

  const staticQris = (settings.staticQrisString || "").trim();
  const qrImg = document.getElementById("qris-img");
  const qrWarn = document.getElementById("qris-warn");
  if (staticQris && staticQris.startsWith("000201")) {
    const dynQris = convertStaticToDynamicQRIS(staticQris, totalAmount);
    qrImg.src = getQrisImageUrl(dynQris);
    qrImg.style.display = "block";
    qrWarn.style.display = "none";
  } else {
    qrImg.style.display = "none";
    qrWarn.style.display = "block";
  }

  const waBtn = document.getElementById("qris-wa-btn");
  if (waBtn) {
    const msg = encodeURIComponent(`Halo Asthapedia, saya sudah transfer QRIS.\nInvoice: ${invoice}\nProduk: ${p.name}\nNominal: ${formatRp(totalAmount)}`);
    waBtn.href = `https://wa.me/${ASTHA_CONFIG.waNumber}?text=${msg}`;
  }

  if (typeof window.renderCatalog === "function") window.renderCatalog();
  if (typeof window.renderHomeFeatured === "function") window.renderHomeFeatured();
}

function remainingWarrantyDays(order) {
  const start = new Date(order.createdAt).getTime();
  const elapsedDays = Math.floor((Date.now() - start) / 86400000);
  return Math.max(0, Number(order.warrantyDays || 0) - elapsedDays);
}

function renderProductCardHTML(p) {
  const tagClass = p.bundle ? "bundle" : (p.flashSale ? "flash" : "");
  const tagText = p.bundle ? "Bundling" : (p.flashSale ? "Flash Sale" : p.category);
  const oldHtml = p.oldPrice && Number(p.oldPrice) > Number(p.price)
    ? `<span class="price-old">${formatRp(p.oldPrice)}</span>`
    : "";
  return `
    <div class="product-3d-wrap">
      <div class="product-card">
        <div>
          <span class="product-tag ${tagClass}">${tagText}</span>
          <div class="product-title">${p.name}</div>
          <div class="product-desc">${p.desc || ""}</div>
        </div>
        <div>
          <div class="product-price">
            <span class="price-now">${formatRp(p.price)}</span>
            ${oldHtml}
          </div>
          <div class="product-meta">
            <span>Stok: ${p.stock}</span>
            <span>Garansi: ${p.warrantyDays || 30} hari</span>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:10px;" onclick="openOrderModal('${p.id}')" ${p.stock <= 0 ? "disabled" : ""}>
            ${p.stock > 0 ? "Beli via QRIS" : "Stok Habis"}
          </button>
        </div>
      </div>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  applySavedTheme();
  const tBtn = document.getElementById("theme-toggle");
  if (tBtn) tBtn.addEventListener("click", toggleTheme);
  initFlashTimer();
});


/* ====== SUPABASE REST API SYNC (PRODUCTS & ORDERS) ====== */
function getSupabaseConfig() {
  const s = getSettings();
  const url = String(s.supabaseUrl || ASTHA_CONFIG.supabaseUrl || "").trim().replace(/\/+$/, "");
  const key = String(s.supabaseAnonKey || ASTHA_CONFIG.supabaseAnonKey || "").trim();
  return { url, key, enabled: Boolean(url && key) };
}

function supabaseHeaders(key, prefer) {
  const h = {
    "apikey": key,
    "Authorization": "Bearer " + key,
    "Content-Type": "application/json"
  };
  if (prefer) h["Prefer"] = prefer;
  return h;
}

async function sbFetchProducts() {
  const { url, key, enabled } = getSupabaseConfig();
  if (!enabled) return null;
  try {
    const res = await fetch(`${url}/rest/v1/products?select=*&order=updated_at.desc`, {
      headers: supabaseHeaders(key)
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const mapped = rows.map(r => ({
      id: r.id,
      name: r.name,
      category: r.category || "Umum",
      cost: Number(r.cost || 0),
      price: Number(r.price || 0),
      oldPrice: Number(r.old_price || 0),
      stock: Number(r.stock || 0),
      warrantyDays: Number(r.warranty_days || 30),
      flashSale: Boolean(r.flash_sale),
      bundle: Boolean(r.bundle),
      desc: r.description || "",
      source: "supabase"
    }));
    saveProducts(mapped);
    return mapped;
  } catch (err) {
    console.warn("Supabase fetch products fallback:", err);
    return null;
  }
}

async function sbUpsertProduct(p) {
  const { url, key, enabled } = getSupabaseConfig();
  if (!enabled) return false;
  try {
    const payload = {
      id: p.id,
      name: p.name,
      category: p.category || "Umum",
      cost: Number(p.cost || 0),
      price: Number(p.price || 0),
      old_price: Number(p.oldPrice || 0),
      stock: Number(p.stock || 0),
      warranty_days: Number(p.warrantyDays || 30),
      flash_sale: Boolean(p.flashSale),
      bundle: Boolean(p.bundle),
      description: p.desc || "",
      updated_at: new Date().toISOString()
    };
    const res = await fetch(`${url}/rest/v1/products?on_conflict=id`, {
      method: "POST",
      headers: supabaseHeaders(key, "resolution=merge-duplicates,return=minimal"),
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch (err) {
    console.warn("Supabase upsert product error:", err);
    return false;
  }
}

async function sbDeleteProduct(id) {
  const { url, key, enabled } = getSupabaseConfig();
  if (!enabled) return false;
  try {
    const res = await fetch(`${url}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: supabaseHeaders(key)
    });
    return res.ok;
  } catch (err) {
    console.warn("Supabase delete product error:", err);
    return false;
  }
}

async function sbFetchOrders() {
  const { url, key, enabled } = getSupabaseConfig();
  if (!enabled) return null;
  try {
    const res = await fetch(`${url}/rest/v1/orders?select=*&order=created_at.desc`, {
      headers: supabaseHeaders(key)
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows)) return null;
    const mapped = rows.map(r => ({
      invoice: r.invoice,
      customer: r.customer,
      contact: r.contact,
      productId: r.product_id,
      productName: r.product_name,
      cost: Number(r.cost || 0),
      basePrice: Number(r.base_price || 0),
      uniqueCode: Number(r.unique_code || 0),
      price: Number(r.total_price || 0),
      paymentMethod: r.payment_method || "QRIS",
      status: r.status || "Menunggu Pembayaran",
      warrantyDays: Number(r.warranty_days || 30),
      createdAt: r.created_at || new Date().toISOString()
    }));
    saveOrders(mapped);
    return mapped;
  } catch (err) {
    console.warn("Supabase fetch orders fallback:", err);
    return null;
  }
}

async function sbUpsertOrder(o) {
  const { url, key, enabled } = getSupabaseConfig();
  if (!enabled) return false;
  try {
    const payload = {
      invoice: o.invoice,
      customer: o.customer,
      contact: o.contact,
      product_id: o.productId || null,
      product_name: o.productName,
      cost: Number(o.cost || 0),
      base_price: Number(o.basePrice || 0),
      unique_code: Number(o.uniqueCode || 0),
      total_price: Number(o.price || 0),
      payment_method: o.paymentMethod || "QRIS",
      status: o.status || "Menunggu Pembayaran",
      warranty_days: Number(o.warrantyDays || 30),
      created_at: o.createdAt || new Date().toISOString()
    };
    const res = await fetch(`${url}/rest/v1/orders?on_conflict=invoice`, {
      method: "POST",
      headers: supabaseHeaders(key, "resolution=merge-duplicates,return=minimal"),
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch (err) {
    console.warn("Supabase upsert order error:", err);
    return false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const cfg = getSupabaseConfig();
  if (cfg.enabled) {
    sbFetchProducts().then(res => {
      if (res && typeof window.renderCatalog === "function") window.renderCatalog();
      if (res && typeof window.renderHomeFeatured === "function") window.renderHomeFeatured();
    });
    sbFetchOrders();
  }
});


/* === Precision Drawer Fix v4 === */
window.openNavDrawer = function(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (e && e.stopPropagation) e.stopPropagation();
  if (typeof ensureDrawerExists === "function") ensureDrawerExists();
  var b = document.getElementById("astha-drawer-backdrop");
  var d = document.getElementById("astha-side-drawer");
  if (b) b.classList.add("open");
  if (d) d.classList.add("open");
  document.body.classList.add("drawer-open");
};

window.closeNavDrawer = function(e) {
  if (e && e.preventDefault) e.preventDefault();
  var b = document.getElementById("astha-drawer-backdrop");
  var d = document.getElementById("astha-side-drawer");
  if (b) b.classList.remove("open");
  if (d) d.classList.remove("open");
  document.body.classList.remove("drawer-open");
};

window.toggleNavDrawer = function(e) {
  var d = document.getElementById("astha-side-drawer");
  if (d && d.classList.contains("open")) {
    window.closeNavDrawer(e);
  } else {
    window.openNavDrawer(e);
  }
};

function bindSingleHamburger() {
  var btn = document.getElementById("hamburger-menu-btn");
  if (btn && !btn.dataset.boundV4) {
    btn.dataset.boundV4 = "1";
    btn.addEventListener("click", window.toggleNavDrawer);
  }
  document.addEventListener("keydown", function(ev) {
    if (ev.key === "Escape") window.closeNavDrawer();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bindSingleHamburger);
} else {
  bindSingleHamburger();
}

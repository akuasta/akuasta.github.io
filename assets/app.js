/* Asthapedia Store Engine - Gratis (localStorage + JSON + Opsional Cloudflare Worker) */
const ASTHA_CONFIG = {
  storeName: "Asthapedia",
  waNumber: "6281234567890",
  discordUrl: "https://discord.com",
  telegramUrl: "https://t.me",
  // Isi URL Cloudflare Worker kamu di sini jika sudah deploy worker/supplier-worker.js
  supplierWorkerUrl: ""
};

const STORAGE_KEYS = {
  products: "astha_products_v1",
  orders: "astha_orders_v1",
  expenses: "astha_expenses_v1",
  accounts: "astha_accounts_v1",
  reviews: "astha_reviews_v1",
  theme: "astha_theme_v1"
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
    price: 25000,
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
  }, 2400);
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

function openOrderModal(productId) {
  const products = getProducts();
  const p = products.find(x => x.id === productId);
  if (!p) return;

  let modal = document.getElementById("order-modal");
  if (!modal) return;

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
  const paymentMethod = document.getElementById("om-payment").value;

  const products = getProducts();
  const p = products.find(x => x.id === productId);
  if (!p || !customer || !contact) {
    showToast("Lengkapi data pesanan terlebih dahulu.");
    return;
  }

  const invoice = generateInvoice();
  const orders = getOrders();
  orders.unshift({
    invoice,
    customer,
    contact,
    productId: p.id,
    productName: p.name,
    cost: Number(p.cost || 0),
    price: Number(p.price || 0),
    paymentMethod,
    status: "Menunggu Pembayaran",
    warrantyDays: Number(p.warrantyDays || 30),
    createdAt: new Date().toISOString()
  });
  saveOrders(orders);

  if (p.stock > 0) {
    p.stock -= 1;
    saveProducts(products);
  }

  closeOrderModal();
  event.target.reset();
  alert(`Pesanan berhasil dibuat!\n\nNomor Invoice: ${invoice}\nProduk: ${p.name}\nTotal: ${formatRp(p.price)}\nMetode: ${paymentMethod}\n\nSimpan nomor invoice untuk cek status & garansi di halaman Cek Pesanan.`);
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
            ${p.stock > 0 ? "Pesan Sekarang" : "Stok Habis"}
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

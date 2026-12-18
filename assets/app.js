/* Asthapedia — konfigurasi dan helper bersama (dipakai semua halaman) */
const ASTHA = {
  storeName: "Asthapedia",
  waNumber: "6285155114843",                     // nomor WA admin, format 62...
  supabaseUrl: "https://dmesvkvgqmkffmbejwja.supabase.co",
  supabaseKey: "sb_publishable_hTrjSrwCYxV8ukXY-pz2Pw_kTV1wORN"    // Publishable key (BUKAN secret key)
};

const TOKEN_KEY = "astha_admin_token";

/* ---------- util tampilan ---------- */
function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function formatRp(n) { return "Rp" + Number(n || 0).toLocaleString("id-ID"); }
function formatDate(iso) {
  return iso ? new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-";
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
  window._toastTimer = setTimeout(() => { el.style.display = "none"; }, 2800);
}
function applyTheme() {
  const dark = localStorage.getItem("astha_theme") === "dark";
  document.body.classList.toggle("dark", dark);
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = dark ? "Mode Terang" : "Mode Malam";
}
function toggleTheme() {
  const dark = !document.body.classList.contains("dark");
  localStorage.setItem("astha_theme", dark ? "dark" : "light");
  applyTheme();
}

/* ---------- koneksi Supabase (REST, tanpa library) ---------- */
async function sbRequest(path, { method = "GET", body, headers = {} } = {}) {
  const token = localStorage.getItem(TOKEN_KEY) || ASTHA.supabaseKey;
  const res = await fetch(ASTHA.supabaseUrl + path, {
    method,
    headers: {
      apikey: ASTHA.supabaseKey,
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      ...headers
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = (data && (data.message || data.msg || data.error_description || data.hint)) || ("Error " + res.status);
    throw new Error(msg);
  }
  return data;
}

const api = {
  select: (table, query) => sbRequest(`/rest/v1/${table}?${query}`),
  insert: (table, row) => sbRequest(`/rest/v1/${table}`, { method: "POST", body: row, headers: { Prefer: "return=representation" } }),
  upsert: (table, rows, conflict) => sbRequest(`/rest/v1/${table}?on_conflict=${conflict}`, {
    method: "POST", body: rows, headers: { Prefer: "resolution=merge-duplicates,return=minimal" }
  }),
  update: (table, filter, row) => sbRequest(`/rest/v1/${table}?${filter}`, {
    method: "PATCH", body: row, headers: { Prefer: "return=representation" }
  }),
  remove: (table, filter) => sbRequest(`/rest/v1/${table}?${filter}`, {
    method: "DELETE", headers: { Prefer: "return=minimal" }
  }),
  rpc: (name, body = {}) => sbRequest(`/rest/v1/rpc/${name}`, { method: "POST", body })
};

const auth = {
  async login(email, password) {
    const data = await sbRequest("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
    localStorage.setItem(TOKEN_KEY, data.access_token);
  },
  logout() { localStorage.removeItem(TOKEN_KEY); },
  async isAdmin() {
    if (!localStorage.getItem(TOKEN_KEY)) return false;
    try { return (await api.rpc("is_admin")) === true; } catch { return false; }
  }
};

/* ---------- mapping kolom DB (snake_case) -> app (camelCase) ---------- */
function mapProduct(r) {
  return {
    id: r.id, name: r.name, category: r.category, cost: r.cost, price: r.price,
    oldPrice: r.old_price, stock: r.stock, warrantyDays: r.warranty_days,
    flashSale: r.flash_sale, bundle: r.bundle, desc: r.description, active: r.active
  };
}

/* ---------- QRIS statis -> dinamis (CRC16-CCITT) ---------- */
function qrisCRC16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function buildDynamicQris(staticQris, amount) {
  if (!staticQris || !staticQris.startsWith("000201")) return "";
  let clean = staticQris.trim();
  const crcIdx = clean.lastIndexOf("6304");
  if (crcIdx !== -1) clean = clean.slice(0, crcIdx);
  clean = clean.replace("010211", "010212");
  const nominal = String(Math.round(Number(amount || 0)));
  const tag54 = "54" + String(nominal.length).padStart(2, "0") + nominal;
  const idx = clean.indexOf("5802ID");
  if (idx === -1) return "";
  const payload = clean.slice(0, idx) + tag54 + clean.slice(idx) + "6304";
  return payload + qrisCRC16(payload);
}

function qrImageUrl(payload) {
  return "https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=" + encodeURIComponent(payload);
}

document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  const t = document.getElementById("theme-toggle");
  if (t) t.addEventListener("click", toggleTheme);
});

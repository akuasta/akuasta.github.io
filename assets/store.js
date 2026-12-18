/* Halaman katalog & checkout */
const DISCORD_INVITE = "https://discord.gg/GANTI_KODE_INVITE"; // link undangan server Discord Anda
const TELEGRAM_BOT = "https://t.me/GANTI_USERNAME_BOT";        // link bot Telegram Anda, contoh https://t.me/nama_bot
let PRODUCTS = [];
let SETTINGS = {};
let activeCategory = "Semua";
let currentProduct = null;

async function loadSettings() {
  const rows = await api.select("settings", "select=key,value");
  SETTINGS = Object.fromEntries(rows.map(r => [r.key, r.value]));
}

async function loadProducts() {
  const rows = await api.select("products", "select=*&active=eq.true&order=created_at.desc");
  PRODUCTS = rows.map(r => ({ ...mapProduct(r), deliveryMode: r.delivery_mode || "auto", icon: r.icon || "" }));
}

function renderChips() {
  const cats = ["Semua", ...new Set(PRODUCTS.map(p => p.category).filter(Boolean))];
  document.getElementById("category-chips").innerHTML = cats.map(c =>
    `<button type="button" class="chip ${c === activeCategory ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`
  ).join("");
}

function renderCatalog() {
  const q = document.getElementById("search-input").value.toLowerCase().trim();
  const list = PRODUCTS.filter(p =>
    (activeCategory === "Semua" || p.category === activeCategory) &&
    (!q || p.name.toLowerCase().includes(q) || (p.desc || "").toLowerCase().includes(q))
  );
  const grid = document.getElementById("catalog-grid");
  if (!list.length) {
    grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">Produk tidak ditemukan.</div>`;
    return;
  }
  grid.innerHTML = list.map(p => {
    const tag = p.bundle ? "Bundling" : (p.flashSale ? "Flash Sale" : p.category);
    const tagClass = p.bundle ? "bundle" : (p.flashSale ? "flash" : "");
    const old = p.oldPrice > p.price ? `<span class="price-old">${formatRp(p.oldPrice)}</span>` : "";
    const iconHtml = !p.icon ? ""
      : /^https?:\/\//.test(p.icon)
        ? `<img src="${esc(p.icon)}" alt="" loading="lazy" style="width:44px;height:44px;object-fit:contain;display:block;margin-bottom:8px;">`
        : `<div style="font-size:2rem;line-height:1;margin-bottom:8px;">${esc(p.icon)}</div>`;
    const manual = p.deliveryMode === "manual";
    const stockText = manual ? "Proses manual" : `Stok: ${p.stock}`;
    let btnText, btnDisabled;
    const fromBot = p.id.startsWith("BOT-");
    if (manual) { btnText = "Pesan (Proses Manual)"; btnDisabled = false; }
    else if (fromBot) { btnText = "Beli di Discord"; btnDisabled = false; }
    else if (p.stock > 0) { btnText = "Beli via QRIS"; btnDisabled = false; }
    else { btnText = "Stok Habis"; btnDisabled = true; }
    return `
      <div class="product-3d-wrap"><div class="product-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <span class="product-tag ${tagClass}">${esc(tag)}</span>
            ${iconHtml}
          </div>
          <div class="product-title">${esc(p.name)}</div>
          <div class="product-desc">${esc(p.desc)}</div>
        </div>
        <div>
          <div class="product-price"><span class="price-now">${formatRp(p.price)}</span> ${old}</div>
          <div class="product-meta"><span>${stockText}</span><span>Garansi: ${p.warrantyDays} hari</span></div>
          ${fromBot
            ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
                 <a class="btn btn-primary" style="text-align:center;text-decoration:none;" href="${esc(DISCORD_INVITE)}" target="_blank" rel="noopener">Beli di Discord</a>
                 <a class="btn btn-outline" style="text-align:center;text-decoration:none;" href="${esc(TELEGRAM_BOT)}" target="_blank" rel="noopener">Beli di Telegram</a>
               </div>`
            : `<button class="btn btn-primary" style="width:100%;margin-top:10px;" data-buy="${esc(p.id)}" ${btnDisabled ? "disabled" : ""}>${btnText}</button>`}
        </div>
      </div></div>`;
  }).join("");
}

function openOrderModal(id) {
  currentProduct = PRODUCTS.find(p => p.id === id);
  if (!currentProduct) return;
  document.getElementById("om-form-view").style.display = "block";
  document.getElementById("om-qris-view").style.display = "none";
  document.getElementById("om-product-name").textContent = currentProduct.name;
  document.getElementById("om-product-price").textContent = formatRp(currentProduct.price);
  document.getElementById("order-modal").classList.add("open");
}

function closeOrderModal() {
  document.getElementById("order-modal").classList.remove("open");
}

async function submitOrder(e) {
  e.preventDefault();
  const btn = document.getElementById("om-submit");
  btn.disabled = true;
  try {
    const [row] = await api.rpc("create_order", {
      p_product_id: currentProduct.id,
      p_customer: document.getElementById("om-customer").value,
      p_contact: document.getElementById("om-contact").value
    });
    showQris(row);
    await loadProducts();
    renderCatalog();
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.disabled = false;
  }
}

function showQris(row) {
  document.getElementById("om-form-view").style.display = "none";
  document.getElementById("om-qris-view").style.display = "block";
  document.getElementById("qris-inv").textContent = row.r_invoice;
  document.getElementById("qris-prod").textContent = row.r_product;
  document.getElementById("qris-unique").textContent = "+" + row.r_unique;
  document.getElementById("qris-total").textContent = formatRp(row.r_total);

  const img = document.getElementById("qris-img");
  const warn = document.getElementById("qris-warn");
  const payload = buildDynamicQris(SETTINGS.qris_static, row.r_total);
  if (payload) {
    img.src = qrImageUrl(payload);
    img.style.display = "block";
    warn.style.display = "none";
  } else {
    img.style.display = "none";
    warn.style.display = "block";
  }

  const msg = `Halo ${ASTHA.storeName}, saya sudah transfer QRIS.\nInvoice: ${row.r_invoice}\nProduk: ${row.r_product}\nNominal: ${formatRp(row.r_total)}`;
  document.getElementById("qris-wa-btn").href = `https://wa.me/${ASTHA.waNumber}?text=${encodeURIComponent(msg)}`;
}

document.addEventListener("DOMContentLoaded", async () => {
  document.getElementById("search-input").addEventListener("input", renderCatalog);
  document.getElementById("category-chips").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    activeCategory = b.dataset.cat;
    renderChips();
    renderCatalog();
  });
  document.getElementById("catalog-grid").addEventListener("click", e => {
    const b = e.target.closest("[data-buy]");
    if (b) openOrderModal(b.dataset.buy);
  });
  try {
    await Promise.all([loadSettings(), loadProducts()]);
    renderChips();
    renderCatalog();
  } catch (err) {
    showToast("Gagal memuat produk: " + err.message);
  }
});

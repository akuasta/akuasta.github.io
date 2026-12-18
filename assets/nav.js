/* Header, menu garis tiga, dan navigasi bawah. Dipakai semua halaman publik.
   Halaman menandai dirinya dengan <body data-page="..."> */
(function () {
  const page = document.body.dataset.page || "";

  const ICON = {
    home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/>',
    doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
    phone: '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.2A8.5 8.5 0 1 1 21 11.5z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20.5l1.3-4.6A8 8 0 1 1 21 12z"/>',
    send: '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>'
  };
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;

  const BOTTOM = [
    { id: "index", href: "index.html", label: "Beranda", icon: "home" },
    { id: "katalog", href: "katalog.html", label: "Katalog", icon: "grid" },
    { id: "cek", href: "cek-pesanan.html", label: "Cek Order", icon: "search" },
    { id: "beli", href: "cara-beli.html", label: "Cara Beli", icon: "help" }
  ];

  const MENU = [
    { href: "index.html", label: "Beranda", icon: "home" },
    { href: "katalog.html", label: "Katalog", icon: "grid" },
    { href: "cek-pesanan.html", label: "Cek Pesanan & Garansi", icon: "search" },
    { href: "cara-beli.html", label: "Cara Beli", icon: "help" },
    { href: "sk.html", label: "Syarat & Ketentuan", icon: "doc" }
  ];

  const CONTACT = [
    { href: `https://wa.me/${LINKS.whatsapp}`, label: "WhatsApp Admin", icon: "phone" },
    { href: LINKS.discord, label: "Server Discord", icon: "chat" },
    { href: LINKS.telegram, label: "Bot Telegram", icon: "send" }
  ];

  const header = `
    <header class="site-header">
      <div class="header-inner">
        <div class="brand"><a href="index.html" class="brand-label">${ASTHA.storeName}</a></div>
        <div class="header-actions">
          <button id="theme-toggle" class="icon-btn" type="button">Mode Malam</button>
          <button id="hamburger-menu-btn" type="button" class="menu-trigger-btn" aria-label="Buka menu">
            <svg viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>
          </button>
        </div>
      </div>
    </header>`;

  const drawer = `
    <div id="astha-drawer-backdrop" class="drawer-backdrop"></div>
    <aside id="astha-side-drawer" class="side-drawer" aria-label="Menu">
      <div class="drawer-top">
        <strong>Menu ${ASTHA.storeName}</strong>
        <button type="button" class="btn btn-outline btn-sm" id="drawer-close">Tutup</button>
      </div>
      <nav class="drawer-links">
        ${MENU.map(m => `<a href="${m.href}" class="${m.href === page + ".html" ? "active" : ""}"><span class="di">${svg(m.icon)}</span><span class="dl">${m.label}</span><span class="dc">${svg("chevron")}</span></a>`).join("")}
      </nav>
      <div class="drawer-section">Kontak Admin</div>
      <nav class="drawer-links">
        ${CONTACT.map(c => `<a href="${c.href}" target="_blank" rel="noopener"><span class="di">${svg(c.icon)}</span><span class="dl">${c.label}</span><span class="dc">${svg("chevron")}</span></a>`).join("")}
      </nav>
      <p class="drawer-foot">Pembayaran QRIS &bull; Garansi sesuai produk</p>
    </aside>`;

  const bottom = `
    <nav class="bottom-nav" aria-label="Navigasi bawah">
      ${BOTTOM.map(b => `<a href="${b.href}" class="${b.id === page ? "active" : ""}">${svg(b.icon)}<span>${b.label}</span></a>`).join("")}
    </nav>`;

  document.body.insertAdjacentHTML("afterbegin", header + drawer);
  document.body.insertAdjacentHTML("beforeend", bottom);

  const drawerEl = document.getElementById("astha-side-drawer");
  const backdrop = document.getElementById("astha-drawer-backdrop");
  const open = () => { drawerEl.classList.add("open"); backdrop.classList.add("open"); document.body.classList.add("drawer-open"); };
  const close = () => { drawerEl.classList.remove("open"); backdrop.classList.remove("open"); document.body.classList.remove("drawer-open"); };
  document.getElementById("hamburger-menu-btn").addEventListener("click", () =>
    drawerEl.classList.contains("open") ? close() : open());
  document.getElementById("drawer-close").addEventListener("click", close);
  backdrop.addEventListener("click", close);
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();

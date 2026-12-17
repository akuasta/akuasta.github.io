/**
 * Template Cloudflare Worker (Free Plan) — Proxy Aman API Supplier Asthapedia
 * Cara pakai:
 * 1. Deploy file ini di Cloudflare Workers (gratis hingga 100.000 request/hari).
 * 2. Tambahkan Environment Variable di dashboard Cloudflare:
 *    - SUPPLIER_API_URL = https://api.supplier-kamu.com/products
 *    - SUPPLIER_API_KEY = isi_api_key_kamu
 *    - DEFAULT_MARGIN   = 5000
 * 3. Masukkan URL Worker tersebut ke ASTHA_CONFIG.supplierWorkerUrl di assets/app.js
 */
export default {
  async fetch(request, env) {
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    try {
      const apiRes = await fetch(env.SUPPLIER_API_URL, {
        headers: {
          "Authorization": `Bearer ${env.SUPPLIER_API_KEY}`,
          "Accept": "application/json"
        }
      });
      const raw = await apiRes.json();
      const margin = Number(env.DEFAULT_MARGIN || 5000);

      // Sesuaikan mapping field di bawah ini dengan format JSON supplier kamu
      const items = (Array.isArray(raw) ? raw : (raw.data || [])).map((x, idx) => ({
        id: `SUP-${x.id || idx}`,
        name: x.name || x.nama || "Produk Supplier",
        category: x.category || x.kategori || "Supplier",
        cost: Number(x.price || x.harga || 0),
        price: Number(x.price || x.harga || 0) + margin,
        oldPrice: 0,
        stock: Number(x.stock || x.stok || 0),
        warrantyDays: 30,
        flashSale: false,
        bundle: false,
        source: "supplier",
        desc: x.desc || x.deskripsi || ""
      }));

      return new Response(JSON.stringify({ ok: true, products: items }), { headers });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: String(err) }), {
        status: 500,
        headers
      });
    }
  }
};

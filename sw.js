/* Service worker – Góc Ôn Thi (bản web).
   - Trang (index.html): mạng trước, mất mạng thì dùng bản đã lưu → luôn nhận bản mới khi có mạng.
   - File css/js có ?v=<băm> (deploy.sh gắn): lấy từ bộ nhớ trước, vì băm đổi thì URL đổi; bản cũ cùng tên bị xóa.
   - Ảnh, font: bộ nhớ trước, đồng thời cập nhật ngầm.
   - Tài nguyên ngoài (Firebase, Google) không đụng tới. */
const KHO = "goc-on-thi-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== KHO) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate") return e.respondWith(trang(r));
  if (u.searchParams.has("v")) return e.respondWith(coDinh(r, u));
  e.respondWith(capNhatNgam(r, e));
});
async function trang(r) {
  const kho = await caches.open(KHO);
  // mỗi trang (index.html, thue.html) lưu riêng theo đường dẫn, bỏ phần ?…
  const u = new URL(r.url), khoa = u.origin + (u.pathname.endsWith("/") ? u.pathname + "index.html" : u.pathname);
  try { const res = await fetch(r, { cache: "no-cache" }); if (res.ok) kho.put(khoa, res.clone()); return res; }
  catch { return (await kho.match(khoa)) || (await kho.match(r)) || Response.error(); }
}
async function coDinh(r, u) {
  const kho = await caches.open(KHO), co = await kho.match(r);
  if (co) return co;
  const res = await fetch(r);
  if (res.ok) {
    for (const k of await kho.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) kho.delete(k); }
    kho.put(r, res.clone());
  }
  return res;
}
async function capNhatNgam(r, e) {
  const kho = await caches.open(KHO), co = await kho.match(r);
  const moi = fetch(r).then((res) => { if (res.ok) kho.put(r, res.clone()); return res; }).catch(() => co);
  if (co) { e.waitUntil(moi); return co; }
  return moi;
}

/* Đồng bộ tiến độ qua tài khoản Google (Firebase Auth + Firestore).
   Dữ liệu: tien_do/{uid} = { s: chuỗi JSON trạng thái, t: thời điểm, dev: mã thiết bị }.
   Quy tắc Firestore chỉ cho chính chủ tài khoản đọc/ghi. Chạy offline/file:// thì nút tự ẩn. */
(() => {
  const CFG = {
    apiKey: "AIzaSyDhKy1hO_KbTcbx8HdqfUgSF612SWjKMuQ",
    authDomain: "goc-on-thi-sync.firebaseapp.com",
    projectId: "goc-on-thi-sync",
    appId: "1:581627211324:web:26a8b632395f0dd38f9d39",
  };
  const V = "12.7.0", CDN = (m) => `https://www.gstatic.com/firebasejs/${V}/firebase-${m}.js`;
  const nut = document.getElementById("nut-tk");
  if (!nut) return;
  if (!window.TCTT) { // app.js cũ còn trong bộ nhớ đệm trình duyệt
    nut.addEventListener("click", () => location.reload());
    return;
  }
  if (!/^https?:$/.test(location.protocol)) { nut.hidden = true; return; }

  const DEV = (() => { let d = localStorage.getItem("tctt_dev"); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem("tctt_dev", d); } return d; })();
  const UI = ["tab", "man", "view", "chap", "set"]; // trạng thái màn hình: giữ riêng từng máy
  const loi = (m) => { const t = document.createElement("div"); t.className = "huy-bao tk-toast"; t.setAttribute("role", "status"); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3500); };
  const chuKy = (s) => JSON.stringify(s, (k, v) => (UI.includes(k) || k === "capNhat" ? undefined : v));

  /* ---- gộp hai bản tiến độ: không bao giờ làm mất câu đã làm ---- */
  const dem = (b) => Object.keys((b && b.tl) || {}).length + (b && b.xong ? 1000 : 0);
  function gop(may, tk) {
    const moiHon = (tk.capNhat || 0) > (may.capNhat || 0);
    const [n, c] = moiHon ? [tk, may] : [may, tk];
    const r = JSON.parse(JSON.stringify(n));
    for (const k of UI) if (k in may) r[k] = may[k];
    r.dem = { ...(c.dem || {}) }; for (const [d, v] of Object.entries(n.dem || {})) r.dem[d] = Math.max(v, r.dem[d] || 0);
    r.ngay = [...new Set([...(c.ngay || []), ...(n.ngay || [])])].sort();
    const ls = new Map(); for (const x of [...(c.lichSu || []), ...(n.lichSu || [])]) ls.set(x.t, x);
    r.lichSu = [...ls.values()].sort((a, b) => a.t - b.t).slice(-200);
    r.huy = { ...(n.huy || {}) }; for (const [h, d] of Object.entries(c.huy || {})) if (!r.huy[h] || d < r.huy[h]) r.huy[h] = d;
    r.the = r.the || {}; r.the.thuoc = [...new Set([...((c.the || {}).thuoc || []), ...((n.the || {}).thuoc || [])])];
    r.nam = { ...(c.nam || {}) }; for (const [k, v] of Object.entries(n.nam || {})) r.nam[k] = [...new Set([...(r.nam[k] || []), ...v])];
    r.kq = { ...(c.kq || {}) }; for (const [k, v] of Object.entries(n.kq || {})) r.kq[k] = { ...(r.kq[k] || {}), ...v };
    r.bai = { ...(n.bai || {}) }; for (const [k, b] of Object.entries(c.bai || {})) if (!r.bai[k] || dem(b) > dem(r.bai[k])) r.bai[k] = b;
    r.saiDem = { ...(c.saiDem || {}) }; for (const [k, v] of Object.entries(n.saiDem || {})) r.saiDem[k] = { s: Math.max(v.s, (r.saiDem[k] || {}).s || 0), l: v.l }; // số lần sai: lấy lớn hơn
    r.capNhat = Math.max(may.capNhat || 0, tk.capNhat || 0);
    return r;
  }

  let fb = null, nguoi = null, daGui = "", hen = 0, xongDau = false, lanCuoi = 0;
  const nap = () => fb || (fb = Promise.all([CDN("app"), CDN("auth"), CDN("firestore")].map((u) => import(u))).then(([A, Au, F]) => {
    const app = A.initializeApp(CFG), auth = Au.getAuth(app), db = F.getFirestore(app);
    return { Au, F, auth, db };
  }));

  async function gui() {
    hen = 0; if (!nguoi || !xongDau) return;
    const S = window.TCTT.lay(), ck = chuKy(S); if (ck === daGui) return;
    S.capNhat = Date.now();
    const { F, db } = await nap();
    try {
      await F.setDoc(F.doc(db, "tien_do", nguoi.uid), { s: JSON.stringify(S), t: S.capNhat, dev: DEV });
      daGui = ck; lanCuoi = S.capNhat; veNut();
    } catch (e) { loi("Chưa đồng bộ được: " + (e.code || e.message)); }
  }
  window.__dongBo = () => { if (nguoi && xongDau && !hen) hen = setTimeout(gui, 2500); };
  addEventListener("pagehide", () => { if (hen) { clearTimeout(hen); gui(); } });

  function nhan(snap) {
    if (snap.metadata.hasPendingWrites) return;
    const S = window.TCTT.lay();
    if (!snap.exists()) { xongDau = true; daGui = ""; gui(); return; }
    const d = snap.data();
    if (xongDau && d.dev === DEV) return;
    let tk; try { tk = JSON.parse(d.s); } catch { return; }
    if (window.TCTT.chuyen) tk = window.TCTT.chuyen(tk); // tiến độ từ máy chưa cập nhật: đổi vị trí câu trước khi gộp
    const r = gop(S, tk);
    lanCuoi = d.t; xongDau = true;
    if (chuKy(r) !== chuKy(S)) { window.TCTT.dat(r); if (d.dev !== DEV) loi("Đã đồng bộ tiến độ từ thiết bị khác"); }
    daGui = chuKy(tk); window.__dongBo(); veNut();
  }

  let huyNghe = null;
  async function batDau() {
    const { Au, F, auth, db } = await nap();
    Au.onAuthStateChanged(auth, (u) => {
      nguoi = u; xongDau = false; daGui = "";
      if (huyNghe) { huyNghe(); huyNghe = null; }
      if (u) huyNghe = F.onSnapshot(F.doc(db, "tien_do", u.uid), nhan, (e) => loi("Lỗi đồng bộ: " + (e.code || e.message)));
      veNut();
    });
  }

  function veNut() {
    nut.classList.toggle("co-tk", !!nguoi);
    nut.title = nguoi ? `Đang đồng bộ: ${nguoi.email}` : "Đăng nhập để đồng bộ tiến độ";
    const a = nut.querySelector(".tk-anh");
    a.style.backgroundImage = nguoi && nguoi.photoURL ? `url("${nguoi.photoURL}")` : "";
  }

  /* ---- hộp tài khoản ---- */
  const hop = document.createElement("dialog"); hop.className = "hop-tk giay"; document.body.append(hop);
  const tg = (t) => t ? new Date(t).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }) : "chưa";
  function moHop() {
    const esc = (x) => String(x || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    hop.innerHTML = nguoi ? `<h2>Tài khoản</h2>
      <p class="tk-ai">${nguoi.photoURL ? `<img src="${esc(nguoi.photoURL)}" alt="" referrerpolicy="no-referrer">` : ""}<span><b>${esc(nguoi.displayName)}</b><br>${esc(nguoi.email)}</span></p>
      <p>Tiến độ tự đồng bộ giữa mọi thiết bị đăng nhập tài khoản này. Lần đồng bộ gần nhất: <b>${tg(lanCuoi)}</b>.</p>
      <div class="hang"><button class="nut" data-tk="gui">Đồng bộ ngay</button><button class="nut" data-tk="ra">Đăng xuất</button><button class="nut dam" data-tk="dong">Đóng</button></div>`
      : `<h2>Đồng bộ tiến độ</h2>
      <p>Đăng nhập Google để mang tiến độ (câu đã làm, điểm, huy hiệu, thẻ đã thuộc) sang điện thoại và máy khác.</p>
      <p class="tk-nho">Chỉ bạn xem được dữ liệu của mình. Tiến độ đang có trên máy này sẽ được gộp vào tài khoản, không bị mất.</p>
      <div class="hang"><button class="nut dam" data-tk="vao">Đăng nhập bằng Google</button><button class="nut" data-tk="dong">Để sau</button></div>`;
    if (!hop.open) hop.showModal();
  }
  hop.addEventListener("click", async (e) => {
    const v = e.target.closest("[data-tk]")?.dataset.tk; if (e.target === hop) return hop.close(); if (!v) return;
    if (v === "dong") return hop.close();
    try {
      const { Au, auth } = await nap();
      if (v === "vao") { await Au.signInWithPopup(auth, new Au.GoogleAuthProvider()); hop.close(); loi("Đã đăng nhập, đang đồng bộ…"); }
      if (v === "ra") { await gui(); await Au.signOut(auth); hop.close(); loi("Đã đăng xuất. Tiến độ vẫn còn trên máy này."); }
      if (v === "gui") { daGui = ""; await gui(); moHop(); }
    } catch (er) {
      if (er.code === "auth/popup-closed-by-user" || er.code === "auth/cancelled-popup-request") return loi("Chưa đăng nhập: cửa sổ Google đã bị đóng.");
      if (er.code === "auth/popup-blocked") { const { Au, auth } = await nap(); return Au.signInWithRedirect(auth, new Au.GoogleAuthProvider()); }
      loi(er.code === "auth/popup-blocked" ? "Trình duyệt chặn cửa sổ đăng nhập, hãy cho phép popup." : "Lỗi: " + (er.code || er.message));
    }
  });
  nut.addEventListener("click", () => { nap().then(moHop, () => loi("Không tải được dịch vụ đồng bộ (kiểm tra mạng).")); });
  batDau().catch(() => {});
})();

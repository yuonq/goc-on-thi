/* Đồng bộ tiến độ qua tài khoản Google (Firebase Auth + Firestore).
   Dữ liệu: tien_do/{uid} = { s: chuỗi JSON trạng thái, t: thời điểm, dev: mã thiết bị }.
   Quy tắc Firestore chỉ cho chính chủ tài khoản đọc/ghi. Chạy offline/file:// thì nút tự ẩn.
   Bảng xếp hạng: bxh/{uid} = { ten: biệt danh, lam, dung, tong, pt, t } – ai cũng đọc được,
   chỉ chính chủ ghi được (quy tắc kiểm tra kiểu và khoảng số). Biệt danh lưu trong trạng thái (S.bietDanh) nên đồng bộ theo tài khoản. */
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

  // mỗi môn một tài liệu tiến độ và một bảng xếp hạng riêng (window.MON do app.js điền: tctt -> tien_do, bxh; thue -> tien_do_thue, bxh_thue)
  const MON = window.MON || { id: "tctt", tienDo: "tien_do", bxh: "bxh" };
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
    r.co = { ...(c.co || {}) }; for (const [k, v] of Object.entries(n.co || {})) if (!r.co[k] || v.t >= r.co[k].t) r.co[k] = v; // cờ: lần bấm sau cùng thắng
    r.kyLuc = { ...(c.kyLuc || {}) }; for (const [k, v] of Object.entries(n.kyLuc || {})) if (!r.kyLuc[k] || v.d > r.kyLuc[k].d || (v.d === r.kyLuc[k].d && v.cham > r.kyLuc[k].cham)) r.kyLuc[k] = v; // kỷ lục: lấy điểm cao hơn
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
      await F.setDoc(F.doc(db, MON.tienDo, nguoi.uid), { s: JSON.stringify(S), t: S.capNhat, dev: DEV });
      daGui = ck; lanCuoi = S.capNhat; veNut();
    } catch (e) { loi("Chưa đồng bộ được: " + (e.code || e.message)); }
    guiBxh();
  }

  /* ---- bảng xếp hạng ---- */
  const tenMacDinh = (u) => "Bạn ẩn danh " + u.uid.slice(0, 4).toUpperCase();
  // môn khác chưa đặt biệt danh thì mượn biệt danh đã đặt ở bảng xếp hạng môn TCTT (bxh/{uid}, ai cũng đọc được)
  let tenChung = "";
  async function layTenChung() {
    if (MON.bxh === "bxh" || !nguoi) return;
    try { const { F, db } = await nap(), d = await F.getDoc(F.doc(db, "bxh", nguoi.uid)), t = d.exists() ? String(d.data().ten || "") : "";
      if (t && !t.startsWith("Bạn ẩn danh")) { tenChung = t; veBxh(); guiBxh(); baoDoi(); } } catch {}
  }
  const tenCuaToi = () => { const b = (window.TCTT.lay().bietDanh || "").trim(); return b || tenChung || (nguoi ? tenMacDinh(nguoi) : ""); };
  let bxhDaGui = "";
  async function guiBxh() {
    if (!nguoi || !xongDau) return;
    const k = window.TCTT.tongKet(), ten = tenCuaToi().slice(0, 24);
    const pt = k.lam ? Math.round((k.dung / k.lam) * 1000) / 10 : 0;
    const ck = [ten, k.lam, k.dung, k.tong].join("|"); if (ck === bxhDaGui || !k.tong) return;
    const { F, db } = await nap();
    try {
      await F.setDoc(F.doc(db, MON.bxh, nguoi.uid), { ten, lam: k.lam, dung: k.dung, tong: k.tong, pt, t: F.serverTimestamp() });
      bxhDaGui = ck; bxhLuc = 0; window.__bxhVe();
    } catch (e) { console.warn("bxh", e); }
  }
  let bxhDs = null, bxhLuc = 0, bxhDangTai = false;
  async function taiBxh() {
    if (bxhDangTai) return; bxhDangTai = true;
    try {
      const { F, db } = await nap();
      const q = (f) => F.getDocs(F.query(F.collection(db, MON.bxh), F.orderBy(f, "desc"), F.limit(200)));
      const a = await q("lam");
      const m = new Map(); for (const d of a.docs) m.set(d.id, { id: d.id, ...d.data() });
      bxhDs = [...m.values()]; bxhLuc = Date.now();
    } catch (e) { bxhDs = bxhDs || []; bxhLuc = Date.now(); console.warn("bxh", e); }
    bxhDangTai = false; veBxh();
  }
  // avatar: ảnh riêng gắn theo uid (ảnh do chủ web cung cấp), còn lại là hình pixel 5×5 đối xứng sinh từ uid
  const AV_RIENG = { bm3yOTN9aEZ9osAeIFDc3Ps6TKt1: "img/av-nam.png", // "Bông tuyết"
    xysGNrUYjOZHaEUyGTBPI8m7Ns63: "img/av-nu.png", // bạn nữ (theo yêu cầu chủ web 17/12)
    atNMUKtzxvdY8HT2H2pBdqv02It1: "img/av-nam2.png" }; // bạn nam thứ hai (theo yêu cầu chủ web 17/12)
  const avCache = new Map();
  function avatar(id) {
    if (AV_RIENG[id]) return AV_RIENG[id];
    if (avCache.has(id)) return avCache.get(id);
    let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const mau = `hsl(${h % 360} 70% 55%)`, nen = `hsl(${h % 360} 80% 93%)`;
    let r = `<rect width="7" height="7" fill="${nen}"/>`;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
      h = Math.imul(h ^ (h >>> 13), 2246822507) >>> 0;
      if (h & 1) { r += `<rect x="${1 + x}" y="${1 + y}" width="1" height="1" fill="${mau}"/>`; if (x < 2) r += `<rect x="${5 - x}" y="${1 + y}" width="1" height="1" fill="${mau}"/>`; }
    }
    const u = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 7" shape-rendering="crispEdges">${r}</svg>`);
    avCache.set(id, u); return u;
  }
  function veBxh() {
    const ol = document.querySelector("#bxh .bxh-ds"), chan = document.querySelector("#bxh .bxh-chan"); if (!ol) return;
    const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    let ds = (bxhDs || []).filter((x) => x.lam > 0);
    if (nguoi) { // dòng của mình lấy số mới nhất trên máy, khỏi chờ tải lại
      const k = window.TCTT.tongKet(), toi = { id: nguoi.uid, ten: tenCuaToi(), lam: k.lam, dung: k.dung, tong: k.tong, pt: k.lam ? Math.round((k.dung / k.lam) * 1000) / 10 : 0 };
      ds = ds.filter((x) => x.id !== nguoi.uid); if (toi.lam > 0) ds.push(toi);
    }
    ds.sort((a, b) => b.lam - a.lam || (a.t?.seconds ?? 0) - (b.t?.seconds ?? 0)); // chỉ xếp theo số câu đã làm; bằng nhau thì ai đạt trước đứng trên
    const viTri = nguoi ? ds.findIndex((x) => x.id === nguoi.uid) : -1;
    // tổng số câu lấy theo bản web đang xem, không theo số mỗi người gửi lên (máy chạy bản cũ gửi tổng cũ, vd 1263)
    const TONG = window.TCTT.tongKet().tong;
    const dong = (x, i) => `<li class="${x.id === nguoi?.uid ? "toi" : ""}${i < 3 ? " top top" + (i + 1) : ""}"><span class="bxh-hang">${i + 1}</span>
      <span class="bxh-ten"><img class="bxh-av${AV_RIENG[x.id] ? " rieng" : ""}" src="${avatar(x.id)}" alt="" loading="lazy">${esc(x.ten)}${x.id === nguoi?.uid ? " <small>(bạn)</small>" : ""}</span>
      <span class="bxh-so"><b>${Math.min(x.lam, TONG)}</b>/${TONG} câu<i style="--p:${TONG ? Math.min(1, x.lam / TONG) : 0}"></i></span></li>`;
    veBuc(ds, TONG);
    if (bxhDs === null) ol.innerHTML = `<li class="bxh-trong">Đang tải bảng xếp hạng…</li>`;
    else if (!ds.length) ol.innerHTML = `<li class="bxh-trong">Chưa có ai trên bảng. Đăng nhập và làm vài câu để mở màn!</li>`;
    else ol.innerHTML = ds.slice(0, 20).map(dong).join("") + (viTri >= 20 ? `<li class="bxh-cach">…</li>` + dong(ds[viTri], viTri) : "");
    if (chan) chan.innerHTML = nguoi
      ? `<span>Tên trên bảng: <b>${esc(tenCuaToi())}</b></span><button class="nut" data-bxh-ten>Đổi biệt danh</button>`
      : `<span>Đăng nhập Google (nút hình người ở góc trên) để có tên trên bảng.</span><button class="nut dam" data-bxh-vao>Đăng nhập</button>`;
  }
  // bục vinh danh top 3 (thứ tự trên bục: hạng 2 – hạng 1 – hạng 3); bục mọc lên một lần mỗi lần tải trang
  let bucDaVao = false;
  const VUONG_MIEN = `<svg class="bxh-mien" viewBox="0 0 24 18"><path d="M2 16 L1 4 L7 9 L12 1 L17 9 L23 4 L22 16 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="11" r="2" fill="#ef4444"/><circle cx="6" cy="12" r="1.4" fill="#3b82f6"/><circle cx="18" cy="12" r="1.4" fill="#3b82f6"/></svg>`;
  function veBuc(ds, TONG) {
    const el = document.querySelector("#bxh .bxh-buc"); if (!el) return;
    const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const o = (x, h) => x
      ? `<div class="buc buc${h}" style="--d:${h === 1 ? 0.35 : h === 2 ? 0.15 : 0.5}s"><div class="buc-nguoi">${h === 1 ? VUONG_MIEN + '<i class="lap l1"></i><i class="lap l2"></i><i class="lap l3"></i>' : ""}
          <img class="bxh-av${AV_RIENG[x.id] ? " rieng" : ""}" src="${avatar(x.id)}" alt=""><b>${esc(x.ten)}</b><small>${Math.min(x.lam, TONG)} câu</small></div><div class="buc-khoi"><span>${h}</span></div></div>`
      : `<div class="buc buc${h} trong" style="--d:${h === 1 ? 0.35 : h === 2 ? 0.15 : 0.5}s"><div class="buc-nguoi"><span class="bxh-av hoi">?</span><b>Chỗ trống</b><small>&nbsp;</small></div><div class="buc-khoi"><span>${h}</span></div></div>`;
    el.innerHTML = o(ds[1], 2) + o(ds[0], 1) + o(ds[2], 3);
    if (!bucDaVao) { el.classList.add("vao"); bucDaVao = true; } else el.classList.remove("vao");
  }
  window.__bxhVe = () => { veBxh(); if (Date.now() - bxhLuc > 60000) taiBxh(); };
  window.__bxhThu = (ds) => { bxhDs = ds; bxhLuc = Date.now(); veBxh(); }; // chỉ để kiểm thử giao diện với dữ liệu mẫu
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-bxh-ten],[data-bxh-vao]"); if (!t) return;
    if ("bxhVao" in t.dataset) nut.click();
    else moTen();
  });
  const hopTen = document.createElement("dialog"); hopTen.className = "hop-tk giay"; document.body.append(hopTen);
  function moTen() {
    hopTen.innerHTML = `<form method="dialog"><h2>Biệt danh</h2>
      <p class="tk-nho">Tối đa 24 ký tự, hiện trên bảng xếp hạng và trong chat chung. Mọi người xem web đều thấy tên này, nên đừng dùng thông tin cá nhân.</p>
      <p><input id="bd-ten" maxlength="24" autocomplete="off" style="width:100%;padding:10px 12px;font-size:1rem"></p>
      <div class="hang"><button class="nut" value="huy">Hủy</button><button class="nut dam" value="luu">Lưu</button></div></form>`;
    const o = hopTen.querySelector("#bd-ten"); o.value = tenCuaToi();
    hopTen.showModal(); o.select();
    hopTen.onclose = () => {
      if (hopTen.returnValue !== "luu") return;
      const v = o.value.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
      const S = window.TCTT.lay(); window.TCTT.dat({ ...S, bietDanh: v }); window.__dongBo(); guiBxh(); baoDoi();
    };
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
    daGui = chuKy(tk); window.__dongBo(); veNut(); guiBxh();
  }

  // cầu nối cho chat.js: dùng chung kết nối Firebase, đăng nhập, biệt danh, avatar
  const ngheDoi = [], baoDoi = () => ngheDoi.forEach((f) => f());
  window.GON_TK = { nap, nguoi: () => nguoi, ten: tenCuaToi, avatar, doiTen: moTen, moDangNhap: () => nut.click(), khiDoi: (f) => ngheDoi.push(f) };

  let huyNghe = null;
  async function batDau() {
    const { Au, F, auth, db } = await nap();
    let lanDau = true;
    Au.onAuthStateChanged(auth, (u) => {
      // vào web mà chưa đăng nhập: nhắc một lần mỗi phiên (đóng tab mở lại mới nhắc tiếp); đã đăng nhập thì không nhắc
      if (lanDau && !u && !sessionStorage.getItem("tctt_nhac_dn")) {
        sessionStorage.setItem("tctt_nhac_dn", "1");
        setTimeout(() => { if (!nguoi && !document.querySelector("dialog[open]")) moHop(); }, 1500);
      }
      lanDau = false;
      nguoi = u; xongDau = false; daGui = "";
      if (huyNghe) { huyNghe(); huyNghe = null; }
      bxhDaGui = ""; tenChung = ""; veBxh(); layTenChung();
      if (u) huyNghe = F.onSnapshot(F.doc(db, MON.tienDo, u.uid), nhan, (e) => loi("Lỗi đồng bộ: " + (e.code || e.message)));
      veNut();
    });
  }

  function veNut() {
    nut.classList.toggle("co-tk", !!nguoi);
    nut.title = nguoi ? `Đang đồng bộ: ${nguoi.email}` : "Đăng nhập để đồng bộ tiến độ";
    const a = nut.querySelector(".tk-anh");
    a.style.backgroundImage = nguoi && nguoi.photoURL ? `url("${nguoi.photoURL}")` : "";
    baoDoi();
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
      : `<h2>Đăng nhập để lưu tiến độ</h2>
      <p>Đăng nhập Google để mang tiến độ (câu đã làm, điểm, kỷ lục, huy hiệu, thẻ đã thuộc) sang điện thoại và máy khác, và có tên trên bảng xếp hạng.</p>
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
  if (document.getElementById("bxh")) window.__bxhVe(); // lần vẽ đầu của app.js chạy trước file này
})();

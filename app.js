/* Góc Ôn Thi – môn Tài chính – Tiền tệ. Dữ liệu: data.js (window.DATA), data_extra.js (window.EXTRA). */
(() => {
  "use strict";
  const D = window.DATA;
  const SETS = [{ id: "main", name: "Đề cương PDF" }].concat((window.EXTRA && window.EXTRA.sets) || []);
  const CHU = "ABCDEFGH";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const IC = {
    trang: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    toi: '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    co: '<svg viewBox="0 0 24 24"><path d="M4 22V4h12l-2 4 2 4H4"/></svg>',
    gio: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    luoi: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    dung: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>',
    sai: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    loa: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    cam: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
    anh: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 5 5 3-3 5 5"/></svg>',
    trung: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    ai: '<svg viewBox="0 0 24 24"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>',
    canh: '<svg viewBox="0 0 24 24"><path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/></svg>',
    tim: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    nha: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  };

  /* ---------------- âm thanh (Web Audio, tự tổng hợp, không cần file) ---------------- */
  const AM = (() => {
    let ac = null;
    function ctx() {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
      if (ac.state === "suspended") ac.resume();
      return ac;
    }
    function not(f, t0, dur, o = {}) {
      const a = ctx(); if (!a) return;
      const os = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
      os.type = o.type || "sine"; os.frequency.setValueAtTime(f, t);
      if (o.den) os.frequency.exponentialRampToValueAtTime(o.den, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || 0.15, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      os.connect(g).connect(a.destination); os.start(t); os.stop(t + dur + 0.03);
    }
    function gio(dur, tu, den, vol) { // tiếng "vút" bằng nhiễu trắng qua bộ lọc
      const a = ctx(); if (!a) return;
      const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
      s.buffer = buf; f.type = "bandpass"; f.Q.value = 1.4;
      f.frequency.setValueAtTime(tu, t); f.frequency.exponentialRampToValueAtTime(den, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(a.destination); s.start(t);
    }
    const P = {
      bam: () => not(1100, 0, 0.045, { type: "triangle", vol: 0.06 }),
      chon: () => not(640, 0, 0.07, { type: "triangle", vol: 0.09, den: 820 }),
      chuyen: () => gio(0.16, 900, 2600, 0.05),
      dung: () => { not(784, 0, 0.12, { type: "triangle", vol: 0.13 }); not(1047, 0.07, 0.14, { type: "triangle", vol: 0.13 }); not(1568, 0.14, 0.3, { vol: 0.1 }); },
      sai: () => { not(196, 0, 0.16, { type: "sawtooth", vol: 0.06, den: 150 }); not(155, 0.11, 0.24, { type: "square", vol: 0.045, den: 105 }); },
      lat: () => gio(0.26, 500, 3000, 0.09),
      mo: () => not(380, 0, 0.09, { vol: 0.11, den: 950 }),
      dong: () => not(800, 0, 0.09, { vol: 0.08, den: 300 }),
      thuoc: () => { not(1047, 0, 0.12, { type: "triangle", vol: 0.1 }); not(1568, 0.07, 0.22, { vol: 0.09 }); },
      chua: () => not(420, 0, 0.12, { type: "triangle", vol: 0.08, den: 330 }),
      tich: () => not(1500, 0, 0.03, { type: "square", vol: 0.035 }),
      het: () => { [880, 660, 440].forEach((f, i) => not(f, i * 0.16, 0.2, { type: "square", vol: 0.05 })); },
      ketQua: (diem) => {
        if (diem >= 5) [523, 659, 784, 1047, 1319].forEach((f, i) => not(f, i * 0.09, i === 4 ? 0.5 : 0.16, { type: "triangle", vol: 0.12 }));
        else [523, 466, 415, 349].forEach((f, i) => not(f, i * 0.14, 0.22, { type: "triangle", vol: 0.1 }));
      },
    };
    return (ten, ...x) => { if (localStorage.getItem("tctt_am") === "tat") return; try { P[ten] && P[ten](...x); } catch {} };
  })();
  const itDong = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function phaoGiay(x, y, so = 14, rong = 1) { // pháo giấy nhỏ tại (x, y)
    if (itDong()) return;
    const mau = ["#f59e0b", "#22c55e", "#3b82f6", "#ec4899", "#a855f7", "#14b8a6"];
    for (let i = 0; i < so; i++) {
      const e = document.createElement("i"); e.className = "phao";
      const goc = Math.random() * Math.PI * 2, xa = (40 + Math.random() * 90) * rong;
      e.style.cssText = `left:${x}px;top:${y}px;background:${mau[i % mau.length]};--x:${Math.cos(goc) * xa}px;--y:${Math.sin(goc) * xa - 40 * rong}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 60}ms`;
      document.body.appendChild(e); setTimeout(() => e.remove(), 1300);
    }
  }
  let huong = 0;          // hướng chuyển câu / thẻ: 1 tới, -1 lùi
  let vuaChon = null;     // câu vừa trả lời (để chạy hiệu ứng đúng/sai)
  let manCu = "";         // để biết lúc nào đổi màn (chạy hiệu ứng vào màn)
  let tienCu = 0;         // độ dài thanh tiến độ trước đó
  let soDem = null;       // điểm cần đếm tăng ở màn kết quả

  /* ---------------- trạng thái (tự lưu) ---------------- */
  const LS = "tctt2";
  const moi = () => ({ tab: "tq", ngay: [], chap: 0, set: "main", view: "trang", man: "dau", bai: {}, dong: {}, nam: {},
    chon: { kieu: "luyen", xaoCau: false, xaoDap: false, phut: {} },
    the: { thuoc: [], tron: false, chua: false, i: 0 } });
  let S = null;
  try { S = JSON.parse(localStorage.getItem(LS)); } catch {}
  if (!S) { S = moi(); chuyenDuLieuCu(); }
  S = Object.assign(moi(), S);
  if (!D.chapters[S.chap]) S.chap = 0;
  if (!SETS.some((x) => x.id === S.set)) S.set = "main";
  const luu = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch {} };

  function chuyenDuLieuCu() { // tiến độ của giao diện cũ
    try {
      const a = JSON.parse(localStorage.getItem("tctt_answers") || "{}");
      for (const [k, tl] of Object.entries(a)) {
        if (!tl || !Object.keys(tl).length) continue;
        const [cid, set = "main"] = k.split("|");
        const c = D.chapters.find((x) => x.id === cid); if (!c) continue;
        const qs = quizOf(c, set);
        S.bai[cid + "|" + set] = { kieu: "luyen", ds: qs.map((_, i) => i), tron: {}, tl, co: {}, i: 0, xong: false };
      }
      S.the.thuoc = JSON.parse(localStorage.getItem("tctt_known") || "[]");
    } catch {}
  }

  /* ---------------- tiện ích dữ liệu ---------------- */
  function quizOf(c, set) {
    if (set === "main") return c.quiz;
    const x = SETS.find((s) => s.id === set);
    return (x && x.chapters[c.id]) || [];
  }
  const chap = () => D.chapters[S.chap];
  const QS = () => quizOf(chap(), S.set);
  const K = () => chap().id + "|" + S.set;
  const bai = () => S.bai[K()];
  const tenC = (c) => { const t = c.title.toLocaleLowerCase("vi"); return t.charAt(0).toLocaleUpperCase("vi") + t.slice(1); }; // tên chương dạng câu thường
  const tenBo = (id = S.set) => SETS.find((x) => x.id === id).name;
  const tenDup = (d) => `${d.set === "pdf" ? "Đề cương PDF" : (SETS.find((x) => x.id === d.set) || { name: d.set }).name} – Ch.${d.chap} câu ${d.n}`;
  const chamDuoc = (q) => q.opts.length > 0 && q.ans.length > 0 && !q.memo && !q.open;
  const dungKhong = (q, v) => !!v && q.ans.length > 0 && v.split(",").sort().join() === q.ans.slice().sort().join();
  const phoiTron = (b, qi) => b.tron[qi] || QS()[qi].opts.map((_, i) => i);
  function chuHien(q, b, qi, key) { // chữ cái hiển thị của một đáp án (sau khi xáo)
    if (key === "Đ") return "Đúng"; if (key === "S") return "Sai";
    const oi = q.opts.findIndex((o) => o[0] === key);
    return oi < 0 ? key : CHU[phoiTron(b, qi).indexOf(oi)];
  }
  const tron = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bao = (t) => { $("#bao").textContent = ""; setTimeout(() => ($("#bao").textContent = t), 30); };
  let tam = new Set();     // lựa chọn tạm của câu nhiều đáp án (chế độ luyện tập)
  let anhMo = null;        // câu đang mở ảnh gốc
  let locKq = "het";       // bộ lọc ở màn kết quả
  let theThuTu = null;     // thứ tự thẻ ôn thi

  /* ---------------- khung chung ---------------- */
  function ve() {
    document.querySelectorAll("#the button").forEach((b) => b.toggleAttribute("aria-current", b.dataset.tab === S.tab));
    $("#nut-nen").innerHTML = document.documentElement.dataset.theme === "dark" ? IC.trang : IC.toi;
    const tat = localStorage.getItem("tctt_am") === "tat";
    $("#nut-am").innerHTML = tat ? IC.cam : IC.loa; $("#nut-am").setAttribute("aria-pressed", String(!tat));
    $("#thanh").innerHTML = "";
    const m = $("#man");
    if (S.tab === "tq") m.innerHTML = veTq();
    else if (S.tab === "ly") m.innerHTML = veLy();
    else if (S.tab === "on") m.innerHTML = veThe();
    else {
      const b = bai();
      if (S.man === "lam" && b && !b.xong) { m.innerHTML = veLam(); veThanh(); }
      else if (S.man === "kq" && b && b.xong) m.innerHTML = veKq();
      else { S.man = "dau"; m.innerHTML = veDau(); }
    }
    luu();
    const kMan = [S.tab, S.chap, S.view, S.man, S.set].join();
    if (kMan !== manCu) { manCu = kMan; m.classList.remove("vao"); void m.offsetWidth; m.classList.add("vao"); }
    if (S.tab === "ly" && S.view === "sodo") requestAnimationFrame(() => veDay(true));
    sauKhiVe();
  }
  function keoHoa() { // tách từng chữ cái của tiêu đề "kẹo" để xoay/nảy lệch như vẽ tay
    const LECH = [[-5, 2], [4, -2], [-3, 3], [5, -3], [-4, 1], [3, -2], [-2, 3], [4, 2]];
    document.querySelectorAll(".bia h1,.tt-bia h2,.thanh-con h1").forEach((h) => {
      if (h.dataset.keo) return; h.dataset.keo = "1"; h.setAttribute("aria-label", h.textContent);
      let k = 0;
      h.innerHTML = h.textContent.split(/(\s+)/).map((tu) => /^\s+$/.test(tu) ? tu :
        `<span class="keo-t" aria-hidden="true">${Array.from(tu).map((c) => { const [r, y] = LECH[k++ % LECH.length];
          return `<span class="keo-c" style="--r:${r * .7}deg;--y:${y * .02}em">${esc(c)}</span>`; }).join("")}</span>`).join("");
    });
  }
  function sauKhiVe() {
    keoHoa();
    const t = $("#thanh .tien i");
    if (t) { const moi = +t.dataset.v; t.style.transform = `scaleX(${tienCu})`; requestAnimationFrame(() => requestAnimationFrame(() => (t.style.transform = `scaleX(${moi})`))); tienCu = moi; }
    if (vuaChon !== null) {
      const o = $(".o.dung.no") || $(".o.chon-roi.no");
      if (o && $(".o.dung.no") && !$(".o.sai.lac")) { const r = o.getBoundingClientRect(); phaoGiay(r.left + 40, r.top + r.height / 2); }
      vuaChon = null;
    }
    huong = 0;
    if (soDem !== null) {
      const e = $(".kq .so b"), dich = soDem; soDem = null;
      if (e && !itDong()) {
        const t0 = performance.now();
        const buoc = (t) => { const k = Math.min(1, (t - t0) / 900), v = dich * (1 - Math.pow(1 - k, 3));
          e.textContent = (Math.round(v * 10) / 10).toString().replace(".", ","); if (k < 1) requestAnimationFrame(buoc);
          else if (dich >= 8) { const r = e.getBoundingClientRect(); phaoGiay(r.left + r.width / 2, r.top + r.height / 2, 60, 2.6); } };
        requestAnimationFrame(buoc);
      }
    }
  }
  function hangChuong() {
    return `<nav class="chuong" aria-label="Chọn chương">${D.chapters.map((c, i) =>
      `<button class="nut" data-chuong="${i}" aria-pressed="${i === S.chap}" title="${esc(tenC(c))}">Chương ${esc(c.id)}</button>`).join("")}</nav>`;
  }

  /* ---------------- TỔNG QUAN + TÌM KIẾM ---------------- */
  const homNay = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function chuoiNgay() { // số ngày học liên tục tính đến hôm nay (hoặc hôm qua)
    const s = new Set(S.ngay || []); let n = 0; const d = new Date();
    const k = (x) => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
    if (!s.has(k(d))) d.setDate(d.getDate() - 1);
    while (s.has(k(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function thongKeChuong(c) {
    let lam = 0, dung = 0, tong = 0;
    for (const st of SETS) {
      const qs = quizOf(c, st.id); tong += qs.filter(chamDuoc).length;
      const b = S.bai[c.id + "|" + st.id]; if (!b) continue;
      for (const [qi, v] of Object.entries(b.tl)) { const q = qs[qi]; if (!q || !chamDuoc(q) || !v) continue; lam++; if (dungKhong(q, v)) dung++; }
    }
    return { lam, dung, tong, pt: lam ? Math.round((dung / lam) * 100) : null };
  }
  function veTq() {
    const tk = D.chapters.map((c, i) => ({ c, i, ...thongKeChuong(c) }));
    const lam = tk.reduce((a, x) => a + x.lam, 0), dung = tk.reduce((a, x) => a + x.dung, 0), tong = tk.reduce((a, x) => a + x.tong, 0);
    const namTong = Object.values(S.nam).reduce((a, x) => a + x.length, 0);
    const meoTong = window.MEO ? Object.values(window.MEO.chuong).reduce((a, x) => a + x.diem.length, 0) : 0;
    const coLam = tk.filter((x) => x.lam >= 5);
    const yeu = coLam.length ? coLam.slice().sort((a, b) => a.pt - b.pt)[0] : tk.slice().sort((a, b) => a.lam / (a.tong || 1) - b.lam / (b.tong || 1))[0];
    const chuoi = chuoiNgay();
    const o = (so, nhan, phu) => `<div class="tq-o"><b>${so}</b><span>${nhan}</span>${phu ? `<small>${phu}</small>` : ""}</div>`;
    const cot = tk.map((x) => `<button class="tq-cot" data-on-chuong="${x.i}" style="--m:var(--m${x.i % 8})">
        <span class="tq-ten">Chương ${esc(x.c.id)}<small>${esc(tenC(x.c))}</small></span>
        <span class="tq-thanh"><i style="--p:${x.pt === null ? 0 : x.pt / 100}"></i><i class="lam" style="--p:${x.tong ? x.lam / x.tong : 0}"></i></span>
        <span class="tq-so">${x.pt === null ? "–" : x.pt + "%"}<small>${x.lam}/${x.tong} câu</small></span></button>`).join("");
    return `<div class="tq">
      <section class="bia tq-bia"><div><span class="ten-bo">Góc Ôn Thi · Môn đang học</span><h1>Tài chính – Tiền tệ</h1>
        <p>${chuoi ? `🔥 Bạn đã học <b>${chuoi} ngày liên tục</b>. Giữ chuỗi nhé!` : "Hôm nay chưa học. Làm vài câu để bắt đầu chuỗi ngày học."}</p></div>
        <div class="tq-goi"><span>Nên ôn tiếp</span><b>Chương ${esc(yeu.c.id)}</b><small>${yeu.pt === null ? "chưa làm câu nào" : "đúng " + yeu.pt + "%"}</small>
        <button class="nut dam" data-on-ngay="${yeu.i}">Ôn ngay</button></div></section>
      <div class="tim-o giay"><label for="tim" class="an">Tìm kiếm</label>${IC.tim}
        <input id="tim" type="search" placeholder="Tìm trong câu hỏi, thẻ, trọng tâm, sơ đồ… (vd: tái chiết khấu)" autocomplete="off" value="${esc(tuTim)}"></div>
      <div id="kq-tim">${tuTim.trim().length >= 2 ? veTim(tuTim) : ""}</div>
      <div class="tq-luoi">
        ${o(lam, "câu đã làm", `${tong} câu chấm điểm`)}${o(lam ? Math.round((dung / lam) * 100) + "%" : "–", "tỉ lệ đúng", `${dung} câu đúng`)}
        ${o(chuoi, "ngày liên tục", `${(S.ngay || []).length} ngày đã học`)}${o(`${S.the.thuoc.length}/${D.cards.length}`, "thẻ đã thuộc", "tab Ôn thi")}
        ${o(`${namTong}/${meoTong}`, "ý trọng tâm đã nắm", "Lý thuyết › Trọng tâm")}</div>
      <section class="giay tq-khoi"><h2>Kết quả theo chương</h2><p class="nho">Thanh đậm: tỉ lệ đúng. Thanh nhạt: phần đã làm. Tính cả hai bộ đề. Bấm một chương để luyện.</p>
        <div class="tq-ds">${cot}</div></section>
      <section class="giay tq-khoi"><h2>Các môn</h2><div class="tq-mon">
        <button class="tq-mon-o dang" data-tab="ly"><b>Tài chính – Tiền tệ</b><span>${D.chapters.length} chương · ${tong} câu · ${D.cards.length} thẻ</span></button>
        <div class="tq-mon-o them"><b>+ Môn mới</b><span>Gửi file đề cương / trắc nghiệm của môn khác để thêm vào đây.</span></div></div></section></div>`;
  }
  let tuTim = "";
  const boDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  function veTim(tu) {
    const k = boDau(tu.trim()); if (k.length < 2) return "";
    const hl = (t) => { // tô từ khóa (so khớp không dấu)
      const b = boDau(t), i = b.indexOf(k); if (i < 0) return esc(t.length > 220 ? t.slice(0, 220) + "…" : t);
      const a = Math.max(0, i - 80), z = Math.min(t.length, i + k.length + 140);
      return (a ? "…" : "") + esc(t.slice(a, i)) + "<mark>" + esc(t.slice(i, i + k.length)) + "</mark>" + esc(t.slice(i + k.length, z)) + (z < t.length ? "…" : "");
    };
    const kq = [];
    for (const [ci, c] of D.chapters.entries()) for (const st of SETS) quizOf(c, st.id).forEach((q, qi) => {
      const toan = q.q + " " + q.opts.map((o) => o[1]).join(" ");
      if (boDau(toan).includes(k)) {
        const da = q.ans.map((a) => { const o = q.opts.find((x) => x[0] === a); return o ? a + ". " + o[1] : a === "Đ" ? "Đúng" : a === "S" ? "Sai" : a; }).join("; ") || (q.open ? q.note : "");
        kq.push({ loai: "Câu hỏi", nguon: `${st.name} · Ch.${c.id} câu ${q.n}`, t: hl(boDau(q.q).includes(k) ? q.q : toan), phu: da ? "Đáp án: " + esc(da) : "", ci, set: st.id });
      }
    });
    D.cards.forEach((c) => { const t = c.front + (c.back ? " — " + c.back : ""); if (boDau(t).includes(k)) kq.push({ loai: "Thẻ ôn thi", nguon: "Ôn thi", t: hl(t), tab: "on" }); });
    if (window.MEO) for (const [ci, c] of D.chapters.entries()) { const M = window.MEO.chuong[c.id]; if (!M) continue;
      for (const [a, b] of [...M.diem, ...M.meo]) { const t = a + ": " + b.replace(/\*\*/g, ""); if (boDau(t).includes(k)) kq.push({ loai: "Trọng tâm", nguon: "Ch." + c.id, t: hl(t), ci, view: "meo" }); } }
    for (const [ci, c] of D.chapters.entries()) for (const m of soDo(c)) for (const it of [m.title, ...m.items]) if (boDau(it).includes(k)) kq.push({ loai: "Sơ đồ", nguon: `Ch.${c.id} · ${m.title}`, t: hl(it), ci, view: "sodo" });
    if (!kq.length) return `<p class="giay trong">Không tìm thấy "${esc(tu)}".</p>`;
    const dem = {}; kq.forEach((x) => (dem[x.loai] = (dem[x.loai] || 0) + 1));
    return `<section class="giay tim-kq"><p class="nho">${kq.length} kết quả · ${Object.entries(dem).map(([a, b]) => a + " " + b).join(" · ")}${kq.length > 80 ? " · hiện 80 đầu tiên" : ""}</p><ol>
      ${kq.slice(0, 80).map((x) => `<li><span class="tim-loai">${x.loai}</span><span class="tim-nguon">${esc(x.nguon)}</span><p>${x.t}</p>${x.phu ? `<p class="tim-da">${x.phu}</p>` : ""}
        ${x.tab === "on" ? `<button class="nut nho-nut" data-tab="on">Mở Ôn thi</button>` : x.view ? `<button class="nut nho-nut" data-di-ly="${x.ci}" data-di-view="${x.view}">Mở chương</button>` : `<button class="nut nho-nut" data-on-chuong="${x.ci}" data-on-bo="${x.set}">Luyện chương này</button>`}</li>`).join("")}</ol></section>`;
  }

  /* ---------------- LÝ THUYẾT ---------------- */
  function veLy() {
    const c = chap();
    const dau = `${hangChuong()}<div class="thanh-con"><h1>Chương ${esc(c.id)}: ${esc(tenC(c))}</h1>
      <div class="loc" style="margin:0"><button class="nut" data-view="trang" aria-pressed="${S.view === "trang"}">Trang gốc</button>
      <button class="nut" data-view="sodo" aria-pressed="${S.view === "sodo"}">Sơ đồ tư duy</button>
      <button class="nut" data-view="meo" aria-pressed="${S.view === "meo"}">Trọng tâm &amp; mẹo</button></div></div>`;
    if (S.view === "meo") return dau + veMeo(c);
    if (S.view === "trang") {
      return dau + c.theory.map((p) => `<figure class="trang giay" style="margin:0 0 22px"><span class="nguon">Trang ${p.page}</span>
        <img loading="lazy" src="${p.src}" alt="Lý thuyết chương ${esc(c.id)}, trang ${p.page}" data-zoom></figure>`).join("");
    }
    const MAP = soDo(c);
    if (!MAP.length) return dau + `<section class="giay so-do"><p class="trong">Chương này trong file PDF không có ô tóm tắt bên lề nên chưa có sơ đồ. Xem "Trang gốc".</p></section>`;
    const nhom = (m, k) => {
      const la = lamSach(m.items);
      return `<div class="td-nhom" style="--m:var(--m${k % 8});--i:${k}">
        <button class="td-nhanh" data-td="${k}" aria-expanded="${!S.dong[c.id + k]}">${esc(m.title.replace(/^[\s\-–•o0]+\s/, ""))}<small>tr. ${m.page}${la.length ? " · " + la.length + " ý" : ""}</small></button>
        ${la.length ? `<ul class="td-la" ${S.dong[c.id + k] ? "hidden" : ""}>${la.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div>`;
    };
    const ds = MAP.map((m, k) => [m, k]);
    const giua = Math.ceil(ds.length / 2);
    const phai = ds.slice(0, giua), trai = ds.slice(giua);
    return dau + `<section class="giay so-do">
      <div class="hang td-nut"><button class="nut" data-viec="td-mo">Mở hết</button><button class="nut" data-viec="td-dong">Thu gọn hết</button>
        <span class="nho" style="margin:0 0 0 auto">Bấm vào một nhánh để mở / thu gọn</span></div>
      <div class="td" id="td"><svg class="td-day" aria-hidden="true"></svg>
        <div class="td-ben trai">${trai.map(([m, k]) => nhom(m, k)).join("")}</div>
        <div class="td-giua"><div class="td-goc"><span>Chương ${esc(c.id)}</span>${esc(tenC(c))}</div></div>
        <div class="td-ben phai">${phai.map(([m, k]) => nhom(m, k)).join("")}</div>
      </div>
      <p class="nho">Sơ đồ soạn theo các đề mục phần lý thuyết của file PDF; số trang ghi trên mỗi nhánh – đối chiếu "Trang gốc" khi cần.</p></section>`;
  }
  function soDo(c) { return (window.SODO && window.SODO[c.id]) || c.map; }
  const dam = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  function veMeo(c) {
    const M = (window.MEO && window.MEO.chuong[c.id]) || null;
    if (!M) return `<p class="giay trong">Chưa có nội dung trọng tâm cho chương này.</p>`;
    const nam = new Set(S.nam[c.id] || []), n = M.diem.length;
    const diem = M.diem.map(([t, g], i) => `<li class="${nam.has(i) ? "nam" : ""}"><button class="tt-y" data-nam="${i}" aria-pressed="${nam.has(i)}">
        <span class="tt-so">${i + 1}</span><span><b class="tt-t">${esc(t)}</b><span class="tt-g">${dam(g)}</span></span><i class="tt-ok" aria-hidden="true">✓</i></button></li>`).join("");
    const meo = M.meo.map(([t, g], i) => `<div class="meo-o" style="--m:var(--m${i % 8})"><p class="meo-t">${esc(t)}</p><p>${dam(g)}</p></div>`).join("");
    const bay = M.bay.map((t) => `<li>${dam(t)}</li>`).join("");
    const so = (M.so || []).map((b) => `<div class="bang-so"><h3>${esc(b.ten)}</h3><div class="cuon"><table>
        <thead><tr>${b.cot.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead>
        <tbody>${b.dong.map((r) => `<tr>${r.map((x, k) => k ? `<td>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`).join("")}</tr>`).join("")}</tbody></table></div></div>`).join("");
    const chung = (window.MEO.chung || []).map(([t, g]) => `<li><b>${esc(t)}.</b> ${dam(g)}</li>`).join("");
    return `<div class="tt">
      <section class="bia tt-bia"><div><span class="ten-bo">Chương ${esc(c.id)} · Trọng tâm</span><h2>${esc(tenC(c))}</h2><p>${esc(M.tom)}</p></div>
        <div class="tt-tien"><b>${nam.size}/${n}</b><span>ý đã nắm</span><i style="--p:${n ? nam.size / n : 0}"></i></div></section>
      <section class="giay tt-khoi"><h2>⭐ Điểm quan trọng nhất cần nhớ</h2><p class="nho" style="margin:0 0 12px">Bấm vào một ý khi bạn đã tự nhắc lại được nó mà không cần nhìn.</p><ol class="tt-ds">${diem}</ol></section>
      <section class="giay tt-khoi"><h2>🧠 Mẹo ghi nhớ</h2><div class="meo-luoi">${meo}</div></section>
      ${so ? `<section class="giay tt-khoi"><h2>⚖️ Bảng so sánh dễ nhầm</h2>${so}</section>` : ""}
      <section class="giay tt-khoi tt-bay"><h2>⚠️ Bẫy hay gặp khi làm trắc nghiệm</h2><ul>${bay}</ul></section>
      <div class="hang tt-di"><button class="nut dam" data-viec="sang-tn">Luyện trắc nghiệm chương ${esc(c.id)}</button><button class="nut" data-view="sodo">Xem sơ đồ tư duy</button></div>
      <details class="giay tt-khoi tt-chung"><summary>📚 Cách học hiệu quả (áp dụng cho mọi chương)</summary><ol>${chung}</ol></details>
    </div>`;
  }
  function lamSach(items) { // bỏ ký hiệu đầu dòng do OCR đọc ra ("0 ", "o "), tách các ý bị dính
    return items.flatMap((t) => t.split(/\s+[o0•]\s+(?=\S)/))
      .map((t) => t.replace(/^[\s\-–•·o0]+\s/, "").replace(/^[\-–•·]\s*/, "").trim()).filter(Boolean);
  }
  function veDay(hieu) { // vẽ đường cong nối nút gốc - nhánh - ý
    const td = $("#td"); if (!td) return;
    const svg = $(".td-day", td);
    if (getComputedStyle(svg).display === "none") return;
    const R = td.getBoundingClientRect();
    svg.setAttribute("width", R.width); svg.setAttribute("height", R.height);
    const goc = $(".td-goc", td).getBoundingClientRect();
    const p = (a, b, c, w, mau) => {
      const dx = (c.x - a.x) * 0.5;
      return `<path pathLength="1" style="--d:${hieu ? (w > 3 ? dem++ * 45 : 250 + dem * 45) : 0}ms" class="${hieu && !itDong() ? "ve-dan" : ""}" d="M${a.x},${a.y} C${a.x + dx},${a.y} ${c.x - dx},${c.y} ${c.x},${c.y}" stroke="${mau}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    };
    let h = "", dem = 0;
    td.querySelectorAll(".td-nhom").forEach((g) => {
      const benPhai = !!g.closest(".phai"), mau = getComputedStyle(g).getPropertyValue("--m").trim() || "#0f4c81";
      const n = $(".td-nhanh", g).getBoundingClientRect();
      const tu = { x: (benPhai ? goc.right : goc.left) - R.left, y: goc.top + goc.height / 2 - R.top };
      const den = { x: (benPhai ? n.left : n.right) - R.left, y: n.top + n.height / 2 - R.top };
      h += p(tu, null, den, 3.5, mau);
      const ul = $(".td-la", g);
      if (ul && !ul.hidden) ul.querySelectorAll("li").forEach((li) => {
        const l = li.getBoundingClientRect();
        const a = { x: (benPhai ? n.right : n.left) - R.left, y: den.y };
        const b = { x: (benPhai ? l.left : l.right) - R.left, y: l.top + l.height / 2 - R.top };
        h += p(a, null, b, 1.8, mau);
      });
    });
    svg.innerHTML = h;
  }
  new ResizeObserver(() => veDay()).observe(document.body);
  document.fonts && document.fonts.ready.then(veDay);

  /* ---------------- TRẮC NGHIỆM: màn bắt đầu ---------------- */
  function veDau() {
    const c = chap(), qs = QS(), cham = qs.filter(chamDuoc).length, b = bai();
    const phut = S.chon.phut[K()] || Math.max(10, Math.round(cham * 0.75));
    const bo = `<div class="loc" aria-label="Bộ đề">${SETS.map((x) => {
      const n = quizOf(c, x.id).length;
      return `<button class="nut" data-bo="${x.id}" aria-pressed="${x.id === S.set}" ${n ? "" : "disabled"}>${esc(x.name)} (${n})</button>`;
    }).join("")}</div>`;
    const dang = b && !b.xong ? `<button type="button" class="nut" data-viec="tiep-tuc">Tiếp tục bài đang làm (${daLam(b)}/${b.ds.length})</button>` : "";
    const cu = b && b.xong ? `<button type="button" class="nut" data-viec="xem-kq">Xem kết quả lần trước</button>` : "";
    return `${hangChuong()}${bo}
      <div class="mo-dau">
        <div class="bia" data-set="${esc(S.set)}"><span class="ten-bo">Chương ${esc(c.id)} · ${esc(tenBo())}</span>
          <h1>${esc(tenC(c))}</h1><span class="so">${qs.length} câu · ${cham} câu chấm điểm</span></div>
        <form class="giay chon" id="chon"><h2>Bạn muốn làm thế nào?</h2>
          <div class="che-do">
            <label><input type="radio" name="kieu" value="luyen" ${S.chon.kieu !== "thi" ? "checked" : ""}><span><b>Luyện tập</b><small>Chọn xong hiện ngay đáp án và lời giải. Gồm cả câu tự luận ngắn, mệnh đề ghi nhớ.</small></span></label>
            <label><input type="radio" name="kieu" value="thi" ${S.chon.kieu === "thi" ? "checked" : ""}><span><b>Thi thử</b><small>Chỉ các câu chấm điểm, đồng hồ đếm ngược, nộp bài xong mới xem đáp án.</small></span></label>
          </div>
          <div class="tuy">
            <label><input type="checkbox" name="xaoCau" ${S.chon.xaoCau ? "checked" : ""}> Xáo trộn thứ tự câu hỏi</label>
            <label><input type="checkbox" name="xaoDap" ${S.chon.xaoDap ? "checked" : ""}> Xáo trộn thứ tự đáp án</label>
            <label id="o-phut" ${S.chon.kieu === "thi" ? "" : "hidden"}>Thời gian <input type="number" name="phut" min="1" max="300" value="${phut}"> phút</label>
          </div>
          <div class="hang"><button class="nut dam" type="submit">${b ? "Bắt đầu lượt mới" : "Bắt đầu"}</button>${dang}${cu}</div>
          <p class="nho">Bài làm tự lưu trên máy này. Rời khỏi bài thì đồng hồ tạm dừng.</p>
        </form>
      </div>`;
  }
  function batDau(ds) {
    const qs = QS(), kieu = ds ? "luyen" : S.chon.kieu;
    if (!ds) { ds = qs.map((_, i) => i); if (kieu === "thi") ds = ds.filter((i) => chamDuoc(qs[i])); if (S.chon.xaoCau) ds = tron(ds); }
    const t = {};
    if (S.chon.xaoDap) ds.forEach((i) => { const q = qs[i]; if (q.opts.length > 1 && !q.tf) t[i] = tron(q.opts.map((_, k) => k)); });
    const phut = S.chon.phut[K()] || Math.max(10, Math.round(ds.length * 0.75));
    S.bai[K()] = { kieu, ds, tron: t, tl: {}, co: {}, i: 0, xong: false, conLai: kieu === "thi" ? phut * 60 : null };
    S.man = "lam"; tam = new Set(); anhMo = null; tienCu = 0; AM("mo"); ve(); scrollTo(0, 0);
  }

  /* ---------------- TRẮC NGHIỆM: làm bài ---------------- */
  function daLam(b) { return b.ds.filter((qi) => b.tl[qi]).length; }
  function demDiem(b) {
    const qs = QS(); let dung = 0, sai = 0, cham = 0;
    b.ds.forEach((qi) => { const q = qs[qi]; if (!q || !chamDuoc(q)) return; cham++; const v = b.tl[qi]; if (!v) return; dungKhong(q, v) ? dung++ : sai++; });
    return { dung, sai, cham, chua: cham - dung - sai };
  }
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  function veThanh() {
    const b = bai(), d = demDiem(b), n = b.ds.length, lam = daLam(b);
    const diem = b.kieu === "luyen"
      ? `<div class="diem"><span>Đã làm ${lam}/${n}</span><span>Đúng ${d.dung}</span><span>Sai ${d.sai}</span></div>`
      : `<div class="diem"><span>Đã làm ${lam}/${n}</span></div>`;
    const gio = b.kieu === "thi" ? `<span class="gio${b.conLai <= 60 ? " gap" : ""}" id="gio">${IC.gio}${mmss(Math.max(0, b.conLai))}</span>` : "";
    $("#thanh").innerHTML = `<div style="position:relative"><strong>Câu ${b.i + 1}/${n}</strong>${diem}${gio}
      <button class="nut" data-viec="nop">${b.kieu === "thi" ? "Nộp bài" : "Kết thúc"}</button></div>
      <div class="tien"><i data-v="${n ? lam / n : 0}" style="transform:scaleX(${tienCu})"></i></div>`;
  }
  function veLam() {
    const b = bai(), n = b.ds.length;
    if (!n) return `<p class="giay trong">Không có câu nào. <button class="nut" data-viec="chon-lai">Quay lại</button></p>`;
    b.i = Math.min(b.i, n - 1);
    return `${hangChuong()}<div class="lam"><div>${theCau(b, b.ds[b.i], "lam")}
      <div class="dieu"><button class="nut" data-viec="truoc" ${b.i ? "" : "disabled"}>Câu trước</button>
      <button class="nut mo-bang" data-viec="mo-bang">${IC.luoi}${b.i + 1}/${n}</button>
      <button class="nut dam tiep" data-viec="tiep" ${b.i < n - 1 ? "" : "disabled"}>Câu tiếp</button></div></div>
      <aside class="giay ben"><div class="bang">${veBang(b)}</div></aside></div>`;
  }
  function veBang(b) {
    const qs = QS(), lam = daLam(b), hien = b.kieu === "luyen" || b.xong;
    const o = b.ds.map((qi, k) => {
      const q = qs[qi], v = b.tl[qi];
      let c = "";
      if (v) c = !hien || !chamDuoc(q) ? "lam-roi" : dungKhong(q, v) ? "dung" : "sai";
      return `<button class="s ${c}${b.co[qi] ? " co" : ""}" data-toi="${k}" ${k === b.i && !b.xong ? 'aria-current="true"' : ""} aria-label="Câu ${esc(q.n)}">${esc(q.n)}</button>`;
    }).join("");
    const cg = hien
      ? `<span><i class="s dung"></i>Đúng</span><span><i class="s sai"></i>Sai</span><span><i class="s lam-roi"></i>Đã xem</span><span><i class="s"></i>Chưa làm</span><span><i class="s co"></i>Xem lại sau</span>`
      : `<span><i class="s lam-roi"></i>Đã làm</span><span><i class="s"></i>Chưa làm</span><span><i class="s co"></i>Xem lại sau</span>`;
    return `<h2>Bảng câu hỏi</h2><p>Đã làm ${lam}/${b.ds.length} câu</p><div class="luoi">${o}</div><div class="chu-giai">${cg}</div>
      ${b.xong ? "" : `<button class="nut doi-xem" data-viec="nop">${b.kieu === "thi" ? "Nộp bài" : "Kết thúc & xem kết quả"}</button>`}`;
  }
  function theCau(b, qi, ngucanh) {
    const q = QS()[qi], v = b.tl[qi];
    const hien = b.xong || (b.kieu === "luyen" && !!v);
    const loai = q.multi ? "Chọn nhiều đáp án" : q.tf ? "Đúng / Sai" : q.open ? "Tự luận ngắn" : q.memo ? "Mệnh đề ghi nhớ" : "";
    const nguon = q.img ? `Đề cương PDF, trang ${q.page}` : q.src || tenBo();
    let cls = "";
    if (hien && chamDuoc(q) && v) cls = dungKhong(q, v) ? " c-dung" : " c-sai";
    const fx = ngucanh === "lam" && vuaChon === qi;
    if (fx && cls) cls += cls === " c-dung" ? " vui" : " buon";
    let h = `<article class="giay cau${cls}${ngucanh === "lam" && huong ? (huong > 0 ? " vao-phai" : " vao-trai") : ""}" id="cau-${qi}" tabindex="-1">
      <div class="cau-dau"><span class="tc">Câu ${esc(q.n)}</span><span class="nguon">${esc(nguon)}</span>${loai ? `<span class="loai">${loai}</span>` : ""}
        ${ngucanh === "lam" ? `<button class="nut dau-nut" data-co="${qi}" aria-pressed="${!!b.co[qi]}" aria-label="Xem lại sau">${IC.co}Xem lại sau</button>` : ""}
        ${q.img ? `<button class="nut${ngucanh === "lam" ? "" : " dau-nut"}" data-anh="${qi}" aria-pressed="${anhMo === qi}" aria-label="Ảnh gốc">${IC.anh}Ảnh gốc</button>` : ""}</div>
      ${q.dup ? `<p class="trung-voi">${IC.trung}Trùng với: ${q.dup.map((d) => esc(tenDup(d)) + (hien && d.lech ? ' <b class="lech">(đáp án khác)</b>' : "")).join("; ")}</p>` : ""}
      <div class="de"><p class="hoi">${esc(q.q)}</p>`;
    if (q.memo || q.open) {
      if (!v && !b.xong) h += `<div class="kiem"><button class="nut dam" data-viec="doc" data-q="${qi}">${q.open ? "Xem đáp án" : "Đã đọc, ghi nhớ"}</button></div>`;
      if ((v || b.xong) && q.open) h += `<div class="giai${fx ? " truot" : ""} g-tt"><p class="tg">Đáp án / giải thích</p><p>${esc(q.note)}</p></div>`;
      if ((v || b.xong) && q.memo) h += `<div class="giai${fx ? " truot" : ""} g-tt"><p class="tg">Mệnh đề ghi nhớ</p><p>File gốc ghi câu này dưới dạng mệnh đề, không có phương án.</p></div>`;
    } else {
      const chon = new Set(v ? v.split(",") : q.multi && b.kieu === "luyen" ? [...tam] : []);
      h += `<div class="dap">` + phoiTron(b, qi).map((oi, pos) => {
        const [key, text] = q.opts[oi];
        const nhan = q.tf ? key : CHU[pos];
        let c = "", em = "";
        if (hien) {
          if (q.ans.includes(key)) { c = "dung"; em = chon.has(key) ? `${IC.dung}Bạn chọn đúng` : `${IC.dung}Đáp án đúng`; }
          else if (chon.has(key)) { c = "sai"; em = `${IC.sai}Bạn chọn`; }
          else c = "mo";
        } else if (chon.has(key)) { c = "chon-roi"; em = "Bạn chọn"; }
        if (fx && (c === "dung" || c === "chon-roi")) c += " no"; else if (fx && c === "sai") c += " lac";
        return `<button class="o ${c}" data-o="${pos}" data-q="${qi}" ${hien ? "disabled" : ""}><b>${nhan}</b><span>${esc(text)}</span>${em ? `<em>${em}</em>` : ""}</button>`;
      }).join("") + `</div>`;
      if (!hien && q.multi && b.kieu === "luyen") h += `<div class="kiem"><button class="nut dam" data-viec="kiem" data-q="${qi}" ${tam.size ? "" : "disabled"}>Kiểm tra</button></div>`;
      if (hien) {
        const dap = q.ans.map((k) => chuHien(q, b, qi, k)).join(", ");
        const ban = v ? v.split(",").map((k) => chuHien(q, b, qi, k)).join(", ") : "";
        const ghi = q.note ? `<p>${esc(q.note.replace(/^([A-H]):/gm, (m0, k) => chuHien(q, b, qi, k) + ":"))}</p>` : "";
        if (!q.ans.length) h += `<div class="giai${fx ? " truot" : ""} g-tt"><p class="tg">File gốc không đánh dấu đáp án câu này</p>${ghi}${q.img ? "<p>Bấm \"Ảnh gốc\" để đối chiếu.</p>" : ""}</div>`;
        else if (!v) h += `<div class="giai${fx ? " truot" : ""} g-sai"><p class="tg">Chưa làm. Đáp án ${esc(dap)}</p>${ghi}</div>`;
        else if (dungKhong(q, v)) h += `<div class="giai${fx ? " truot" : ""}"><p class="tg">Chính xác! Đáp án ${esc(dap)}</p>${ghi}</div>`;
        else h += `<div class="giai${fx ? " truot" : ""} g-sai"><p class="tg">Chưa đúng, bạn chọn ${esc(ban)}. Đáp án ${esc(dap)}</p>${ghi}</div>`;
      }
    }
    if (hien || ((q.memo || q.open) && (v || b.xong))) {
      if (q.aiAns) h += `<p class="ghi-chu-dap ai">${IC.ai}Đáp án do trợ lý chọn vì file gốc không đánh dấu. Nên đối chiếu giáo trình.</p>`;
      if (q.canh) h += `<p class="ghi-chu-dap canh">${IC.canh}${esc(q.canh)}</p>`;
      if (q.dup && q.dup.some((d) => d.lech)) h += `<p class="ghi-chu-dap canh">${IC.canh}Câu trùng ở bộ khác có đáp án khác: ${q.dup.filter((d) => d.lech).map((d) => esc(tenDup(d))).join("; ")}. Nên kiểm tra lại.</p>`;
    }
    if (q.img && anhMo === qi) h += `<div class="anh-goc"><img src="${q.img}" alt="Ảnh gốc câu ${esc(q.n)}" data-zoom></div>`;
    return h + `</div></article>`;
  }
  function chonDap(qi, pos) {
    const b = bai(), q = QS()[qi];
    if (!b || b.xong || (b.kieu === "luyen" && b.tl[qi])) return;
    const key = q.opts[phoiTron(b, qi)[pos]][0];
    if (q.multi) {
      if (b.kieu === "luyen") { tam.has(key) ? tam.delete(key) : tam.add(key); AM("chon"); }
      else {
        const s = new Set(b.tl[qi] ? b.tl[qi].split(",") : []); s.has(key) ? s.delete(key) : s.add(key);
        if (s.size) b.tl[qi] = [...s].sort().join(","); else delete b.tl[qi];
        AM("chon");
      }
    } else {
      b.tl[qi] = key;
      if (b.kieu === "luyen") AM(dungKhong(q, key) ? "dung" : "sai"); else AM("chon");
      if (b.kieu === "luyen") bao(dungKhong(q, key) ? "Chính xác" : "Chưa đúng, đáp án " + q.ans.map((k) => chuHien(q, b, qi, k)).join(", "));
    }
    vuaChon = qi; veLai();
  }
  function kiemNhieu(qi) { // chấm câu nhiều đáp án (chế độ luyện tập)
    const b = bai(), q = QS()[qi]; if (!tam.size) return;
    b.tl[qi] = [...tam].sort().join(","); tam = new Set();
    AM(dungKhong(q, b.tl[qi]) ? "dung" : "sai"); vuaChon = +qi; veLai();
  }
  function veLai() { const y = scrollY; ve(); scrollTo(0, y); }
  function toiCau(k) {
    const b = bai(); if (!b) return;
    const n = Math.max(0, Math.min(b.ds.length - 1, k));
    if (n === b.i) return;
    huong = n > b.i ? 1 : -1; AM("chuyen");
    b.i = n; tam = new Set(); anhMo = null; ve();
    const c = $(".lam .cau"); if (c && c.getBoundingClientRect().top < 80) scrollTo(0, 0);
    c && c.focus({ preventScroll: true });
  }
  async function nop() {
    const b = bai(), chua = b.ds.length - daLam(b);
    if (chua > 0 && !(await hoi(b.kieu === "thi" ? "Nộp bài?" : "Kết thúc lượt luyện tập?", `Còn ${chua} câu chưa làm.`, b.kieu === "thi" ? "Nộp bài" : "Kết thúc"))) return;
    b.xong = true; S.man = "kq"; locKq = "het"; ketThuc(b);
    const d = demDiem(b); bao(`Đúng ${d.dung}/${d.cham}`);
  }

  function ketThuc(b) {
    const d = demDiem(b), diem = d.cham ? Math.round((d.dung / d.cham) * 100) / 10 : 0;
    soDem = diem; ve(); scrollTo(0, 0); AM("ketQua", diem);
  }
  /* ---------------- TRẮC NGHIỆM: kết quả ---------------- */
  function veKq() {
    const b = bai(), d = demDiem(b), qs = QS(), c = chap();
    const diem = d.cham ? Math.round((d.dung / d.cham) * 100) / 10 : 0;
    const sai = b.ds.filter((qi) => chamDuoc(qs[qi]) && b.tl[qi] && !dungKhong(qs[qi], b.tl[qi]));
    const loc = { het: b.ds, sai, chua: b.ds.filter((qi) => !b.tl[qi]), co: b.ds.filter((qi) => b.co[qi]) };
    const ds = loc[locKq] || b.ds;
    const nut = (k, t) => `<button class="nut" data-loc="${k}" aria-pressed="${locKq === k}">${t} (${loc[k].length})</button>`;
    return `${hangChuong()}<section class="bia kq" data-set="${esc(S.set)}"><div class="so"><b>${soDem !== null && !itDong() ? "0" : String(diem).replace(".", ",")}</b><small>/10</small></div>
      <div><h1>Chương ${esc(c.id)} · ${esc(tenBo())}</h1><p>${b.kieu === "thi" ? "Thi thử" : "Luyện tập"} – ${esc(tenC(c))}</p>
      <dl><div><dt>Đúng</dt><dd>${d.dung}</dd></div><div><dt>Sai</dt><dd>${d.sai}</dd></div><div><dt>Chưa làm</dt><dd>${d.chua}</dd></div><div><dt>Câu chấm điểm</dt><dd>${d.cham}</dd></div></dl></div></section>
      <div class="sau"><button class="nut dam" data-viec="lam-lai">Làm lại</button>
        <button class="nut" data-viec="luyen-sai" ${sai.length ? "" : "disabled"}>Luyện lại ${sai.length} câu sai</button>
        <button class="nut" data-viec="chon-lai">Chọn chế độ khác</button>
        <button class="nut" data-viec="ve-meo">Ôn trọng tâm chương ${esc(c.id)}</button></div>
      <section class="xem"><h2>Xem lại bài</h2><div class="loc">${nut("het", "Tất cả")}${nut("sai", "Câu sai")}${nut("chua", "Chưa làm")}${nut("co", "Đánh dấu")}</div>
      ${ds.length ? ds.map((qi) => theCau(b, qi, "xem")).join("") : `<p class="giay trong">Không có câu nào.</p>`}</section>`;
  }

  /* ---------------- ÔN THI (thẻ ghi nhớ) ---------------- */
  function thuTuThe() {
    const thuoc = new Set(S.the.thuoc);
    let a = D.cards.map((_, i) => i);
    if (S.the.chua) a = a.filter((i) => !thuoc.has(D.cards[i].n));
    if (S.the.tron) a = tron(a);
    return a;
  }
  function veThe() {
    if (!theThuTu) theThuTu = thuTuThe();
    const thuoc = new Set(S.the.thuoc), n = theThuTu.length;
    S.the.i = Math.max(0, Math.min(S.the.i, n - 1));
    let the = `<p class="giay trong">Không còn thẻ nào – bạn đã thuộc hết!</p>`;
    if (n) {
      const c = D.cards[theThuTu[S.the.i]];
      const so = `<span class="tc nguon">#${c.n} · ${S.the.i + 1}/${n}</span>`;
      the = `<button class="lat${thuoc.has(c.n) ? " thuoc" : ""}${huong ? (huong > 0 ? " vao-phai" : " vao-trai") : ""}" data-viec="lat" aria-label="Lật thẻ"><span class="lat-trong">
        <span class="giay mat mat-truoc">${so}${esc(c.front)}${c.back ? " …?" : ""}<small>Bấm để lật thẻ (phím Space)</small></span>
        <span class="giay mat mat-sau">${so}${esc(c.back || c.front)}${c.back ? `<small>${esc(c.front)}</small>` : "<small>Mệnh đề cần ghi nhớ</small>"}</span></span></button>
        <div class="dieu-the"><button class="nut" data-viec="the-truoc" ${S.the.i ? "" : "disabled"}>Trước</button>
          <button class="nut" data-viec="chua">Chưa thuộc</button><button class="nut dam" data-viec="thuoc">Đã thuộc</button>
          <button class="nut" data-viec="the-sau" ${S.the.i < n - 1 ? "" : "disabled"}>Sau</button></div>`;
    }
    return `<div class="the-nho"><div class="thanh-con"><h1>Ôn thi – thẻ ghi nhớ</h1><span class="nguon">Đã thuộc ${thuoc.size}/${D.cards.length}</span></div>
      <div class="loc"><button class="nut" data-viec="tron-the" aria-pressed="${S.the.tron}">Xáo trộn thẻ</button>
        <button class="nut" data-viec="loc-the" aria-pressed="${S.the.chua}">Chỉ thẻ chưa thuộc</button></div>
      ${the}
      <details class="giay ds-the"><summary>Xem toàn bộ danh sách (${D.cards.length})</summary><ol>${D.cards.map((c) =>
        `<li value="${c.n}" class="${thuoc.has(c.n) ? "thuoc" : ""}">${esc(c.front)}${c.back ? " → <b>" + esc(c.back) + "</b>" : ""}</li>`).join("")}</ol></details></div>`;
  }
  function danhDauThe(co) {
    if (!theThuTu.length) return;
    const n = D.cards[theThuTu[S.the.i]].n, s = new Set(S.the.thuoc);
    co ? s.add(n) : s.delete(n); S.the.thuoc = [...s];
    AM(co ? "thuoc" : "chua");
    if (co && !itDong()) { const r = $(".lat").getBoundingClientRect(); phaoGiay(r.left + r.width / 2, r.top + r.height / 2, 18); }
    if (S.the.i < theThuTu.length - 1) { S.the.i++; huong = 1; }
    ve();
  }

  /* ---------------- hộp thoại ---------------- */
  function hoi(t, n, co) {
    return new Promise((ok) => {
      const d = $("#hop"); $("#hop-t").textContent = t; $("#hop-n").textContent = n; $("#hop-co").textContent = co;
      d.returnValue = ""; d.showModal(); d.addEventListener("close", () => ok(d.returnValue === "co"), { once: true });
    });
  }

  /* ---------------- sự kiện ---------------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button,img[data-zoom]"); if (!t) return;
    if (t.closest("#man,#thanh") && !(S.ngay || []).includes(homNay())) { S.ngay = (S.ngay || []).concat(homNay()).slice(-400); }
    const d = t.dataset;
    if (t.tagName === "IMG") { const z = $("#zoom"); $("img", z).src = t.src; z.showModal(); return; }
    if (d.tab || d.chuong || d.bo || d.view || d.loc) AM("bam");
    if (d.onChuong || d.onNgay) { S.tab = "tn"; S.chap = +(d.onChuong || d.onNgay); S.set = d.onBo || "main"; S.man = "dau"; AM("bam"); ve(); scrollTo(0, 0); return; }
    if (d.diLy) { S.tab = "ly"; S.chap = +d.diLy; S.view = d.diView; AM("bam"); ve(); scrollTo(0, 0); return; }
    if (d.tab) { S.tab = d.tab; theThuTu = null; ve(); scrollTo(0, 0); return; }
    if (d.chuong) { S.chap = +d.chuong; S.man = "dau"; anhMo = null; ve(); return; }
    if (d.bo) { S.set = d.bo; S.man = "dau"; ve(); return; }
    if (d.view) { S.view = d.view; ve(); return; }
    if (d.loc) { locKq = d.loc; veLai(); return; }
    if (d.toi) { if ($("#bang-nho").open) $("#bang-nho").close(); toiCau(+d.toi); return; }
    if (d.o) { chonDap(+d.q, +d.o); return; }
    if (d.co) { const b = bai(); if (b.co[d.co]) delete b.co[d.co]; else b.co[d.co] = true; AM(b.co[d.co] ? "mo" : "dong"); veLai(); return; }
    if (d.td) { const k = chap().id + d.td; S.dong[k] = !S.dong[k]; if (!S.dong[k]) delete S.dong[k];
      t.setAttribute("aria-expanded", !S.dong[k]); const ul = t.nextElementSibling; if (ul) ul.hidden = !!S.dong[k]; AM(S.dong[k] ? "dong" : "mo"); luu(); veDay(); return; }
    if (d.nam) { const id = chap().id, s = new Set(S.nam[id] || []), i = +d.nam;
      if (s.has(i)) { s.delete(i); AM("chua"); } else { s.add(i); AM("thuoc"); const r = t.getBoundingClientRect(); phaoGiay(r.right - 30, r.top + r.height / 2, 10); }
      S.nam[id] = [...s]; veLai(); return; }
    if (d.anh) { anhMo = anhMo === +d.anh ? null : +d.anh; veLai(); return; }
    switch (d.viec) {
      case "ve-dau": S.tab = "tq"; ve(); scrollTo(0, 0); break;
      case "doi-nen": { const toi = document.documentElement.dataset.theme !== "dark";
        document.documentElement.dataset.theme = toi ? "dark" : "light"; try { localStorage.setItem("tctt_nen", toi ? "dark" : "light"); } catch {} ve(); break; }
      case "td-mo": soDo(chap()).forEach((_, k) => delete S.dong[chap().id + k]); ve(); break;
      case "td-dong": soDo(chap()).forEach((_, k) => (S.dong[chap().id + k] = true)); ve(); break;
      case "doi-am": { const tat = localStorage.getItem("tctt_am") !== "tat"; try { localStorage.setItem("tctt_am", tat ? "tat" : "bat"); } catch {} if (!tat) AM("thuoc"); ve(); break; }
      case "sang-tn": S.tab = "tn"; S.man = "dau"; ve(); scrollTo(0, 0); break;
      case "ve-meo": S.tab = "ly"; S.view = "meo"; ve(); scrollTo(0, 0); break;
      case "tiep-tuc": S.man = "lam"; ve(); break;
      case "xem-kq": S.man = "kq"; locKq = "het"; ve(); break;
      case "truoc": toiCau(bai().i - 1); break;
      case "tiep": toiCau(bai().i + 1); break;
      case "mo-bang": { const m = $("#bang-nho"); $(".bang", m).innerHTML = veBang(bai()); m.showModal(); break; }
      case "nop": nop(); break;
      case "kiem": kiemNhieu(+d.q); break;
      case "doc": bai().tl[d.q] = "R"; AM("lat"); vuaChon = +d.q; veLai(); break;
      case "lam-lai": batDau(); break;
      case "luyen-sai": { const b = bai(), qs = QS(); batDau(b.ds.filter((qi) => chamDuoc(qs[qi]) && b.tl[qi] && !dungKhong(qs[qi], b.tl[qi]))); break; }
      case "chon-lai": S.man = "dau"; ve(); break;
      case "lat": t.classList.toggle("da-lat"); AM("lat"); break;
      case "thuoc": danhDauThe(true); break;
      case "chua": danhDauThe(false); break;
      case "the-truoc": S.the.i--; huong = -1; AM("chuyen"); ve(); break;
      case "the-sau": S.the.i++; huong = 1; AM("chuyen"); ve(); break;
      case "tron-the": S.the.tron = !S.the.tron; S.the.i = 0; theThuTu = thuTuThe(); ve(); break;
      case "loc-the": S.the.chua = !S.the.chua; S.the.i = 0; theThuTu = thuTuThe(); ve(); break;
    }
  });
  document.addEventListener("change", (e) => {
    const f = e.target.form; if (!f || f.id !== "chon") return;
    S.chon.kieu = f.kieu.value; S.chon.xaoCau = f.xaoCau.checked; S.chon.xaoDap = f.xaoDap.checked;
    const p = Math.round(+f.phut.value); if (p >= 1 && p <= 300) S.chon.phut[K()] = p;
    $("#o-phut").hidden = S.chon.kieu !== "thi"; luu();
  });
  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "chon") return; e.preventDefault();
    if (bai() && !(await hoi("Bắt đầu lượt mới?", "Kết quả lượt trước của chương này (bộ đề này) sẽ bị thay thế.", "Bắt đầu"))) return;
    batDau();
  });
  document.addEventListener("scroll", (e) => {
    const n = e.target; if (!n.classList || !n.classList.contains("chuong")) return;
    n.classList.toggle("het", n.scrollLeft + n.clientWidth >= n.scrollWidth - 4);
  }, true);
  /* khối bìa nghiêng 3D theo con trỏ (chỉ chuột/bút, tắt khi giảm chuyển động) */
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || itDong()) return;
    const el = e.target.closest && e.target.closest(".bia"); if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.classList.add("nghieng");
    el.style.setProperty("--ry", ((x - .5) * 7).toFixed(2) + "deg"); el.style.setProperty("--rx", ((.5 - y) * 6).toFixed(2) + "deg");
    el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
  });
  document.addEventListener("pointerout", (e) => {
    const el = e.target.closest && e.target.closest(".bia"); if (!el || el.contains(e.relatedTarget)) return;
    el.classList.remove("nghieng"); ["--rx", "--ry", "--mx", "--my"].forEach((k) => el.style.removeProperty(k));
  });
  document.addEventListener("input", (e) => {
    if (e.target.id !== "tim") return;
    tuTim = e.target.value; clearTimeout(veTim.h);
    veTim.h = setTimeout(() => { const o = $("#kq-tim"); if (o) o.innerHTML = tuTim.trim().length >= 2 ? veTim(tuTim) : tuTim.trim() ? `<p class="nho" style="margin:0 4px">Gõ ít nhất 2 ký tự để tìm.</p>` : ""; }, 180);
  });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || $("dialog[open]") || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (S.tab === "on") {
      if (e.key === " ") { const l = $(".lat"); if (l) { e.preventDefault(); l.classList.toggle("da-lat"); AM("lat"); } }
      else if (e.key === "ArrowRight" && theThuTu && S.the.i < theThuTu.length - 1) { S.the.i++; huong = 1; AM("chuyen"); ve(); }
      else if (e.key === "ArrowLeft" && S.the.i > 0) { S.the.i--; huong = -1; AM("chuyen"); ve(); }
      return;
    }
    if (S.tab !== "tn" || S.man !== "lam") return;
    const b = bai(); if (!b || b.xong) return;
    let v = e.key.length === 1 ? CHU.indexOf(e.key.toUpperCase()) : -1;
    if (v < 0 && /^[1-8]$/.test(e.key)) v = e.key - 1;
    const qi = b.ds[b.i], q = QS()[qi];
    if (v >= 0 && v < q.opts.length && !q.memo && !q.open) chonDap(qi, v);
    else if (e.key === "ArrowRight") { e.preventDefault(); toiCau(b.i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); toiCau(b.i - 1); }
    else if (e.key === "Enter" && q.multi && tam.size) kiemNhieu(qi);
  });
  // đồng hồ thi thử
  setInterval(() => {
    if (S.tab !== "tn" || S.man !== "lam" || document.hidden) return;
    const b = bai(); if (!b || b.xong || b.kieu !== "thi") return;
    b.conLai--;
    const g = $("#gio"); if (g) { g.innerHTML = IC.gio + mmss(Math.max(0, b.conLai)); g.classList.toggle("gap", b.conLai <= 60); }
    if (b.conLai % 5 === 0) luu();
    if (b.conLai > 0 && b.conLai <= 10) AM("tich");
    if (b.conLai <= 0) { AM("het"); b.xong = true; S.man = "kq"; locKq = "het"; setTimeout(() => ketThuc(b), 500); bao("Hết giờ, bài đã được nộp"); }
  }, 1000);
  addEventListener("pagehide", luu);

  ve();
})();

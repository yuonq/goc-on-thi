/* Góc Ôn Thi – môn Tài chính – Tiền tệ. Dữ liệu: data.js (window.DATA), data_extra.js (window.EXTRA). */
(() => {
  "use strict";
  const D = window.DATA;
  // Môn đang mở: trang chính là Tài chính – Tiền tệ; trang khác (vd thue.html) khai báo window.MON trong file dữ liệu của môn.
  // Mỗi môn có kho tiến độ riêng (ls), tài liệu đồng bộ riêng (tienDo) và bảng xếp hạng riêng (bxh, xem dongbo.js).
  const MON = window.MON = Object.assign({ id: "tctt", ten: "Tài chính – Tiền tệ", ls: "tctt2", tienDo: "tien_do", bxh: "bxh", chiTN: false, ngayThi: "2026-12-19" }, window.MON || {});
  const DS_MON = [{ id: "tctt", ten: "Tài chính – Tiền tệ", url: "tctt.html", mo: "Lý thuyết, trắc nghiệm, thẻ ôn" }, { id: "thue", ten: "Thuế", url: "thue.html", mo: "Trắc nghiệm đề thi các năm" }];
  const SETS = [{ id: "main", name: MON.id === "tctt" ? "Đề cương PDF" : "Đề thi các năm" }].concat((window.EXTRA && window.EXTRA.sets) || []);
  const CHU = "ABCDEFGH";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const IC = window.IC, IC_HUY = window.IC_HUY; // bộ biểu tượng kẹo: icons.js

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
      tro: (i = 0) => { const f = 523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][i % 8] / 12); not(f, 0, 0.07, { type: "triangle", vol: 0.1 }); not(f * 2, 0.015, 0.05, { vol: 0.03 }); }, // phím ↑↓: mỗi đáp án một nốt, A thấp nhất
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
    // giao diện Pixel: âm thanh 8-bit (sóng vuông, chuỗi nốt nhanh như máy chơi game cũ)
    const vu = (ds, buoc, dai, vol = 0.05, type = "square") => ds.forEach((f, i) => not(f, i * buoc, dai, { type, vol }));
    const PX = {
      bam: () => not(1800, 0, 0.03, { type: "square", vol: 0.035 }),
      chon: () => vu([523, 784], 0.05, 0.06, 0.055),
      chuyen: () => vu([660, 880, 1175], 0.03, 0.04, 0.03),
      tro: (i = 0) => not(440 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][i % 8] / 12), 0, 0.045, { type: "square", vol: 0.045 }),
      dung: () => { not(988, 0, 0.08, { type: "square", vol: 0.06 }); not(1319, 0.08, 0.34, { type: "square", vol: 0.06 }); }, // tiếng nhặt xu
      sai: () => { not(330, 0, 0.1, { type: "square", vol: 0.06 }); not(220, 0.1, 0.26, { type: "square", vol: 0.06, den: 110 }); },
      lat: () => vu([392, 523, 659, 784], 0.035, 0.05, 0.07, "triangle"),
      mo: () => vu([262, 330, 392, 523], 0.05, 0.06, 0.045),
      dong: () => vu([523, 392, 262], 0.04, 0.05, 0.04),
      thuoc: () => vu([1047, 1319, 1568, 2093], 0.06, 0.07, 0.045), // tiếng thêm mạng
      chua: () => vu([392, 294], 0.08, 0.1, 0.045),
      tich: () => not(2000, 0, 0.02, { type: "square", vol: 0.03 }),
      het: () => vu([523, 392, 330, 262], 0.14, 0.14, 0.05),
      ketQua: (diem) => {
        if (diem >= 5) { vu([523, 659, 784, 1047], 0.1, 0.1, 0.05); vu([784, 1047], 0.12, 0.12, 0.05); not(1319, 0.68, 0.5, { type: "square", vol: 0.05 }); }
        else vu([392, 370, 349, 330], 0.18, 0.2, 0.05);
      },
    };
    return (ten, ...x) => {
      try { window.PX_VUI && window.PX_VUI(ten, ...x); } catch {} // nhân vật pixel phản ứng (pixel-vui.js), chạy cả khi tắt tiếng
      if (localStorage.getItem("tctt_am") === "tat") return;
      const B = document.documentElement.dataset.giao === "pixel" ? PX : P;
      try { B[ten] && B[ten](...x); } catch {}
    };
  })();
  const itDong = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // pháo giấy vẽ trên MỘT canvas cố định dùng chung: không thêm/bớt phần tử DOM mỗi lần bắn,
  // tránh trình duyệt dựng lại lớp kính mờ (backdrop-filter) gây nháy đen/giật màn hình
  let phaoCv = null, phaoDs = [], phaoChay = false;
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  const MAY_YEU = matchMedia("(max-width:720px),(pointer:coarse)").matches; // điện thoại: bớt hiệu ứng
  function phaoGiay(x, y, so = 14, rong = 1) { // pháo giấy nhỏ tại (x, y)
    if (itDong()) return;
    if (MAY_YEU) so = Math.ceil(so / 2);
    if (!phaoCv) { phaoCv = document.createElement("canvas"); phaoCv.className = "phao-cv"; phaoCv.setAttribute("aria-hidden", "true"); document.body.appendChild(phaoCv); }
    const mau = document.documentElement.dataset.giao === "pixel" ? ["#ffd23f", "#39d98a", "#3ec1ff", "#ff5fa2", "#a66cff", "#ff9f43"]
      : ["#f59e0b", "#22c55e", "#3b82f6", "#ec4899", "#a855f7", "#14b8a6"], t0 = performance.now();
    for (let i = 0; i < so; i++) {
      const goc = Math.random() * Math.PI * 2, xa = (40 + Math.random() * 90) * rong;
      phaoDs.push({ x, y, dx: Math.cos(goc) * xa, dy: Math.sin(goc) * xa - 40 * rong, r: Math.random() * 12 - 6, mau: mau[i % mau.length], t0: t0 + Math.random() * 60 });
    }
    if (!phaoChay) { phaoChay = true; requestAnimationFrame(vePhao); }
  }
  function vePhao(now) {
    const cv = phaoCv, dpr = devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const D = 1100, de = (k) => 1 - Math.pow(1 - k, 3), pixel = document.documentElement.dataset.giao === "pixel";
    phaoDs = phaoDs.filter((p) => now - p.t0 < D);
    for (const p of phaoDs) {
      const k = Math.max(0, (now - p.t0) / D), e = de(k);
      g.save(); g.globalAlpha = k < .7 ? 1 : 1 - (k - .7) / .3;
      const px = p.x + p.dx * e, py = p.y + (p.dy + 140) * e - 140 * e * (1 - k);
      if (pixel) { // giao diện Pixel: ô vuông có viền, bám lưới 4px, nhấp nháy khi sắp tắt
        if (k > .7 && Math.floor(now / 80) % 2) { g.restore(); continue; }
        g.globalAlpha = 1; g.translate(Math.round(px / 4) * 4, Math.round(py / 4) * 4);
        g.fillStyle = "#2b1d4a"; g.fillRect(-5, -5, 10, 10); g.fillStyle = p.mau; g.fillRect(-3, -3, 6, 6); g.restore(); continue;
      }
      g.translate(px, py); g.rotate(p.r * k);
      g.fillStyle = p.mau; g.fillRect(-4, -6, 8, 12); g.restore();
    }
    if (phaoDs.length) requestAnimationFrame(vePhao); else { phaoChay = false; g.clearRect(0, 0, W, H); }
  }

  let huong = 0;          // hướng chuyển câu / thẻ: 1 tới, -1 lùi
  let vuaChon = null;     // câu vừa trả lời (để chạy hiệu ứng đúng/sai)
  let manCu = "";         // để biết lúc nào đổi màn (chạy hiệu ứng vào màn)
  let tienCu = 0;         // độ dài thanh tiến độ trước đó
  let soDem = null;
  let kyLucMoi = null;    // { k: khóa chương|bộ, cu: điểm kỷ lục cũ hoặc false } khi lượt vừa nộp phá kỷ lục       // điểm cần đếm tăng ở màn kết quả

  /* ---------------- trạng thái (tự lưu) ---------------- */
  const LS = MON.ls;
  const moi = () => ({ tab: "tq", ngay: [], dem: {}, lichSu: [], huy: {}, chap: 0, set: "main", view: "trang", man: "dau", bai: {}, dong: {}, nam: {},
    chon: { kieu: "luyen", xaoCau: false, xaoDap: false, phut: {}, so: "60", uuTien: true }, kq: {},
    the: { thuoc: [], tron: false, chua: false, i: 0 } });
  let S = null;
  try { S = JSON.parse(localStorage.getItem(LS)); } catch {}
  if (!S) { S = moi(); if (MON.id === "tctt") chuyenDuLieuCu(); }
  S = Object.assign(moi(), S);
  if (S.chap !== -1 && S.chap !== -4 && !D.chapters[S.chap]) S.chap = 0;
  if (MON.chiTN && (S.tab === "ly" || S.tab === "on")) S.tab = "tq"; // môn chỉ có trắc nghiệm
  if (!SETS.some((x) => x.id === S.set)) S.set = "main";
  // Bộ câu hỏi đã bỏ câu lặp trong cùng bộ: chuyển tiến độ cũ (lưu theo vị trí câu) sang vị trí mới.
  // Mỗi câu giữ "idx" gốc nên tính được vị trí cũ -> mới. Bài "Ôn thi tổng hợp" dở dang không chuyển được thì bỏ.
  // Phiên 3 (17/12/2026): bỏ câu "File của Tùng" trùng Đề cương PDF. Phiên 4: tạo phương án A–D cho câu chỉ có đề
  // (thêm vài câu Tùng được nhận ra là trùng và bị bỏ). Chỉ bộ Tùng đổi: tiến độ phiên 2/3 lưu theo vị trí cũ,
  // vị trí cũ -> idx lấy từ EXTRA.sets[tung].lop[phiên], idx -> vị trí mới. Các bộ khác giữ nguyên.
  // Phiên 5: thêm câu mới vào CUỐI các chương Đề leak (file 197C) -> vị trí câu trong chương không đổi,
  // chỉ đề ghép nhiều chương (TH, TL) bị lệch: bỏ lượt cũ của hai đề này.
  const PHIEN_IDX = 5;
  function chuyenChiSo(x) {
    if (!x || x.vIdx === PHIEN_IDX) return x;
    const chiThem = x.vIdx === 4;
    const tuV2 = x.vIdx === 2 || x.vIdx === 3, lopCu = ((SETS.find((y) => y.id === "tung") || {}).lop || {})[x.vIdx] || {};
    const bang = (key) => {
      if (chiThem) return null;
      const [cid, set] = key.split("|"), c = D.chapters.find((y) => y.id === cid);
      if (!c || !SETS.some((y) => y.id === set)) return null;
      const qs = quizOf(c, set);
      if (tuV2) {
        const cu = set === "tung" && lopCu[cid]; if (!cu) return null;
        const moi = {}; qs.forEach((q, i) => { moi[q.idx] = i; });
        const m = {}; cu.forEach((idx, p) => { if (moi[idx] !== undefined) m[p] = moi[idx]; }); return m;
      }
      if (qs.every((q, i) => q.idx === undefined || q.idx === i)) return null;
      const m = {}; qs.forEach((q, i) => { m[q.idx] = i; }); return m;
    };
    const doi = (o, m) => { const r = {}; for (const k in o || {}) if (m[k] !== undefined) r[m[k]] = o[k]; return r; };
    for (const k of Object.keys(x.bai || {})) {
      if (/^(TH|TL|HS|CO)\|/.test(k)) { if ((k.startsWith("TH|") && (!x.bai[k].xong || tuV2 || chiThem)) || (k.startsWith("TL|") && (tuV2 || chiThem))) delete x.bai[k]; continue; } // phiên 4 thêm câu vào đề tổng hợp: bỏ lượt cũ (kết quả từng câu đã ghi về chương gốc)
      const m = bang(k); if (!m) continue;
      const b = x.bai[k], cu = (b.ds || [])[b.i];
      b.ds = (b.ds || []).map((i) => m[i]).filter((i) => i !== undefined);
      if (!b.ds.length) { delete x.bai[k]; continue; } // mọi câu của lượt đều đã bị bỏ
      b.tl = doi(b.tl, m); b.co = doi(b.co, m); b.tron = doi(b.tron, m);
      const moiI = cu !== undefined && m[cu] !== undefined ? b.ds.indexOf(m[cu]) : Math.min(b.i || 0, b.ds.length - 1);
      b.i = Math.max(0, moiI);
    }
    for (const k of Object.keys(x.kq || {})) { if (/^(TH|TL|HS|CO)\|/.test(k)) continue; const m = bang(k); if (m) x.kq[k] = doi(x.kq[k], m); }
    x.vIdx = PHIEN_IDX;
    return x;
  }
  chuyenChiSo(S);
  if (!S.saiDem) { // lần đầu có bộ đếm: câu đang sai ở lần gần nhất tính là 1 lần sai
    S.saiDem = {};
    for (const [k, m] of Object.entries(S.kq || {})) {
      const [cid, set] = k.split("|"), c = D.chapters.find((y) => y.id === cid); if (!c || !SETS.some((y) => y.id === set)) continue;
      const qs = quizOf(c, set);
      for (const [i, v] of Object.entries(m)) if (v === 0 && qs[i]) S.saiDem[set + "|" + cid + "|" + qs[i].idx] = { s: 1, l: 0 };
    }
  }
  let henTom = 0; // tóm tắt tiến độ cho màn hình chọn môn (index.html đọc gon_tom_<môn>)
  const luu = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch {} if (window.__dongBo) window.__dongBo();
    clearTimeout(henTom); henTom = setTimeout(() => { try { const k = window.TCTT.tongKet(); localStorage.setItem("gon_tom_" + MON.id, JSON.stringify({ lam: k.lam, dung: k.dung, tong: k.tong, t: Date.now() })); } catch {} }, 600); };
  // cầu nối cho dongbo.js (đồng bộ tài khoản): đọc / thay toàn bộ trạng thái
  window.TCTT = { am: AM, lay: () => S, dat: (x) => { S = chuyenChiSo(Object.assign(moi(), x)); gomCo(); luu(); ve(); }, moi, chuyen: chuyenChiSo,
    // tóm tắt cho bảng xếp hạng (dongbo.js gửi lên bxh/{uid})
    tongKet: () => D.chapters.reduce((a, c) => { const x = thongKeChuong(c); a.lam += x.lam; a.dung += x.dung; a.tong += x.tong; return a; }, { lam: 0, dung: 0, tong: 0 }) };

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
    if (c.id === "TH" || c.id === "TL") return c.quiz;
    if (set === "main") return c.quiz;
    const x = SETS.find((s) => s.id === set);
    return (x && x.chapters[c.id]) || [];
  }
  // "Ôn thi tổng hợp": chương ảo gom câu chấm điểm của mọi chương (Đề cương PDF + câu của file Tùng không trùng với PDF)
  let TH = null;
  function thChuong() {
    if (TH) return TH;
    const quiz = [];
    D.chapters.forEach((c) => SETS.forEach((st) => quizOf(c, st.id).forEach((q, i) => {
      if (!chamDuoc(q)) return;
      if (st.id !== "main" && (q.dup || []).some((d) => d.set === "pdf" || (st.id === "leak" && d.set !== "leak"))) return; // bỏ câu đã có ở bộ khác
      quiz.push(Object.assign({}, q, { ch: c.id, os: st.id, oi: i }));
    })));
    return (TH = { id: "TH", title: "Ôn thi tổng hợp", quiz, theory: [], map: [] });
  }
  // "Tổng hợp đề leak": chương ảo gom nguyên bộ Đề leak của mọi chương (kể cả câu trùng với bộ khác)
  let TL = null;
  function tlChuong() {
    if (TL) return TL;
    const quiz = [];
    D.chapters.forEach((c) => quizOf(c, "leak").forEach((q, i) => { if (chamDuoc(q)) quiz.push(Object.assign({}, q, { ch: c.id, os: "leak", oi: i })); }));
    return (TL = { id: "TL", title: "Tổng hợp đề leak", quiz, theory: [], map: [] });
  }
  // "Câu hay sai": chương ảo gom các câu bạn đã làm sai từ 2 lần trở lên (S.saiDem), danh sách chốt trong S.hsKeys
  const khoaCau = (q) => (q.os || S.set) + "|" + (q.ch || chap().id) + "|" + q.idx;
  function cauTheoKhoa(k) { // "bộ|chương|idx" -> câu (null nếu câu không còn / không chấm điểm)
    const [set, ch, idx] = k.split("|"), c = D.chapters.find((y) => y.id === ch);
    if (!c || !SETS.some((y) => y.id === set)) return null;
    const q = quizOf(c, set).find((y) => String(y.idx) === idx);
    return q && chamDuoc(q) ? q : null;
  }
  function dsHaySai() {
    return Object.entries(S.saiDem || {}).filter(([k, x]) => x.s >= 2 && cauTheoKhoa(k)).sort((a, b) => b[1].s - a[1].s || (a[1].l ?? 0) - (b[1].l ?? 0)).map(([k]) => k);
  }
  function hsChuong() {
    const quiz = [];
    for (const k of S.hsKeys || []) {
      const [set, ch, idx] = k.split("|"), c = D.chapters.find((y) => y.id === ch);
      if (!c || !SETS.some((y) => y.id === set)) continue;
      const qs = quizOf(c, set), oi = qs.findIndex((q) => String(q.idx) === idx);
      if (oi < 0 || !chamDuoc(qs[oi])) continue;
      quiz.push(Object.assign({}, qs[oi], { ch, os: set, oi, soSai: ((S.saiDem || {})[k] || {}).s || 0 }));
    }
    return { id: "HS", title: "Câu hay sai", quiz, theory: [], map: [] };
  }
  let HS = null, hsKhoa = "";
  const hsLay = () => { const k = (S.hsKeys || []).join(); if (!HS || k !== hsKhoa) { HS = hsChuong(); hsKhoa = k; } return HS; };
  function lamMoiHs() { const b = S.bai["HS|" + S.set]; if (!b || b.xong) S.hsKeys = dsHaySai(); }
  function ghiSai(q, dung) { // đếm số lần sai của từng câu (khóa theo bộ|chương|idx gốc)
    const k = khoaCau(q), x = (S.saiDem = S.saiDem || {})[k] || { s: 0 };
    if (!dung) x.s++; x.l = dung ? 1 : 0; S.saiDem[k] = x;
  }
  // "Câu gắn cờ": cờ lưu chung cho mọi lượt làm ở S.co["bộ|chương|idx"] = { g: 1 đang gắn / 0 đã gỡ, t: lúc bấm } (giữ mục đã gỡ để đồng bộ không dựng lại cờ cũ)
  const coCo = (q) => ((S.co || {})[khoaCau(q)] || {}).g === 1;
  function datCo(q) { const k = khoaCau(q), g = coCo(q) ? 0 : 1; S.co = Object.assign({}, S.co, { [k]: { g, t: Date.now() } }); AM(g ? "mo" : "dong"); veLai(); }
  function timCau(k) { // "bộ|chương|idx" -> câu kèm nguồn gốc (null nếu câu không còn)
    const [set, ch, idx] = k.split("|"), c = D.chapters.find((y) => y.id === ch);
    if (!c || !SETS.some((y) => y.id === set)) return null;
    const qs = quizOf(c, set), oi = qs.findIndex((q) => String(q.idx) === idx);
    return oi < 0 ? null : Object.assign({}, qs[oi], { ch, os: set, oi });
  }
  // danh sách = câu của lượt đang lưu (b.keys, giữ nguyên thứ tự để vị trí trong b.ds không lệch) + các câu mới gắn cờ sau đó
  let CO = null, coNguon = [];
  function coLay() {
    let b = S.bai["CO|main"];
    if (CO && coNguon[0] === S.co && coNguon[1] === b) return CO;
    if (b && !(b.keys || []).every(timCau)) { delete S.bai["CO|main"]; b = undefined; } // có câu đã bị bỏ khỏi bộ đề: lượt cũ lệch vị trí
    const tt = (q) => D.chapters.findIndex((c) => c.id === q.ch) * 1e6 + SETS.findIndex((x) => x.id === q.os) * 1e5 + q.oi;
    const ds = Object.keys(S.co || {}).filter((k) => S.co[k].g === 1 && timCau(k)).sort((x, y) => tt(timCau(x)) - tt(timCau(y)));
    const keys = [...new Set([...((b && b.keys) || []), ...ds])];
    coNguon = [S.co, b];
    return (CO = { id: "CO", title: "Câu gắn cờ", quiz: keys.map(timCau), theory: [], map: [], keys, soCo: ds.length });
  }
  function gomCo() { // cờ kiểu cũ nằm trong từng lượt làm (b.co): gom về S.co
    const co = Object.assign({}, S.co); let doi = false;
    for (const [k, b] of Object.entries(S.bai || {})) {
      if (!b.co || !Object.keys(b.co).length) continue;
      const [cid, set] = k.split("|"), c = D.chapters.find((y) => y.id === cid);
      const qs = cid === "TH" ? thChuong().quiz : cid === "TL" ? tlChuong().quiz : cid === "HS" ? hsChuong().quiz : c && SETS.some((y) => y.id === set) ? quizOf(c, set) : [];
      for (const i in b.co) { const q = qs[i]; if (!q) continue; const kc = (q.os || set) + "|" + (q.ch || cid) + "|" + q.idx; if (b.co[i] && !co[kc]) co[kc] = { g: 1, t: 1 }; }
      b.co = {}; doi = true;
    }
    if (doi) S.co = co;
  }
  const coLeak = SETS.some((x) => x.id === "leak");
  const laTH = () => S.chap < 0;            // chương ảo (tổng hợp 8 chương hoặc tổng hợp đề leak)
  const laTL = () => S.chap === -2 && coLeak;
  const laHS = () => S.chap === -3;
  const laCo = () => S.chap === -4;
  const trongDs = (q) => !laCo() || coCo(q); // ở "Câu gắn cờ", câu đã gỡ cờ giữa chừng không tính vào lượt mới
  const chap = () => (laCo() ? coLay() : laHS() ? hsLay() : laTL() ? tlChuong() : laTH() ? thChuong() : D.chapters[S.chap]);
  const tenCh = (c) => (c.id === "TH" ? "Tổng hợp 8 chương" : c.id === "TL" ? "Tổng hợp đề leak" : c.id === "HS" ? "Câu hay sai" : c.id === "CO" ? "Câu gắn cờ" : "Chương " + c.id);
  const tenAo = () => (laCo() ? "Câu gắn cờ" : laHS() ? "Câu hay sai" : laTL() ? "Tổng hợp đề leak" : "Tổng hợp 8 chương");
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
  gomCo(); // gọi sau khi có chamDuoc
  let tam = new Set();     // lựa chọn tạm của câu nhiều đáp án (chế độ luyện tập)
  let anhMo = null;        // câu đang mở ảnh gốc
  let locKq = "het";       // bộ lọc ở màn kết quả
  let theThuTu = null;     // thứ tự thẻ ôn thi

  /* ---------------- khung chung ---------------- */
  function ve() {
    if (S.tab !== "tn" && laTH()) S.chap = 0;
    { const b = S.tab === "tn" ? bai() : null;
      if (b && b.kieu === "thi" && !b.xong && b.het && Date.now() >= b.het) { b.xong = true; b.conLai = 0; S.man = "kq"; locKq = "het"; setTimeout(() => { ketThuc(b); bao("Hết giờ khi bạn đi vắng, bài đã được nộp"); }); } }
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
      if (S.man === "lam" && b && !b.xong) {
        const l0 = $(".ben .luoi", m), cuon = l0 ? l0.scrollTop : 0;   // giữ vị trí cuộn của bảng câu hỏi khi vẽ lại
        m.innerHTML = veLam(); veThanh();
        const l1 = $(".ben .luoi", m); if (l1 && cuon) l1.scrollTop = cuon;
      }
      else if (S.man === "kq" && b && b.xong) m.innerHTML = veKq();
      else if (S.man === "dap") m.innerHTML = veDapAn();
      else { S.man = "dau"; m.innerHTML = veDau(); }
    }
    luu();
    const kMan = [S.tab, S.chap, S.view, S.man, S.set].join();
    // hiệu ứng xuất hiện chỉ chạy khi sang màn mới; vẽ lại cùng màn (bấm chọn, đánh dấu...) thì không chạy lại
    if (kMan !== manCu) { manCu = kMan; m.classList.remove("vao"); void m.offsetWidth; m.classList.add("vao"); clearTimeout(ve.hen); ve.hen = setTimeout(() => m.classList.remove("vao"), 700); }
    else m.classList.remove("vao");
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
    if (window.__bxhVe && document.getElementById("bxh")) window.__bxhVe();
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
      `<button class="nut" data-chuong="${i}" aria-pressed="${i === S.chap}" title="${esc(tenC(c))}">Chương ${esc(c.id)}</button>`).join("")}${S.tab === "tn"
      ? `<i class="xuong-dong" aria-hidden="true"></i><button class="nut chip-th" data-chuong="-1" aria-pressed="${S.chap === -1}" title="Đề trộn câu của cả 8 chương">Ôn thi tổng hợp</button>`
        + (coLeak ? `<button class="nut chip-th chip-tl" data-chuong="-2" aria-pressed="${laTL()}" title="Toàn bộ câu Đề leak của 8 chương">Tổng hợp đề leak</button>` : "")
        + (dsHaySai().length || laHS() ? `<button class="nut chip-th chip-hs" data-chuong="-3" aria-pressed="${laHS()}" title="Các câu bạn đã làm sai từ 2 lần trở lên">Câu hay sai (${dsHaySai().length})</button>` : "")
        + `<button class="nut chip-th chip-co" data-chuong="-4" aria-pressed="${laCo()}" title="Các câu bạn đã bấm Xem lại sau, gom từ mọi chương">Ôn câu gắn cờ (${coLay().soCo})</button>` : ""}</nav>`;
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
  function thongKeChuong(c) { // mỗi câu tính theo lần làm gần nhất: kết quả đã lưu (S.kq) + lượt đang làm, nên làm lại không bị về 0
    let lam = 0, dung = 0, tong = 0;
    const chua = [];
    for (const st of SETS) {
      const k = c.id + "|" + st.id, qs = quizOf(c, st.id); tong += qs.filter(chamDuoc).length;
      const m = Object.assign({}, (S.kq || {})[k]), b = S.bai[k];
      if (b) for (const [qi, v] of Object.entries(b.tl)) { const q = qs[qi]; if (q && chamDuoc(q) && v && v !== "R") m[qi] = dungKhong(q, v) ? 1 : 0; }
      const thieu = qs.filter((q, qi) => chamDuoc(q) && !Object.hasOwn(m, qi));
      if (thieu.length) chua.push({ ten: st.name, cau: thieu });
      for (const [qi, v] of Object.entries(m)) { if (!qs[qi] || !chamDuoc(qs[qi])) continue; lam++; if (v === 1) dung++; }
    }
    return { lam, dung, tong, chua, pt: lam ? Math.round((dung / lam) * 100) : null };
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
        <span class="tq-thanh"><i style="--p:${x.tong ? x.lam / x.tong : 0}"></i></span>
        <span class="tq-so">${x.tong ? Math.floor(100 * x.lam / x.tong) : 0}%<small>${x.lam}/${x.tong} đã làm</small>${x.pt === null ? "" : `<small>Đúng ${x.pt}%</small>`}${(() => { const k = kyLucChuong(x.c); return k ? `<small class="ky-luc-n">Kỷ lục ${soVN(k.d)}</small>` : ""; })()}</span></button>
        ${x.chua.length ? `<details class="tq-thieu"><summary>Còn ${x.tong - x.lam} câu chưa làm</summary>
          ${x.chua.map((bo) => `<div><strong>${esc(bo.ten)}</strong><ul>${bo.cau.map((q) => `<li>Câu ${esc(q.n)} · ${esc(q.q)}</li>`).join("")}</ul></div>`).join("")}</details>` : ""}`).join("");
    return `<div class="tq">
      <section class="bia tq-bia"><div><span class="ten-bo">Góc Ôn Thi · Môn đang học</span><div class="mon-dau"><h1>${esc(MON.ten)}</h1><a class="doi-mon" href="./"><span aria-hidden="true">←</span>Đổi <b>môn học</b></a></div>
        <p>${chuoi ? `${IC.lua} Bạn đã học <b>${chuoi} ngày liên tục</b>. Giữ chuỗi nhé!` : "Hôm nay chưa học. Làm vài câu để bắt đầu chuỗi ngày học."}</p>${veDemNguoc()}</div>
        <div class="tq-goi"><span>Nên ôn tiếp</span><b>Chương ${esc(yeu.c.id)}</b><small>${yeu.pt === null ? "chưa làm câu nào" : "đúng " + yeu.pt + "%"}</small>
        <button class="nut dam" data-on-ngay="${yeu.i}">Ôn ngay</button></div></section>
      <div class="tim-o giay"><label for="tim" class="an">Tìm kiếm</label>${IC.tim}
        <input id="tim" type="search" placeholder="${MON.id === "tctt" ? "Tìm trong câu hỏi, thẻ, trọng tâm, sơ đồ… (vd: tái chiết khấu)" : "Tìm trong câu hỏi và lời giải… (vd: khấu trừ)"}" autocomplete="off" value="${esc(tuTim)}"></div>
      <div id="kq-tim">${tuTim.trim().length >= 2 ? veTim(tuTim) : ""}</div>
      <div class="tq-luoi">
        ${o(lam, "câu đã làm", `${tong} câu chấm điểm`)}${o(lam ? Math.round((dung / lam) * 100) + "%" : "–", "tỉ lệ đúng", `${dung} câu đúng`)}
        ${o(chuoi, "ngày liên tục", `${(S.ngay || []).length} ngày đã học`)}${D.cards.length ? o(`${S.the.thuoc.length}/${D.cards.length}`, "thẻ đã thuộc", "tab Ôn thi") : ""}
        ${meoTong ? o(`${namTong}/${meoTong}`, "ý trọng tâm đã nắm", "Lý thuyết › Trọng tâm") : ""}</div>
      ${veBxh()}${veGanCo()}${veHaySai()}${veNhiet()}<div class="tq-hai">${veDiem()}${veHuy()}</div>
      <section class="giay tq-khoi"><h2>Kết quả theo chương</h2><p class="nho">Thanh tiến độ cho biết phần câu đã làm. Tỉ lệ đúng tính trên các câu đã trả lời. ${MON.id === "tctt" ? "Tính cả các bộ đề. " : ""}Bấm một chương để luyện.</p>
        <div class="tq-ds">${cot}</div></section>
      <section class="giay tq-khoi"><h2>Các môn</h2><div class="tq-mon">
        ${DS_MON.map((x) => x.id === MON.id
          ? `<button class="tq-mon-o dang" data-tab="${MON.chiTN ? "tn" : "ly"}"><b>${esc(x.ten)}</b><span>Đang học · ${D.chapters.length} chương · ${tong} câu${D.cards.length ? " · " + D.cards.length + " thẻ" : ""}</span></button>`
          : `<a class="tq-mon-o" href="${x.url}"><b>${esc(x.ten)}</b><span>${esc(x.mo)} · tiến độ riêng</span></a>`).join("")}
        <div class="tq-mon-o them"><b>+ Môn mới</b><span>Gửi file đề cương / trắc nghiệm của môn khác để thêm vào đây.</span></div></div></section></div>`;
  }
  function veBxh() { // khung bảng xếp hạng; dongbo.js đổ dữ liệu vào .bxh-ds sau mỗi lần vẽ
    return `<section class="giay tq-khoi tq-bxh" id="bxh"><div class="bxh-dau"><div><h2>Bảng xếp hạng</h2></div></div>
      <div class="bxh-buc" aria-hidden="true"></div>
      <ol class="bxh-ds"><li class="bxh-trong">${/^https?:$/.test(location.protocol) ? "Đang tải bảng xếp hạng…" : "Bảng xếp hạng chỉ xem được trên bản online."}</li></ol>
      <div class="bxh-chan"></div></section>`;
  }
  function veGanCo() { // Tổng quan: thẻ ôn lại các câu đã gắn cờ
    const ds = coLay().quiz.filter(coCo); if (!ds.length) return "";
    return `<section class="giay tq-khoi tq-hs tq-co"><div class="hs-dau"><div><h2>Câu đã gắn cờ</h2><p class="nho">${ds.length} câu bạn đã bấm “Xem lại sau”, gom từ mọi chương.</p></div>
      <button class="nut dam" data-on-co>Ôn ${ds.length} câu này</button></div><ol class="hs-ds">${ds.slice(0, 8).map((q) =>
        `<li><span class="hs-so">${IC.co}</span><span class="hs-de">${esc(q.q.length > 140 ? q.q.slice(0, 140) + "…" : q.q)}<small>Ch.${esc(q.ch)} · ${esc(tenBo(q.os))}</small></span></li>`).join("")}</ol>${ds.length > 8 ? `<p class="nho">Và ${ds.length - 8} câu khác.</p>` : ""}</section>`;
  }
  function veHaySai() { // Tổng quan: các câu sai từ 2 lần trở lên
    const ds = dsHaySai(); if (!ds.length) return "";
    const dong = ds.slice(0, 8).map((k) => {
      const [set, ch, idx] = k.split("|"), c = D.chapters.find((y) => y.id === ch), x = S.saiDem[k];
      const q = c && SETS.some((y) => y.id === set) ? quizOf(c, set).find((y) => String(y.idx) === idx) : null; if (!q) return "";
      return `<li><span class="hs-so">${x.s}×</span><span class="hs-de">${esc(q.q.length > 140 ? q.q.slice(0, 140) + "…" : q.q)}<small>Ch.${esc(ch)} · ${esc(tenBo(set === "pdf" ? "main" : set))}${x.l ? " · lần gần nhất đã đúng" : ""}</small></span></li>`;
    }).join("");
    return `<section class="giay tq-khoi tq-hs"><div class="hs-dau"><div><h2>Câu hay sai nhất</h2><p class="nho">${ds.length} câu bạn đã làm sai từ 2 lần trở lên. Ôn kỹ trước giờ thi.</p></div>
      <button class="nut dam" data-on-hs>Làm lại ${ds.length} câu này</button></div><ol class="hs-ds">${dong}</ol></section>`;
  }
  function veDemNguoc() { // đếm ngược tới ngày thi (S.ngayThi, mặc định 19/12/2026)
    const nt = S.ngayThi || MON.ngayThi;
    if (!nt) return `<div class="dem-nguoc"><span>Chưa đặt ngày thi môn ${esc(MON.ten)}<small>Đặt ngày để web nhắc số câu cần làm mỗi ngày.</small></span><label class="dn-doi">Đặt ngày thi<input type="date" id="ngay-thi"></label></div>`;
    const [y, m, d] = nt.split("-").map(Number);
    const hom = new Date(); hom.setHours(0, 0, 0, 0);
    const con = Math.round((new Date(y, m - 1, d) - hom) / 86400000);
    if (con < 0) return "";
    const tong = tk_tongChua();
    const loi = con === 0 ? "Hôm nay thi. Bình tĩnh, đọc kỹ đề!" : con === 1 ? "Mai thi. Ôn câu sai và trọng tâm, ngủ sớm." :
      `Mỗi ngày nên làm khoảng <b>${Math.ceil(tong / con)}</b> câu để kịp lượt hết đề cương.`;
    return `<div class="dem-nguoc"><span class="dn-so">${con === 0 ? "Hôm nay" : con}</span><span>${con === 0 ? "" : "ngày nữa thi"} · ${d}/${m}<small>${loi}</small></span>
      <button class="nut dn-th" data-on-th>Thi thử tổng hợp 60 câu</button><label class="dn-doi">Đổi ngày<input type="date" id="ngay-thi" value="${nt}"></label></div>`;
  }
  const tk_tongChua = () => D.chapters.reduce((a, c) => { const x = thongKeChuong(c); return a + Math.max(0, x.tong - x.lam); }, 0);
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

  /* ---------------- HOẠT ĐỘNG, LỊCH SỬ ĐIỂM, HUY HIỆU ---------------- */
  function hoatDong(n = 1) { // ghi nhận một thao tác học (trả lời, lật thẻ đã thuộc, nắm ý...)
    const d = homNay(); S.dem = S.dem || {}; S.dem[d] = (S.dem[d] || 0) + n;
    if (!(S.ngay || []).includes(d)) S.ngay = (S.ngay || []).concat(d).slice(-400);
    kiemHuyHieu();
  }
  function ghiLuot(b) { // lưu điểm một lượt đã nộp
    const d = demDiem(b); if (!d.cham) return;
    S.lichSu = (S.lichSu || []).concat({ t: Date.now(), c: chap().id, s: S.set, k: b.kieu, dung: d.dung, n: d.cham, d: Math.round((d.dung / d.cham) * 100) / 10 }).slice(-200);
    kiemHuyHieu();
  }
  const tongLam = () => D.chapters.reduce((a, c) => a + thongKeChuong(c).lam, 0);
  const HUY = [
    { id: "dau", ten: "Khởi động", mo: "Làm câu đầu tiên", hinh: "M12 3l2.5 6 6.5.5-5 4.3 1.6 6.2L12 16.6 6.4 20l1.6-6.2-5-4.3 6.5-.5z", mau: "#2563eb", tien: () => [Math.min(tongLam(), 1), 1] },
    { id: "c100", ten: "Chăm chỉ", mo: "Làm 100 câu", hinh: "M4 20V10M10 20V4M16 20v-8M22 20H2", mau: "#0891b2", tien: () => [Math.min(tongLam(), 100), 100] },
    { id: "c500", ten: "Bền bỉ", mo: "Làm 500 câu", hinh: "M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z", mau: "#7c3aed", tien: () => [Math.min(tongLam(), 500), 500] },
    { id: "n3", ten: "Lửa nhỏ", mo: "Học 3 ngày liên tục", hinh: "M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z", mau: "#ea580c", tien: () => [Math.min(chuoiNgay(), 3), 3] },
    { id: "n7", ten: "Lửa bền", mo: "Học 7 ngày liên tục", hinh: "M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7zM12 22c-2 0-3-1.5-3-3.5S11 15 12 13c1 2 3 3.5 3 5.5S14 22 12 22z", mau: "#dc2626", tien: () => [Math.min(chuoiNgay(), 7), 7] },
    { id: "tron", ten: "Phủ sóng", mo: "Làm câu ở đủ 8 chương", hinh: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2c3 3 4 6.5 4 10s-1 7-4 10c-3-3-4-6.5-4-10s1-7 4-10z", mau: "#0d9488", tien: () => [D.chapters.filter((c) => thongKeChuong(c).lam).length, D.chapters.length] },
    { id: "d10", ten: "Điểm 10", mo: "Đạt 10 điểm một lượt (từ 10 câu)", hinh: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9 18h6", mau: "#ca8a04", tien: () => [(S.lichSu || []).some((x) => x.d === 10 && x.n >= 10) ? 1 : 0, 1] },
    { id: "thi8", ten: "Sẵn sàng thi", mo: "Thi thử đạt từ 8 điểm", hinh: "M9 12l2 2 4-4M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z", mau: "#16a34a", tien: () => [(S.lichSu || []).some((x) => x.k === "thi" && x.d >= 8) ? 1 : 0, 1] },
    { id: "the50", ten: "Trí nhớ tốt", mo: "Thuộc 50 thẻ ôn thi", hinh: "M4 6h12v14H4zM8 2h12v14", mau: "#db2777", tien: () => [Math.min(S.the.thuoc.length, 50), 50] },
    { id: "nam", ten: "Nắm chắc", mo: "Nắm hết ý trọng tâm một chương", hinh: "M12 2a7 7 0 0 0-4 12.7V18h8v-3.3A7 7 0 0 0 12 2zM9 21h6", mau: "#4f46e5",
      tien: () => { const M = window.MEO ? window.MEO.chuong : {}; const tot = Math.max(0, ...D.chapters.map((c) => M[c.id] ? (S.nam[c.id] || []).length / M[c.id].diem.length : 0)); return [Math.round(tot * 100), 100]; } },
  ];
  function kiemHuyHieu() {
    S.huy = S.huy || {}; const moi = [];
    for (const h of HUY) { const [a, b] = h.tien(); if (a >= b && !S.huy[h.id]) { S.huy[h.id] = homNay(); moi.push(h); } }
    if (moi.length) setTimeout(() => moi.forEach((h, i) => setTimeout(() => thongBaoHuy(h), i * 1400)), 400);
  }
  function thongBaoHuy(h) {
    const t = document.createElement("div"); t.className = "huy-bao"; t.setAttribute("role", "status");
    t.innerHTML = `<span class="huy-o" style="--h:${h.mau}">${IC_HUY(h.hinh)}</span><span><b>Mở khóa huy hiệu: ${esc(h.ten)}</b><small>${esc(h.mo)}</small></span>`;
    document.body.appendChild(t); AM("thuoc");
    const r = t.getBoundingClientRect(); phaoGiay(r.left + 40, r.top + r.height / 2, 30, 1.6);
    setTimeout(() => t.classList.add("di"), 3200); setTimeout(() => t.remove(), 3800);
  }
  function veHuy() {
    const co = HUY.filter((h) => (S.huy || {})[h.id]).length;
    return `<section class="giay tq-khoi"><h2>Huy hiệu</h2><p class="nho">Đã mở ${co}/${HUY.length}. Rê chuột hoặc chạm vào huy hiệu để xem điều kiện.</p><div class="huy-luoi">${HUY.map((h) => {
      const [a, b] = h.tien(), mo = !!(S.huy || {})[h.id];
      return `<div class="huy${mo ? " mo" : ""}" tabindex="0" style="--h:${h.mau}" data-goi="${esc(h.ten)}: ${esc(h.mo)}${mo ? " · đạt " + esc(S.huy[h.id].split("-").reverse().join("/")) : ` · ${a}/${b}`}">
        <span class="huy-o">${IC_HUY(h.hinh)}</span><b>${esc(h.ten)}</b>
        ${mo ? `<small>Đã đạt</small>` : `<span class="huy-tien"><i style="--p:${Math.min(1, a / b)}"></i></span><small>${a}/${b}</small>`}</div>`;
    }).join("")}</div></section>`;
  }
  function veNhiet() { // lịch các ngày học (18 tuần gần nhất), đậm = nhiều thao tác
    const dem = S.dem || {}, ngay = new Set(S.ngay || []), TUAN = 18;
    const k = (x) => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
    const hom = new Date(); hom.setHours(0, 0, 0, 0);
    const dau = new Date(hom); dau.setDate(dau.getDate() - ((hom.getDay() + 6) % 7) - (TUAN - 1) * 7); // thứ Hai đầu tiên
    const muc = (n) => (n === 0 ? 0 : n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : 4);
    let o = "", thang = "", tong = 0, soNgay = 0;
    for (let w = 0; w < TUAN; w++) {
      const d0 = new Date(dau); d0.setDate(d0.getDate() + w * 7);
      if (d0.getDate() <= 7) thang += `<span style="grid-column:${w + 1}">Th${d0.getMonth() + 1}</span>`;
      for (let r = 0; r < 7; r++) {
        const d = new Date(d0); d.setDate(d.getDate() + r); if (d > hom) continue;
        const kk = k(d), n = dem[kk] || (ngay.has(kk) ? 1 : 0); tong += n; if (n) soNgay++;
        o += `<i class="m${muc(n)}" style="grid-column:${w + 1};grid-row:${r + 1}" tabindex="-1" data-goi="${d.getDate()}/${d.getMonth() + 1}: ${n ? n + " thao tác" : "chưa học"}"></i>`;
      }
    }
    return `<section class="giay tq-khoi"><h2>Lịch học</h2><p class="nho">${soNgay} ngày có học trong 18 tuần qua · ${tong} thao tác (trả lời câu, thuộc thẻ, nắm ý).</p>
      <div class="nhiet-khung"><div class="nhiet-thu"><span style="grid-row:1">T2</span><span style="grid-row:3">T4</span><span style="grid-row:5">T6</span><span style="grid-row:7">CN</span></div>
      <div><div class="nhiet-thang">${thang}</div><div class="nhiet" role="img" aria-label="Lịch học 18 tuần: ${soNgay} ngày có học">${o}</div></div></div>
      <div class="nhiet-cg"><span>Ít</span><i class="m0"></i><i class="m1"></i><i class="m2"></i><i class="m3"></i><i class="m4"></i><span>Nhiều</span></div></section>`;
  }
  function veDiem() { // biểu đồ điểm các lượt gần đây (một chuỗi, trục 0–10)
    const L = (S.lichSu || []).slice(-20);
    if (!L.length) return `<section class="giay tq-khoi"><h2>Điểm các lượt gần đây</h2><p class="trong" style="margin-top:10px">Hoàn thành một lượt luyện tập hoặc thi thử (bấm "Kết thúc" / "Nộp bài") để thấy biểu đồ điểm.</p></section>`;
    const W = 640, H = 220, l = 34, r = 14, t = 14, bt = 30, pw = W - l - r, ph = H - t - bt;
    const x = (i) => l + (L.length === 1 ? pw / 2 : (i * pw) / (L.length - 1)), y = (v) => t + ph - (v / 10) * ph;
    const luoi = [0, 5, 10].map((v) => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" class="bd-luoi"/><text x="${l - 8}" y="${y(v) + 4}" class="bd-truc" text-anchor="end">${v}</text>`).join("");
    const duong = L.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.d).toFixed(1)}`).join(" ");
    const ngayS = (p) => { const d = new Date(p.t); return d.getDate() + "/" + (d.getMonth() + 1); };
    const diem = L.map((p, i) => `<g class="bd-o" tabindex="0" data-goi="${p.c === "TH" ? "Tổng hợp" : p.c === "TL" ? "Đề leak" : p.c === "HS" ? "Câu hay sai" : p.c === "CO" ? "Câu gắn cờ" : "Ch." + esc(p.c)} · ${p.k === "thi" ? "Thi thử" : "Luyện tập"} · ${ngayS(p)}: ${String(p.d).replace(".", ",")} điểm (${p.dung}/${p.n} câu)">
      <rect x="${x(i) - 14}" y="${t}" width="28" height="${ph}" fill="transparent"/><circle cx="${x(i)}" cy="${y(p.d)}" r="5" class="${p.k === "thi" ? "thi" : ""}"/></g>`).join("");
    const nhan = L.map((p, i) => (i === 0 || i === L.length - 1 || L.length <= 8) ? `<text x="${x(i)}" y="${H - 8}" class="bd-truc" text-anchor="middle">${ngayS(p)}</text>` : "").join("");
    const cuoi = L[L.length - 1], tb = L.reduce((a, p) => a + p.d, 0) / L.length;
    return `<section class="giay tq-khoi"><h2>Điểm các lượt gần đây</h2>
      <p class="nho">${L.length} lượt gần nhất · trung bình ${tb.toFixed(1).replace(".", ",")} · lượt mới nhất ${String(cuoi.d).replace(".", ",")} điểm. Chấm tròn đặc: thi thử, rỗng: luyện tập.</p>
      <svg class="bd" viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ điểm ${L.length} lượt gần nhất, trung bình ${tb.toFixed(1)}">${luoi}
        <path d="${duong} L${x(L.length - 1)} ${y(0)} L${x(0)} ${y(0)}Z" class="bd-nen"/><path d="${duong}" class="bd-duong"/>${diem}${nhan}</svg>
      <details class="bd-bang"><summary>Xem dạng bảng</summary><table><thead><tr><th>Ngày</th><th>Chương</th><th>Chế độ</th><th>Đúng</th><th>Điểm</th></tr></thead><tbody>
        ${L.slice().reverse().map((p) => `<tr><td>${ngayS(p)}</td><td>${p.c === "TH" ? "Tổng hợp" : p.c === "TL" ? "Đề leak" : p.c === "HS" ? "Câu hay sai" : p.c === "CO" ? "Câu gắn cờ" : esc(p.c)}</td><td>${p.k === "thi" ? "Thi thử" : "Luyện tập"}</td><td>${p.dung}/${p.n}</td><td>${String(p.d).replace(".", ",")}</td></tr>`).join("")}</tbody></table></details></section>`;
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
        <span class="tt-so">${i + 1}</span><span><b class="tt-t">${esc(t)}</b><span class="tt-g">${dam(g)}</span></span><i class="tt-ok" aria-hidden="true">${IC.dung}</i></button></li>`).join("");
    const meo = M.meo.map(([t, g], i) => `<div class="meo-o" style="--m:var(--m${i % 8})"><p class="meo-t">${esc(t)}</p><p>${dam(g)}</p></div>`).join("");
    const bay = M.bay.map((t) => `<li>${dam(t)}</li>`).join("");
    const so = (M.so || []).map((b) => `<div class="bang-so"><h3>${esc(b.ten)}</h3><div class="cuon"><table>
        <thead><tr>${b.cot.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead>
        <tbody>${b.dong.map((r) => `<tr>${r.map((x, k) => k ? `<td>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`).join("")}</tr>`).join("")}</tbody></table></div></div>`).join("");
    const chung = (window.MEO.chung || []).map(([t, g]) => `<li><b>${esc(t)}.</b> ${dam(g)}</li>`).join("");
    return `<div class="tt">
      <section class="bia tt-bia"><div><span class="ten-bo">Chương ${esc(c.id)} · Trọng tâm</span><h2>${esc(tenC(c))}</h2><p>${esc(M.tom)}</p></div>
        <div class="tt-tien" style="--p:${n ? nam.size / n : 0}"><b>${nam.size}/${n}</b><span>ý đã nắm</span><i style="--p:${n ? nam.size / n : 0}"></i></div></section>
      <section class="giay tt-khoi"><h2>${IC.sao} Điểm quan trọng nhất cần nhớ</h2><p class="nho" style="margin:0 0 12px">Bấm vào một ý khi bạn đã tự nhắc lại được nó mà không cần nhìn.</p><ol class="tt-ds">${diem}</ol></section>
      <section class="giay tt-khoi"><h2>${IC.den} Mẹo ghi nhớ</h2><div class="meo-luoi">${meo}</div></section>
      ${so ? `<section class="giay tt-khoi"><h2>${IC.can} Bảng so sánh dễ nhầm</h2>${so}</section>` : ""}
      <section class="giay tt-khoi tt-bay"><h2>${IC.canh} Bẫy hay gặp khi làm trắc nghiệm</h2><ul>${bay}</ul></section>
      <div class="hang tt-di"><button class="nut dam" data-viec="sang-tn">Luyện trắc nghiệm chương ${esc(c.id)}</button><button class="nut" data-view="sodo">Xem sơ đồ tư duy</button></div>
      <details class="giay tt-khoi tt-chung"><summary>${IC.sach} Cách học hiệu quả (áp dụng cho mọi chương)</summary><ol>${chung}</ol></details>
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
    const c = chap(), qs = QS().filter(trongDs), cham = qs.filter(chamDuoc).length, b = bai();
    const soCau = soChon() === "het" ? cham : Math.min(cham, +soChon());
    const phut = S.chon.phut[K()] || soCau, tt = demTrangThai();
    if (S.chon.kieu === "sua" && !tt.sai) S.chon.kieu = S.chap === -1 ? "thi" : "luyen";
    if (S.chap === -1 && S.chon.kieu === "luyen") S.chon.kieu = "thi";
    const kieu = S.chon.kieu;
    const bo = `<div class="loc" aria-label="Bộ đề">${SETS.map((x) => {
      const n = quizOf(c, x.id).length;
      return `<button class="nut" data-bo="${x.id}" aria-pressed="${x.id === S.set}" ${n ? "" : "disabled"}>${esc(x.name)} (${n})</button>`;
    }).join("")}</div>`;
    const dang = b && !b.xong ? `<button type="button" class="nut" data-viec="tiep-tuc">Tiếp tục bài đang làm (${daLam(b)}/${b.ds.length})</button>` : "";
    const cu = (b && b.xong ? `<button type="button" class="nut" data-viec="xem-kq">Xem kết quả lần trước</button>` : "")
      + `<button type="button" class="nut nut-dap" data-viec="xem-dap">Xem nhanh đáp án</button>`;
    if (laCo() && !qs.length) return `${hangChuong()}<section class="giay trong"><p>Chưa có câu nào gắn cờ. Khi làm bài, bấm "Xem lại sau" (phím F) để gắn cờ câu đó.</p>${b ? `<div class="hang">${dang}${b.xong ? `<button type="button" class="nut" data-viec="xem-kq">Xem kết quả lần trước</button>` : ""}</div>` : ""}</section>`;
    return `${hangChuong()}${laTH() ? "" : bo}
      <div class="mo-dau">
        <div class="bia" data-set="${esc(S.set)}"><span class="ten-bo">${laCo() ? "Các câu bạn đã bấm “Xem lại sau”, gom từ mọi chương và mọi bộ đề" : laHS() ? "Các câu bạn đã làm sai từ 2 lần trở lên, câu sai nhiều nhất lên đầu" : laTL() ? "Nguyên bộ Đề leak của 8 chương · gồm cả câu trùng với đề cương" : laTH() ? "Đề trộn từ cả 8 chương · không lặp câu trùng giữa hai bộ đề" : `Chương ${esc(c.id)} · ${esc(tenBo())}`}</span>
          <h1>${esc(tenC(c))}</h1><span class="so">${qs.length} câu · ${cham} câu chấm điểm</span></div>
        <form class="giay chon" id="chon"><h2>Bạn muốn làm thế nào?</h2>
          <div class="che-do">
            <label ${S.chap === -1 ? "hidden" : ""}><input type="radio" name="kieu" value="luyen" ${kieu === "luyen" ? "checked" : ""}><span><b>Luyện tập</b><small>Chọn xong hiện ngay đáp án và lời giải. Gồm cả câu tự luận ngắn, mệnh đề ghi nhớ.</small></span></label>
            <label class="${tt.sai ? "" : "tat"}"><input type="radio" name="kieu" value="sua" ${kieu === "sua" ? "checked" : ""} ${tt.sai ? "" : "disabled"}><span><b>Chữa câu sai (${tt.sai})</b><small>${tt.sai
              ? `Làm lại những câu bạn làm sai ở lần gần nhất mà chưa chữa lại${laTH() ? " (gom từ mọi chương)" : ""}. Làm đúng thì câu đó được gỡ khỏi danh sách.`
              : "Chưa có câu sai nào cần chữa. Câu bạn làm sai sẽ hiện ở đây."}</small></span></label>
            <label><input type="radio" name="kieu" value="thi" ${kieu === "thi" ? "checked" : ""}><span><b>Thi thử</b><small>Chọn số câu (mini test đến 60 câu/60 phút), ưu tiên câu sai, đồng hồ chạy như phòng thi, nộp bài mới xem đáp án.</small></span></label>
          </div>
          <div class="tuy">
            <label><input type="checkbox" name="xaoCau" ${S.chon.xaoCau ? "checked" : ""}> Xáo trộn thứ tự câu hỏi</label>
            <label><input type="checkbox" name="xaoDap" ${S.chon.xaoDap ? "checked" : ""}> Xáo trộn thứ tự đáp án</label>
          </div>
          <fieldset class="o-thi" id="o-thi" ${S.chon.kieu === "thi" ? "" : "hidden"}><legend>Đề thi thử</legend>
            <div class="so-cau">${[["15", "Mini test", "15 câu · 15 phút"], ["30", "Vừa", "30 câu · 30 phút"], ["60", "Như thi thật", "60 câu · 60 phút"], ["het", "Cả chương", `${cham} câu · ${cham} phút`]].filter(([v]) => !(laTH() && v === "het")).map(([v, t, m]) =>
              `<label><input type="radio" name="so" value="${v}" ${soChon() === v ? "checked" : ""} ${v !== "het" && +v > cham ? "disabled" : ""}><span><b>${t}</b><small>${m}</small></span></label>`).join("")}</div>
            <label class="uu"><input type="checkbox" name="uuTien" ${S.chon.uuTien !== false ? "checked" : ""}> Ưu tiên câu từng làm sai, rồi tới câu chưa làm
              <small>Hiện có ${tt.sai} câu sai · ${tt.chua} câu chưa làm · ${tt.dung} câu đã đúng</small></label>
            <label>Thời gian <input type="number" name="phut" min="1" max="300" value="${phut}"> phút</label>
            <p class="nho">Đồng hồ chạy liên tục như phòng thi, kể cả khi bạn rời trang hay đóng máy. Hết giờ, bài tự nộp.</p>
          </fieldset>
          <div class="hang"><button class="nut dam" type="submit">${kieu === "sua" ? "Bắt đầu chữa câu sai" : b ? "Bắt đầu lượt mới" : "Bắt đầu"}</button>${dang}${cu}</div>
          <p class="nho">Bài làm tự lưu trên máy này.</p>
        </form>
      </div>`;
  }
  function soChon() { return laTH() ? S.chon.soTH || "60" : S.chon.so || "60"; }
  function trangThaiCau() { // qi -> 1 đúng / 0 sai ở lần làm gần nhất; không có = chưa làm
    const b = bai(), qs = QS(); let m;
    if (laTH()) { m = {}; qs.forEach((q, i) => { const x = ((S.kq || {})[q.ch + "|" + q.os] || {})[q.oi]; if (x !== undefined) m[i] = x; }); }
    else m = Object.assign({}, (S.kq || {})[K()]);
    if (b && (b.kieu === "luyen" || b.xong)) for (const qi in b.tl) { const q = qs[qi]; if (q && chamDuoc(q) && b.tl[qi] !== "R") m[qi] = dungKhong(q, b.tl[qi]) ? 1 : 0; }
    return m;
  }
  function demTrangThai() {
    const m = trangThaiCau(), qs = QS(); let sai = 0, chua = 0, dung = 0;
    qs.forEach((q, i) => { if (!chamDuoc(q) || !trongDs(q)) return; m[i] === 0 ? sai++ : m[i] === 1 ? dung++ : chua++; });
    return { sai, chua, dung };
  }
  function luuKq(m) { // ghi trạng thái đúng/sai; câu của đề tổng hợp ghi ngược về chương gốc
    S.kq = S.kq || {};
    if (!laTH()) { S.kq[K()] = m; return; }
    const qs = QS(); for (const i in m) { const q = qs[i]; if (!q) continue; const k = q.ch + "|" + q.os; (S.kq[k] = S.kq[k] || {})[q.oi] = m[i]; }
  }
  function kqTheoChuong(b) {
    const qs = QS(), g = {};
    b.ds.forEach((qi) => { const q = qs[qi], x = (g[q.ch] = g[q.ch] || { n: 0, d: 0 }); x.n++; if (b.tl[qi] && dungKhong(q, b.tl[qi])) x.d++; });
    return `<section class="giay tq-khoi kq-ch"><h2>Kết quả theo chương</h2><div class="kq-ch-luoi">${D.chapters.filter((c) => g[c.id]).map((c) => { const x = g[c.id];
      return `<div><b>Chương ${esc(c.id)}</b><span>${x.d}/${x.n} đúng</span><i style="--p:${x.d / x.n}"></i></div>`; }).join("")}</div></section>`;
  }
  function batDau(ds) {
    if (laCo() && !ds) { // lượt mới: lưu kết quả lượt cũ rồi lấy lại đúng các câu đang gắn cờ
      if (bai()) { luuKq(trangThaiCau()); delete S.bai[K()]; }
      if (!coLay().soCo) { S.man = "dau"; ve(); scrollTo(0, 0); return; }
    }
    const qs = QS(); let kieu = ds ? "luyen" : S.chon.kieu;
    const m = trangThaiCau(); luuKq(m); // giữ kết quả lượt cũ trước khi thay
    if (!ds && kieu === "sua") { ds = qs.map((_, i) => i).filter((i) => m[i] === 0); kieu = "luyen"; }
    if (!ds) {
      ds = qs.map((_, i) => i);
      if (kieu === "thi") {
        ds = ds.filter((i) => chamDuoc(qs[i]));
        const n = soChon() === "het" ? ds.length : Math.min(ds.length, +soChon());
        const chon = S.chon.uuTien !== false
          ? [...tron(ds.filter((i) => m[i] === 0)), ...tron(ds.filter((i) => m[i] === undefined)), ...tron(ds.filter((i) => m[i] === 1))]
          : tron(ds);
        ds = chon.slice(0, n);
        ds = S.chon.xaoCau ? tron(ds) : ds.sort((a, b) => a - b);
      } else if (S.chon.xaoCau) ds = tron(ds);
    }
    const t = {};
    if (S.chon.xaoDap) ds.forEach((i) => { const q = qs[i]; if (q.opts.length > 1 && !q.tf) t[i] = tron(q.opts.map((_, k) => k)); });
    const phut = S.chon.phut[K()] || ds.length;
    kyLucMoi = null;
    const cu = bai(); if (cu && !cu.xong && Object.keys(cu.tl).length) luuKq(trangThaiCau()); // lượt cũ chưa nộp: giữ kết quả các câu đã làm
    S.bai[K()] = { kieu, ds, keys: laCo() ? coLay().keys : undefined, tron: t, tl: {}, co: {}, i: 0, xong: false, conLai: kieu === "thi" ? phut * 60 : null, het: kieu === "thi" ? Date.now() + phut * 60000 : null };
    S.man = "lam"; tam = new Set(); anhMo = null; tienCu = 0; AM("mo"); ve(); scrollTo(0, 0);
  }

  /* ---------------- chọn tông nền: Tối / sáng Ngà, Trà, Sương, Trắng ---------------- */
  const TONG = [["toi", "Tối", "#0f1b30", "học đêm"], // đã bỏ Ngà / Trà / Sương (khác nhau quá ít); ai từng chọn sẽ về Trắng
    ["ngoc", "Ngọc", "linear-gradient(rgba(255,255,255,.3) 1px,transparent 1px) 0 0/6px 6px,linear-gradient(90deg,rgba(255,255,255,.3) 1px,transparent 1px) 0 0/6px 6px,linear-gradient(135deg,#2dd4bf,#0d9488 55%,#115e59)", "ngọc đậm, kẻ ô"], ["trang", "Trắng", "#f4f7fc", "sáng nhất"]];
  function tongHienTai() { const r = document.documentElement; return r.dataset.theme === "dark" ? "toi" : (r.dataset.tone || "trang"); }
  function datTong(t) {
    const r = document.documentElement;
    r.dataset.theme = t === "toi" ? "dark" : "light";
    if (t !== "toi") { if (t === "trang") delete r.dataset.tone; else r.dataset.tone = t; }
    try { localStorage.setItem("tctt_nen", r.dataset.theme); if (t !== "toi") localStorage.setItem("tctt_tone", t); } catch {}
  }
  /* ---------- giao diện: Glass (kinh, mặc định) / Pixel / Lagoon (oli, kẻ ô xanh ngọc) / Paper Cut (cat, chữ cắt dán) ---------- */
  const GIAO = [["kinh", "Glass", "linear-gradient(135deg,#60a5fa,#4f46e5)", "trong, nổi khối"], ["pixel", "Pixel", "repeating-conic-gradient(#ffd23f 0 25%,#ff5fa2 0 50%) 0 0/10px 10px", "8-bit nhí nhảnh"],
    ["oli", "Lagoon", "linear-gradient(#0d948866 1px,transparent 1px) 0 0/6px 6px,linear-gradient(90deg,#0d948866 1px,#fffdf6 1px) 0 0/6px 6px", "kẻ ô, xanh ngọc"],
    ["cat", "Paper Cut", "radial-gradient(circle at 70% 30%,#fbe9b9 0 28%,transparent 29%),#1b1fc7", "chữ cắt dán, xanh dương"]];
  const giaoHienTai = () => document.documentElement.dataset.giao || "kinh";
  function datGiao(g) {
    const r = document.documentElement;
    if (g === "pixel") {
      r.dataset.giao = "pixel";
      if (!document.querySelector('link[href^="pixel-fonts.css"]')) document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="pixel-fonts.css">');
    } else if (g === "oli") r.dataset.giao = "oli";
    else if (g === "cat") {
      r.dataset.giao = "cat";
      if (!document.querySelector('link[href^="cat-fonts.css"]')) document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="cat-fonts.css">');
    }
    else delete r.dataset.giao;
    window.IC_GIAO && window.IC_GIAO(g);
    try { localStorage.setItem("tctt_giao", g); } catch {}
  }
  function moTong() {
    let m = $("#menu-tong");
    if (m) { m.remove(); return; }
    m = document.createElement("div"); m.id = "menu-tong"; m.className = "menu-tong giay"; m.setAttribute("role", "menu");
    const hien = tongHienTai();
    const gh = giaoHienTai();
    m.innerHTML = `<b>Giao diện</b>` + GIAO.map(([id, ten, mau, mo]) => `<button role="menuitemradio" aria-checked="${id === gh}" data-giao-chon="${id}"><i style="background:${mau}"></i>${ten}<small>${mo}</small></button>`).join("") +
      `<b>Tông nền</b>` + TONG.map(([id, ten, mau, mo]) => `<button role="menuitemradio" aria-checked="${id === hien}" data-tong="${id}"><i style="background:${mau}"></i>${ten}<small>${mo}</small></button>`).join("");
    const r = $("#nut-nen").getBoundingClientRect();
    m.style.top = r.bottom + 8 + "px"; m.style.right = Math.max(8, innerWidth - r.right) + "px";
    document.body.append(m); m.querySelector('[aria-checked="true"]')?.focus();
    const dong = (e) => { if (!m.contains(e.target) && !e.target.closest("#nut-nen")) { m.remove(); removeEventListener("pointerdown", dong, true); } };
    addEventListener("pointerdown", dong, true);
    m.addEventListener("keydown", (e) => { if (e.key === "Escape") { m.remove(); $("#nut-nen").focus(); } });
    m.addEventListener("click", (e) => {
      const g = e.target.closest("[data-giao-chon]"), t = e.target.closest("[data-tong]"); if (!t && !g) return;
      if (g) { datGiao(g.dataset.giaoChon); AM("lat"); } else datTong(t.dataset.tong);
      m.remove(); removeEventListener("pointerdown", dong, true); veLai();
    });
  }

  /* ---------------- TRẮC NGHIỆM: xem nhanh đáp án (ôn lướt trước giờ thi) ---------------- */
  function veDapAn() {
    const c = chap(), qs = QS(), m = trangThaiCau();
    let ds = qs.map((q, i) => i).filter((i) => qs[i].ans && qs[i].ans.length || qs[i].open || qs[i].memo).filter((i) => trongDs(qs[i]));
    const soSai = ds.filter((i) => m[i] === 0).length;
    if (S.dapSai) ds = ds.filter((i) => m[i] === 0);
    const dong = (i) => {
      const q = qs[i], dung = new Set(q.ans || []);
      const dap = q.open || q.memo ? `<p class="dn-a">${esc(q.note || "")}</p>`
        : S.dapDu !== false ? `<ul class="dn-o">${q.opts.map((o) => `<li class="${dung.has(o[0]) ? "d" : ""}"><b>${esc(o[0] === "Đ" ? "Đúng" : o[0] === "S" ? "Sai" : o[0])}</b> ${esc(o[1] || "")}</li>`).join("")}</ul>`
        : `<p class="dn-a">${q.ans.map((k) => { const o = q.opts.find((x) => x[0] === k); return `<b>${esc(k === "Đ" ? "Đúng" : k === "S" ? "Sai" : k)}</b> ${esc(o && !q.tf ? o[1] : "")}`; }).join("<br>")}</p>`;
      const nhan = [q.ch ? "Ch." + q.ch : "", m[i] === 0 ? "bạn từng sai" : "", q.aiAns ? "trợ lý chọn" : "", (window.GIAI || {})[(q.os || S.set) + "|" + (q.ch || c.id) + "|" + q.idx]?.nghi ? "cần kiểm tra" : ""].filter(Boolean);
      return `<li class="dn${m[i] === 0 ? " sai" : ""}"><p class="dn-q"><span class="dn-n">${esc(q.n)}</span>${esc(q.q)}${nhan.length ? ` <small>${nhan.map(esc).join(" · ")}</small>` : ""}</p>${dap}</li>`;
    };
    return `${hangChuong()}<div class="dap-an">
      <section class="bia dn-bia"><span class="ten-bo">${laTH() ? tenAo() : `Chương ${esc(c.id)} · ${esc(tenBo())}`}</span><h1>Xem nhanh đáp án</h1>
        <p>${ds.length} câu, đủ các phương án, đáp án đúng tô xanh để lướt lại lần cuối trước giờ thi.</p></section>
      <div class="hang dn-loc"><button class="nut" data-viec="chon-lai">Quay lại</button>
        <button class="nut" data-viec="dap-du" aria-pressed="${S.dapDu === false}">Chỉ hiện đáp án đúng</button>
        <button class="nut" data-viec="dap-sai" aria-pressed="${!!S.dapSai}" ${soSai ? "" : "disabled"}>Chỉ câu tôi từng sai (${soSai})</button>
        <button class="nut" data-viec="in-dap">In / lưu PDF</button></div>
      ${ds.length ? `<ol class="dn-ds giay">${ds.map(dong).join("")}</ol>` : `<p class="giay trong">Không có câu nào.</p>`}</div>`;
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
      <button class="nut dam tiep" data-viec="tiep" ${b.i < n - 1 ? "" : "disabled"}>Câu tiếp</button></div>
      <p class="phim-tat" aria-hidden="true"><kbd>A</kbd>–<kbd>D</kbd> hoặc <kbd>1</kbd>–<kbd>4</kbd> chọn đáp án · <kbd>↑</kbd><kbd>↓</kbd> di chuyển · <kbd>Enter</kbd> chọn / câu tiếp · <kbd>←</kbd><kbd>→</kbd> chuyển câu · <kbd>F</kbd> xem lại sau</p></div>
      <div class="keo-chia" role="separator" aria-orientation="vertical" aria-label="Kéo để đổi độ rộng khung câu hỏi" tabindex="0" title="Kéo để phóng to / thu nhỏ khung câu hỏi · bấm đúp để về mặc định"><i></i></div>
      <aside class="giay ben"><div class="bang">${veBang(b)}</div></aside></div>`;
  }
  function veBang(b) {
    const qs = QS(), lam = daLam(b), hien = b.kieu === "luyen" || b.xong;
    const o = b.ds.map((qi, k) => {
      const q = qs[qi], v = b.tl[qi];
      let c = "";
      if (v) c = !hien || !chamDuoc(q) ? "lam-roi" : dungKhong(q, v) ? "dung" : "sai";
      return `<button class="s ${c}${coCo(q) ? " co" : ""}" data-toi="${k}" ${k === b.i && !b.xong ? 'aria-current="true"' : ""} aria-label="Câu ${esc(q.n)}">${esc(q.n)}</button>`;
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
    let nguon = q.img ? `Đề cương PDF, trang ${q.page}` : q.src || tenBo();
    if (q.ch) nguon = `Chương ${q.ch} · ${nguon}`;
    let cls = "";
    if (hien && chamDuoc(q) && v) cls = dungKhong(q, v) ? " c-dung" : " c-sai";
    const fx = ngucanh === "lam" && vuaChon === qi;
    if (fx && cls) cls += cls === " c-dung" ? " vui" : " buon";
    let h = `<article class="giay cau${cls}${ngucanh === "lam" && huong ? (huong > 0 ? " vao-phai" : " vao-trai") : ""}" id="cau-${qi}" tabindex="-1">
      <div class="cau-dau"><span class="tc">Câu ${esc(q.n)}</span><span class="nguon">${esc(nguon)}</span>${loai ? `<span class="loai">${loai}</span>` : ""}
        ${ngucanh === "lam" ? `<span class="cau-cong-cu"><label class="gat-cau"><input type="checkbox" role="switch" id="tu-chuyen-cau" ${S.chon.tuChuyen ? "checked" : ""}><span aria-hidden="true"></span>Tự chuyển câu</label><button class="nut" data-co="${qi}" aria-pressed="${coCo(q)}" aria-label="Xem lại sau">${IC.co}Xem lại sau</button></span>` : ""}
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
        const vs = viSao(q, b, qi, v);
        if (!q.ans.length) h += `<div class="giai${fx ? " truot" : ""} g-tt"><p class="tg">File gốc không đánh dấu đáp án câu này</p>${ghi}${q.img ? "<p>Bấm \"Ảnh gốc\" để đối chiếu.</p>" : ""}</div>`;
        else if (!v) h += `<div class="giai${fx ? " truot" : ""} g-sai"><p class="tg">Chưa làm. Đáp án ${esc(dap)}</p>${ghi}${vs}</div>`;
        else if (dungKhong(q, v)) h += `<div class="giai${fx ? " truot" : ""}"><p class="tg">Chính xác! Đáp án ${esc(dap)}</p>${ghi}${vs}</div>`;
        else h += `<div class="giai${fx ? " truot" : ""} g-sai"><p class="tg">Chưa đúng, bạn chọn ${esc(ban)}. Đáp án ${esc(dap)}</p>${ghi}${vs}</div>`;
      }
    }
    if (hien || ((q.memo || q.open) && (v || b.xong))) {
      if (q.aiOpts) h += `<p class="ghi-chu-dap ai">${IC.ai}File gốc chỉ có đề${q.aiAns ? "" : " và đáp án"}: phương án ${q.tf ? "Đúng/Sai" : "A–D"} do trợ lý soạn${q.aiAns ? ", đáp án cũng do trợ lý chọn" : ""}. Nên đối chiếu giáo trình.</p>`;
      else if (q.aiAns) h += `<p class="ghi-chu-dap ai">${IC.ai}Đáp án do trợ lý chọn vì file gốc không đánh dấu. Nên đối chiếu giáo trình.</p>`;
      if (q.canh) h += `<p class="ghi-chu-dap canh">${IC.canh}${esc(q.canh)}</p>`;
      if (q.dup && q.dup.some((d) => d.lech)) h += `<p class="ghi-chu-dap canh">${IC.canh}Câu trùng ở bộ khác có đáp án khác: ${q.dup.filter((d) => d.lech).map((d) => esc(tenDup(d))).join("; ")}. Nên kiểm tra lại.</p>`;
    }
    if (q.img && anhMo === qi) h += `<div class="anh-goc"><img src="${q.img}" alt="Ảnh gốc câu ${esc(q.n)}" data-zoom></div>`;
    return h + `</div></article>`;
  }
  /* giải thích vì sao đúng / vì sao sai (giaithich.js, do trợ lý soạn) */
  function viSao(q, b, qi, v) {
    const G = window.GIAI || {}, set = q.os || S.set, ch = q.ch || chap().id;
    let g = G[set + "|" + ch + "|" + q.idx], chiDung = false;
    const kd = (x) => (x.set === "pdf" ? "main" : x.set) + "|" + x.chap + "|" + x.idx; // câu trùng ở bộ khác đã có giải thích -> mượn phần "vì sao đúng"
    if (!g) { const d = (q.dup || []).find((x) => G[kd(x)]); if (d) { g = G[kd(d)]; chiDung = true; } }
    if (!g) return "";
    if (!chiDung && g.y) return `<div class="vi-sao"><p class="vs-tg">Vì sao?</p><ul>${g.y.map((lyDo, i) => `<li><b>Ý (${i + 1})</b> · ${esc(lyDo)}</li>`).join("")}</ul>${g.nghi ? `<p class="vs-nghi">${esc(g.nghi)}</p>` : ""}</div>`;
    const chon = new Set(v ? v.split(",") : []);
    const sai = chiDung ? [] : Object.keys(g.s || {}).filter((k) => q.opts.some((o) => o[0] === k) && !q.ans.includes(k))
      .map((k) => [chuHien(q, b, qi, k), k]).sort((x, y) => x[0].localeCompare(y[0]));
    return `<div class="vi-sao"><p class="vs-tg">Vì sao?</p>
      <p class="vs-d"><b>${esc(q.ans.map((k) => chuHien(q, b, qi, k)).join(", "))} đúng:</b> ${esc(g.d)}</p>
      ${sai.length ? `<ul>${sai.map(([n, k]) => `<li class="${chon.has(k) ? "ban-chon" : ""}"><b>${esc(n)} sai:</b> ${esc(g.s[k])}${chon.has(k) ? " <em>(bạn chọn)</em>" : ""}</li>`).join("")}</ul>` : ""}
      ${g.nghi ? `<p class="vs-nghi">${IC.canh}${esc(g.nghi)}</p>` : ""}
      <small>Giải thích do trợ lý soạn theo kiến thức giáo trình, nên đối chiếu khi có chỗ chưa chắc.</small></div>`;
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
      const moiLam = !b.tl[qi];
      b.tl[qi] = key; if (moiLam) hoatDong();
      if (b.kieu === "luyen" && moiLam && chamDuoc(q)) ghiSai(q, dungKhong(q, key));
      if (b.kieu === "luyen") AM(dungKhong(q, key) ? "dung" : "sai"); else AM("chon");
      if (b.kieu === "luyen") bao(dungKhong(q, key) ? "Chính xác" : "Chưa đúng, đáp án " + q.ans.map((k) => chuHien(q, b, qi, k)).join(", "));
    }
    vuaChon = qi; veLai();
    if (!q.multi) henChuyenCau(b);
  }
  function kiemNhieu(qi) { // chấm câu nhiều đáp án (chế độ luyện tập)
    const b = bai(), q = QS()[qi]; if (!tam.size) return;
    b.tl[qi] = [...tam].sort().join(","); tam = new Set(); hoatDong();
    if (chamDuoc(q)) ghiSai(q, dungKhong(q, b.tl[qi]));
    AM(dungKhong(q, b.tl[qi]) ? "dung" : "sai"); vuaChon = +qi; veLai();
    henChuyenCau(b);
  }
  function henChuyenCau(b) {
    const nut = $("#tu-chuyen-cau");
    if (!nut?.checked || b.i >= b.ds.length - 1) return;
    const i = b.i;
    setTimeout(() => {
      if (nut.isConnected && nut.checked && !b.xong && b.i === i) toiCau(i + 1);
    }, 350);
  }
  function veLai() { const y = scrollY; ve(); scrollTo(0, y); }
  // giaithich.js tải async (không chặn lần vẽ đầu): tải xong mà đang ở màn làm bài/kết quả thì vẽ lại để hiện giải thích
  if (!window.GIAI) addEventListener("load", () => { if (window.GIAI && (S.man === "lam" || S.man === "kq")) veLai(); });
  // phím ↑ ↓: đưa tiêu điểm qua các đáp án của câu đang làm (Enter / phím cách bấm đáp án đó như nút thường)
  let tro = null; // { b, qi, pos } đáp án vừa trỏ tới, để đi tiếp từ đó sau khi vẽ lại
  function troDap(huongTro) {
    const o = [...document.querySelectorAll(".lam .cau .dap button.o:not(:disabled)")]; if (!o.length) return false;
    const b = bai(), qi = b.ds[b.i];
    let p = o.indexOf(document.activeElement);
    if (p < 0) p = tro && tro.b === b && tro.qi === qi ? tro.pos : o.findIndex((x) => x.classList.contains("chon-roi"));
    p = p < 0 ? (huongTro > 0 ? 0 : o.length - 1) : (p + huongTro + o.length) % o.length;
    tro = { b, qi, pos: p };
    o[p].focus({ preventScroll: true }); o[p].scrollIntoView({ block: "nearest" }); AM("tro", p);
    return true;
  }
  function toiCau(k) {
    const b = bai(); if (!b) return;
    const n = Math.max(0, Math.min(b.ds.length - 1, k));
    if (n === b.i) return;
    huong = n > b.i ? 1 : -1; AM("chuyen");
    b.i = n; tam = new Set(); anhMo = null; tro = null; ve();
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
    if (b.kieu !== "luyen") { const qs = QS(); for (const qi in b.tl) { const q = qs[qi]; if (q && chamDuoc(q) && b.tl[qi] !== "R") ghiSai(q, dungKhong(q, b.tl[qi])); } }
    ghiLuot(b); luuKq(trangThaiCau());
    const d = demDiem(b), diem = d.cham ? Math.round((d.dung / d.cham) * 100) / 10 : 0;
    // kỷ lục: điểm cao nhất của chương/bộ đề; lượt quá ngắn (dưới 20 câu, trừ khi chương ít hơn) không tính
    kyLucMoi = null; S.kyLuc = S.kyLuc || {};
    if (d.cham >= Math.min(20, QS().filter(chamDuoc).length)) {
      const cu = S.kyLuc[K()];
      if (!cu || diem > cu.d || (diem === cu.d && d.cham > cu.cham)) {
        if (diem > 0) { kyLucMoi = { k: K(), cu: cu ? cu.d : false }; S.kyLuc[K()] = { d: diem, dung: d.dung, cham: d.cham, t: Date.now() }; }
      }
    }
    soDem = diem; ve(); scrollTo(0, 0); AM("ketQua", diem);
  }
  /* ---------------- TRẮC NGHIỆM: kết quả ---------------- */
  const ngayNgan = (t) => new Date(t).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
  const soVN = (x) => String(x).replace(".", ",");
  function veKyLuc(d) { // dòng kỷ lục ở màn kết quả
    const k = (S.kyLuc || {})[K()];
    if (kyLucMoi && kyLucMoi.k === K() && k) return `<p class="ky-luc moi">${IC.sao || "★"} Kỷ lục mới: ${soVN(k.d)} điểm${kyLucMoi.cu !== false ? ` (cũ ${soVN(kyLucMoi.cu)})` : ""}</p>`;
    if (k) return `<p class="ky-luc">Kỷ lục: ${soVN(k.d)} điểm · ${k.dung}/${k.cham} câu · ${ngayNgan(k.t)}</p>`;
    if (d.cham < Math.min(20, QS().filter(chamDuoc).length)) return `<p class="ky-luc">Lượt dưới 20 câu không tính kỷ lục.</p>`;
    return "";
  }
  function kyLucChuong(c) { // điểm cao nhất của chương trên mọi bộ đề
    let t = null; for (const st of SETS) { const k = (S.kyLuc || {})[c.id + "|" + st.id]; if (k && (!t || k.d > t.d)) t = k; } return t;
  }
  function veKq() {
    const b = bai(), d = demDiem(b), qs = QS(), c = chap();
    const diem = d.cham ? Math.round((d.dung / d.cham) * 100) / 10 : 0;
    const sai = b.ds.filter((qi) => chamDuoc(qs[qi]) && b.tl[qi] && !dungKhong(qs[qi], b.tl[qi]));
    const loc = { het: b.ds, sai, chua: b.ds.filter((qi) => !b.tl[qi]), co: b.ds.filter((qi) => coCo(qs[qi])) };
    const ds = loc[locKq] || b.ds;
    const nut = (k, t) => `<button class="nut" data-loc="${k}" aria-pressed="${locKq === k}">${t} (${loc[k].length})</button>`;
    return `${hangChuong()}<section class="bia kq" data-set="${esc(S.set)}"><div class="so"><b>${soDem !== null && !itDong() ? "0" : String(diem).replace(".", ",")}</b><small>/10</small></div>
      <div><h1>${laTH() ? esc(tenC(c)) : `Chương ${esc(c.id)} · ${esc(tenBo())}`}</h1><p>${b.kieu === "thi" ? "Thi thử" : "Luyện tập"} – ${esc(tenC(c))}</p>
      <dl><div><dt>Đúng</dt><dd>${d.dung}</dd></div><div><dt>Sai</dt><dd>${d.sai}</dd></div><div><dt>Chưa làm</dt><dd>${d.chua}</dd></div><div><dt>Câu chấm điểm</dt><dd>${d.cham}</dd></div></dl>${veKyLuc(d)}</div></section>
      <div class="sau"><button class="nut dam" data-viec="lam-lai">Làm lại</button>
        <button class="nut" data-viec="luyen-sai" ${sai.length ? "" : "disabled"}>Luyện lại ${sai.length} câu sai</button>
        <button class="nut" data-viec="chon-lai">Chọn chế độ khác</button>
        ${laTH() ? "" : `<button class="nut" data-viec="ve-meo">Ôn trọng tâm chương ${esc(c.id)}</button>`}</div>${laTH() ? kqTheoChuong(b) : ""}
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
    co ? s.add(n) : s.delete(n); S.the.thuoc = [...s]; if (co) hoatDong();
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
    if (d.chuong) { S.chap = +d.chuong; if (S.chap === -3) { S.set = "main"; lamMoiHs(); } if (laCo()) S.chon.kieu = "luyen"; if (laTH()) { S.set = "main"; if (S.chap === -1 && S.chon.kieu === "luyen") S.chon.kieu = "thi"; } S.man = "dau"; anhMo = null; ve(); return; }
    if (d.onHs !== undefined) { S.tab = "tn"; S.chap = -3; S.set = "main"; lamMoiHs(); S.chon.kieu = "luyen"; S.man = "dau"; AM("bam"); ve(); scrollTo(0, 0); return; }
    if (d.onCo !== undefined) { S.tab = "tn"; S.chap = -4; S.set = "main"; S.chon.kieu = "luyen"; S.man = "dau"; AM("bam"); ve(); scrollTo(0, 0); return; }
    if (d.onTh !== undefined) { S.tab = "tn"; S.chap = -1; S.set = "main"; S.chon.kieu = "thi"; S.man = "dau"; AM("bam"); ve(); scrollTo(0, 0); return; }
    if (d.bo) { S.set = d.bo; S.man = "dau"; ve(); return; }
    if (d.view) { S.view = d.view; ve(); return; }
    if (d.loc) { locKq = d.loc; veLai(); return; }
    if (d.toi) { if ($("#bang-nho").open) $("#bang-nho").close(); toiCau(+d.toi); return; }
    if (d.o) { chonDap(+d.q, +d.o); return; }
    if (d.co) { datCo(QS()[d.co]); return; }
    if (d.td) { const k = chap().id + d.td; S.dong[k] = !S.dong[k]; if (!S.dong[k]) delete S.dong[k];
      t.setAttribute("aria-expanded", !S.dong[k]); const ul = t.nextElementSibling; if (ul) ul.hidden = !!S.dong[k]; AM(S.dong[k] ? "dong" : "mo"); luu(); veDay(); return; }
    if (d.nam) { const id = chap().id, s = new Set(S.nam[id] || []), i = +d.nam;
      if (s.has(i)) { s.delete(i); AM("chua"); } else { s.add(i); AM("thuoc"); const r = t.getBoundingClientRect(); phaoGiay(r.right - 30, r.top + r.height / 2, 10); }
      S.nam[id] = [...s]; if (s.has(i)) hoatDong(); luu();
      // chỉ đổi ô vừa bấm + vòng tiến độ, không vẽ lại cả trang
      const li = t.closest("li"), co = s.has(i); li.classList.toggle("nam", co); t.setAttribute("aria-pressed", co);
      t.classList.remove("vua"); if (co) { void t.offsetWidth; t.classList.add("vua"); }
      const n = (window.MEO.chuong[id] || { diem: [] }).diem.length, v = $(".tt-tien");
      if (v) { v.querySelector("b").textContent = `${s.size}/${n}`; v.style.setProperty("--p", n ? s.size / n : 0); }
      return; }
    if (d.anh) { anhMo = anhMo === +d.anh ? null : +d.anh; veLai(); return; }
    switch (d.viec) {
      case "ve-dau": S.tab = "tq"; ve(); scrollTo(0, 0); break;
      case "doi-nen": moTong(); break;
      case "td-mo": soDo(chap()).forEach((_, k) => delete S.dong[chap().id + k]); ve(); break;
      case "td-dong": soDo(chap()).forEach((_, k) => (S.dong[chap().id + k] = true)); ve(); break;
      case "doi-am": { const tat = localStorage.getItem("tctt_am") !== "tat"; try { localStorage.setItem("tctt_am", tat ? "tat" : "bat"); } catch {} if (!tat) AM("thuoc"); ve(); break; }
      case "sang-tn": S.tab = "tn"; S.man = "dau"; ve(); scrollTo(0, 0); break;
      case "ve-meo": S.tab = "ly"; S.view = "meo"; ve(); scrollTo(0, 0); break;
      case "tiep-tuc": S.man = "lam"; ve(); break;
      case "xem-kq": S.man = "kq"; locKq = "het"; ve(); break;
      case "xem-dap": S.man = "dap"; ve(); scrollTo(0, 0); break;
      case "dap-du": S.dapDu = S.dapDu === false; veLai(); break;
      case "in-dap": print(); break;
      case "dap-sai": S.dapSai = !S.dapSai; veLai(); break;
      case "truoc": toiCau(bai().i - 1); break;
      case "tiep": toiCau(bai().i + 1); break;
      case "mo-bang": { const m = $("#bang-nho"); $(".bang", m).innerHTML = veBang(bai()); m.showModal(); break; }
      case "nop": nop(); break;
      case "kiem": kiemNhieu(+d.q); break;
      case "doc": bai().tl[d.q] = "R"; hoatDong(); AM("lat"); vuaChon = +d.q; veLai(); break;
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
    if (e.target.id === "tu-chuyen-cau") {
      S.chon.tuChuyen = e.target.checked; luu(); return;
    }
    const f = e.target.form; if (!f || f.id !== "chon") return;
    S.chon.kieu = f.kieu.value; S.chon.xaoCau = f.xaoCau.checked; S.chon.xaoDap = f.xaoDap.checked;
    if (laTH()) S.chon.soTH = f.so.value; else S.chon.so = f.so.value; S.chon.uuTien = f.uuTien.checked;
    if (e.target.name === "so") { const c = QS().filter(chamDuoc).length; f.phut.value = S.chon.so === "het" ? c : Math.min(c, +S.chon.so); }
    const p = Math.round(+f.phut.value); if (p >= 1 && p <= 300) S.chon.phut[K()] = p;
    $("#o-thi").hidden = S.chon.kieu !== "thi"; luu();
    const nb = f.querySelector("[type=submit]"); if (nb) nb.textContent = S.chon.kieu === "sua" ? "Bắt đầu chữa câu sai" : bai() ? "Bắt đầu lượt mới" : "Bắt đầu";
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
  /* gợi ý nổi cho biểu đồ / lịch / huy hiệu (chuột, bàn phím, chạm) */
  const goiY = document.createElement("div"); goiY.className = "goi-y"; goiY.setAttribute("role", "tooltip"); document.body.appendChild(goiY);
  function hienGoi(el, x, y) { goiY.textContent = el.dataset.goi; goiY.classList.add("hien");
    const w = goiY.offsetWidth; goiY.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + "px"; goiY.style.top = Math.max(8, y - goiY.offsetHeight - 14) + "px"; }
  document.addEventListener("pointerover", (e) => { const el = e.target.closest && e.target.closest("[data-goi]"); if (el) { const r = el.getBoundingClientRect(); hienGoi(el, r.left + r.width / 2, r.top); } });
  document.addEventListener("pointerout", (e) => { const el = e.target.closest && e.target.closest("[data-goi]"); if (el && !el.contains(e.relatedTarget)) goiY.classList.remove("hien"); });
  document.addEventListener("focusin", (e) => { const el = e.target.closest && e.target.closest("[data-goi]"); if (el) { const r = el.getBoundingClientRect(); hienGoi(el, r.left + r.width / 2, r.top); } else goiY.classList.remove("hien"); });
  addEventListener("scroll", () => goiY.classList.remove("hien"), { passive: true });
  document.addEventListener("change", (e) => { if (e.target.id === "ngay-thi" && e.target.value) { S.ngayThi = e.target.value; ve(); } });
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
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (troDap(e.key === "ArrowDown" ? 1 : -1)) e.preventDefault(); } // câu đã chấm: để trang cuộn như thường
    else if (e.key === "Enter" && e.repeat) e.preventDefault(); // giữ Enter không chọn rồi nhảy luôn sang câu sau
    else if (e.key === "ArrowRight") { e.preventDefault(); toiCau(b.i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); toiCau(b.i - 1); }
    else if (e.key === "Enter" && q.multi && tam.size && !e.target.closest("button")) kiemNhieu(qi);
    else if (e.key === "Enter" && !e.target.closest("button,a,summary,label")) { e.preventDefault(); if (b.i < b.ds.length - 1) toiCau(b.i + 1); }
    else if (e.key.toLowerCase() === "f" && q.opts.length < 6) datCo(q);
  });
  // đồng hồ thi thử
  setInterval(() => {
    if (S.tab !== "tn" || S.man !== "lam") return;
    const b = bai(); if (!b || b.xong || b.kieu !== "thi") return;
    if (!b.het) b.het = Date.now() + b.conLai * 1000; // bài cũ trước khi có đồng hồ thật
    const truoc = b.conLai; b.conLai = Math.ceil((b.het - Date.now()) / 1000);
    if (truoc > 300 && b.conLai <= 300 && b.conLai > 0) bao("Còn 5 phút");
    const g = $("#gio"); if (g) { g.innerHTML = IC.gio + mmss(Math.max(0, b.conLai)); g.classList.toggle("gap", b.conLai <= 60); }
    if (b.conLai % 5 === 0 || truoc - b.conLai > 1) luu();
    if (b.conLai > 0 && b.conLai <= 10) AM("tich");
    if (b.conLai <= 0) { AM("het"); b.xong = true; S.man = "kq"; locKq = "het"; setTimeout(() => ketThuc(b), 500); bao("Hết giờ, bài đã được nộp"); }
  }, 1000);
  addEventListener("pagehide", luu);

  if (!S.huy || !Object.keys(S.huy).length) { // lần đầu có huy hiệu: mở khóa lặng lẽ theo tiến độ sẵn có, không bắn thông báo dồn
    S.huy = {}; for (const h of HUY) { const [a, b] = h.tien(); if (a >= b) S.huy[h.id] = homNay(); }
  }
  /* kéo thanh chia giữa khung câu hỏi và bảng câu hỏi: đổi độ rộng, chữ trong khung to/nhỏ theo */
  (() => {
    const R = document.documentElement, MAC = 336, MIN = 200, MAX = 560, AN = 150;
    const ap = (w) => {
      const lam = document.querySelector(".lam"), tong = lam ? lam.clientWidth : 1100;
      if (w === null) { R.style.removeProperty("--ben-rong"); R.style.removeProperty("--co"); delete R.dataset.ben; return; }
      R.style.setProperty("--ben-rong", w + "px");
      if (w === 0) R.dataset.ben = "an"; else delete R.dataset.ben;
      const goc = tong - MAC - 20, rong = tong - w - 20;   // độ rộng khung câu hỏi mặc định / hiện tại
      R.style.setProperty("--co", Math.min(1.3, Math.max(0.9, rong / goc)).toFixed(3));
    };
    const luuB = (w) => { try { w === null ? localStorage.removeItem("tctt_ben") : localStorage.setItem("tctt_ben", w); } catch {} };
    let w0 = null; try { const v = localStorage.getItem("tctt_ben"); if (v !== null) w0 = +v; } catch {}
    if (w0 !== null && !isNaN(w0)) requestAnimationFrame(() => ap(w0));
    let keo = null;
    document.addEventListener("pointerdown", (e) => {
      const h = e.target.closest(".keo-chia"); if (!h || e.button !== 0) return;
      e.preventDefault(); h.setPointerCapture(e.pointerId); keo = h; R.classList.add("dang-keo");
    });
    document.addEventListener("pointermove", (e) => {
      if (!keo) return;
      const r = keo.parentElement.getBoundingClientRect();
      let w = Math.round(r.right - e.clientX - 7);
      w = w < AN ? 0 : Math.min(MAX, Math.max(MIN, w));
      ap(w); w0 = w;
    });
    const tha = () => { if (!keo) return; keo = null; R.classList.remove("dang-keo"); luuB(w0); };
    document.addEventListener("pointerup", tha); document.addEventListener("pointercancel", tha);
    document.addEventListener("dblclick", (e) => { if (e.target.closest(".keo-chia")) { w0 = null; ap(null); luuB(null); } });
    document.addEventListener("keydown", (e) => {
      if (!e.target.closest || !e.target.closest(".keo-chia") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault(); const cu = w0 === null ? MAC : w0;
      let w = cu + (e.key === "ArrowLeft" ? 24 : -24); w = w < AN ? 0 : Math.min(MAX, Math.max(cu === 0 ? MIN : MIN, w));
      if (cu === 0 && e.key === "ArrowLeft") w = MIN;
      w0 = w; ap(w); luuB(w);
    });
    addEventListener("resize", () => { if (w0 !== null) ap(w0); });
  })();
  ve();
})();

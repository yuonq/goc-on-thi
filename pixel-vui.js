/* Giao diện Pixel – phần "vui" dưới đáy trang.
   Hai nhân vật (img/px-nu-di.png, img/px-nam-di.png – ảnh của người dùng, cắt và tạo 4 khung bước bằng _tools/cat_nhanvat.py)
   lần lượt diễn các cảnh ngắn trên dải cỏ: đuổi nhau, bị khủng long "DEADLINE" đuổi, cùng vượt chướng ngại,
   bắn súng đồ chơi vào slime, gặp nhau cổ vũ. Thứ tự cảnh xáo ngẫu nhiên mỗi vòng.
   Khi làm bài: đúng → hai bạn nhảy "+1", sai → giật mình "Ối!", thuộc thẻ → nhảy "★"
   (app.js gọi window.PX_VUI(ten) mỗi lần phát âm thanh, kể cả khi tắt tiếng).
   Chỉ chạy khi <html data-giao="pixel">; dừng khi tab bị ẩn hoặc máy bật "giảm chuyển động". */
(() => {
  const MAU = { k: "#1f2340", w: "#ffffff", g: "#5ad67d", G: "#2f9e55", y: "#ffd23f", Y: "#e0a800", r: "#ff5a6e", p: "#ff9ec7",
    v: "#a78bfa", V: "#7c5ce0", o: "#ff9f43", b: "#7aa2ff", B: "#2f5bea", n: "#9aa3c7" };
  const ve = (rows, ox, s) => rows.map((row, y) => {
    let o = "";
    for (let x = 0; x < row.length;) { const c = row[x]; let n = 1; while (row[x + n] === c) n++;
      if (MAU[c]) o += `<rect x="${(ox + x) * s}" y="${y * s}" width="${n * s}" height="${s}" fill="${MAU[c]}"/>`; x += n; }
    return o; }).join("");
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${body}</svg>`;
  const hinh = (rows, s) => svg(Math.max(...rows.map((r) => r.length)) * s, rows.length * s, ve(rows, 0, s));

  // khủng long tự vẽ, 2 khung chân (18 ô ngang)
  const KL = [
    "..........kkkkkk..",
    ".........kggggggk.",
    ".........kgwkgggk.",
    ".........kggggggk.",
    ".........kgggkkkk.",
    ".........kgggk....",
    ".k......kggggkkk..",
    "kgk....kggggggk...",
    "kggk..kgggggk.k...",
    "kgggkkggggggk.....",
    ".kgggggggGggk.....",
    "..kgggggGGggk.....",
    "...kkgggggkk......",
  ];
  const KL_A = ["....kgk..kgk......", "....kk...kk......."], KL_B = [".....kgkkgk.......", ".....kk.kk........"];
  const SLIME = ["....vvv....", "..vvvvvvv..", ".vvwwvvwwv.", ".vvwkvvwkv.", "vvvvvvvvvvv", "vvvvpppvvvv", "v.vv.v.vv.v"];
  const SUNG = [".kkkkkkkk...", "kppppppppkkk", "kpwppppppkyk", "kkkkppkkkkkk", "...kppk.....", "...kkkk....."];
  const TIM = [".kk.kk.", "krrkrrk", "krwrrrk", "krrrrrk", ".krrrk.", "..krk..", "...k..."];
  const S = 4, KLW = 18 * S, KLH = (KL.length + 2) * S;
  const klSheet = svg(KLW * 2, KLH, ve(KL.concat(KL_A), 0, S) + ve(KL.concat(KL_B), 18, S));
  const MAT_TROI = [
    "......yyyy......", "....yyyyyyyy....", "...yyyyyyyyyy...", "..yyywwyyyyyyy..", ".yyywyyyyyyyyyY.", ".yyyyyyyyyyyyyY.",
    "yyyyyyyyyyyyyyYY", "yyyyyyyyyyyyyyYY", "yyyyyyyyyyyyyYYY", "yyyyyyyyyyyyyYYY", ".yyyyyyyyyyyYYY.", ".yyyyyyyyyyYYYY.",
    "..yyyyyyyYYYYY..", "...yyyyYYYYYY...", "....YYYYYYYY....", "......YYYY......"];
  const url = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const R = document.documentElement;
  R.style.setProperty("--px-u-troi", url(hinh(MAT_TROI, 6)));
  R.style.setProperty("--px-u-kl", url(klSheet));
  R.style.setProperty("--px-u-slime", url(hinh(SLIME, 4)));
  R.style.setProperty("--px-u-slime2", url(hinh(SLIME.map((r) => r.replace(/v/g, "r")), 4)));
  R.style.setProperty("--px-u-sung", url(hinh(SUNG, 2)));
  R.style.setProperty("--px-u-tim", url(hinh(TIM, 4)));

  const dat = document.createElement("div"); dat.className = "px-dat"; dat.setAttribute("aria-hidden", "true");
  const san = document.createElement("div"); san.className = "px-san"; dat.append(san);
  const tr = document.createElement("div"); tr.className = "px-troi"; tr.setAttribute("aria-hidden", "true");
  document.body.append(dat, tr);

  const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
  const W = () => san.clientWidth || innerWidth;
  const bat = () => R.dataset.giao === "pixel" && !matchMedia("(prefers-reduced-motion: reduce)").matches && !document.hidden;

  /* ---------- diễn viên: lớp ngoài dời ngang, .px-huong lật trái/phải, .px-than nhảy, ảnh bên trong nhún bước ---------- */
  class Vai {
    constructor(cls, trong) {
      this.el = document.createElement("div"); this.el.className = "px-vai " + cls;
      this.el.innerHTML = `<div class="px-huong"><div class="px-than">${trong}</div></div>`;
      this.h = this.el.firstChild; this.t = this.h.firstChild; this.dat(-200); san.append(this.el);
    }
    dat(x) { this.x = x; this.el.style.transform = `translateX(${x}px)`; }
    quay(d) { this.h.style.transform = d < 0 ? "scaleX(-1)" : ""; }
    chay(k) { this.el.classList.toggle("chay", k === 1); this.el.classList.toggle("chay-nhanh", k === 2); }
    async di(x, v, quay = true) { // v: px/giây
      const tu = this.x, ms = Math.max(1, Math.abs(x - tu) / v * 1000);
      if (quay) this.quay(x >= tu ? 1 : -1); this.chay(v > 150 ? 2 : 1);
      const a = this.el.animate([{ transform: `translateX(${tu}px)` }, { transform: `translateX(${x}px)` }], { duration: ms, easing: "linear", fill: "forwards" });
      this.x = x;
      try { await a.finished; } catch {}
      this.chay(0); this.dat(x); a.cancel();
    }
    nhay(h = 48, ms = 560) {
      return this.t.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-h}px)`, offset: .45 }, { transform: `translateY(${-h}px)`, offset: .55 }, { transform: "translateY(0)" }],
        { duration: ms, easing: "steps(8)" }).finished.catch(() => {});
    }
    giat() {
      return this.t.animate([{ transform: "none" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-5px)" }, { transform: "none" }],
        { duration: 420, easing: "steps(5)" }).finished.catch(() => {});
    }
    noi(chu, ms = 1500) { // bong bóng thoại; trả về sau một nhịp ngắn để cảnh chạy tiếp
      const b = document.createElement("b"); b.className = "px-noi"; b.textContent = chu; this.el.append(b);
      setTimeout(() => b.remove(), ms); return ngu(Math.min(ms, 700));
    }
    hien() { return this.x > -40 && this.x < W(); }
  }
  const nu = new Vai("px-nu", `<i class="px-hinh"></i><i class="px-sung"></i>`);
  const nam = new Vai("px-nam", `<i class="px-hinh"></i><i class="px-sung"></i>`);
  const kl = new Vai("px-kl", `<i class="px-kl-hinh"></i>`);

  // vật phụ tạm thời (chướng ngại, slime, đạn, tim) – xóa sau mỗi cảnh
  let vat = [];
  function them(cls, x, html = "") {
    const e = document.createElement("div"); e.className = "px-vat " + cls; e.innerHTML = html;
    e.style.transform = `translateX(${x}px)`; san.append(e); vat.push(e); return e;
  }
  const don = () => {
    vat.forEach((e) => e.remove()); vat = [];
    [nu, nam, kl].forEach((v) => { v.el.getAnimations({ subtree: true }).forEach((a) => a.cancel()); v.chay(0); v.dat(-200); v.quay(1); v.el.classList.remove("cam-sung"); });
  };
  const rand = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- các cảnh ---------- */
  async function duoiNhau() {
    const w = W(); nu.dat(-70); nam.dat(-170);
    nu.noi(rand(["Bắt được thì cho chép bài!", "Đố bắt được tớ!", "Lêu lêu!"]));
    await Promise.all([nu.di(w * .62, 170), nam.di(w * .62 - 100, 165)]);
    nam.noi("Đứng lại!!"); await ngu(500);
    nu.quay(-1); await nu.noi("Tới lượt tớ đuổi!"); nam.nhay(30, 400); await nam.noi("Á!", 900);
    await Promise.all([nam.di(w * .12, 210), ngu(250).then(() => nu.di(w * .12 + 90, 200))]);
    nam.quay(1); nu.quay(1); await ngu(300); nam.noi("Thôi đi ôn bài!");
    await Promise.all([nam.di(w + 80, 190), ngu(300).then(() => nu.di(w + 160, 190))]);
  }
  async function khungLong() {
    const w = W(); nu.dat(-70); nam.dat(-150);
    await Promise.all([nu.di(w * .45, 75), nam.di(w * .45 - 80, 75)]);
    await nam.noi(rand(["Mai thi rồi đó...", "Ôn tới chương mấy rồi?", "Còn bao nhiêu câu nữa ta?"]), 1600); await ngu(900);
    await nu.noi("Bình tĩnh, còn kịp mà~", 1600); await ngu(700);
    kl.dat(-110); kl.noi("DEADLINE!!", 1800); await kl.di(w * .12, 140); kl.giat();
    nu.quay(-1); nam.quay(-1); nu.nhay(36, 420); nam.nhay(36, 420); nu.noi("!!", 900); await nam.noi("Chạy mau!!", 900);
    await Promise.all([nu.di(w + 90, 280), nam.di(w + 170, 270), ngu(300).then(() => kl.di(w + 260, 245))]);
  }
  async function chuongNgai() {
    const w = W(), v = 185, xs = [w * .3, w * .55, w * .8], ic = ["sach", "gio", "canh", "lua"], lech = Math.floor(Math.random() * 4);
    xs.forEach((x, i) => them("px-chan", x, `<svg class="ic" viewBox="0 0 24 24"><use href="#ic-${ic[(i + lech) % 4]}"/></svg>`));
    nu.dat(-70); nam.dat(-160); nam.noi("Vượt ải thôi!"); await ngu(600); nu.noi("Ok!", 900);
    const len = (vai, x0) => xs.map((x) => ngu(Math.max(0, (x - x0 - 46) / v * 1000)).then(() => vai.nhay(58, 520)));
    await Promise.all([nu.di(w + 80, v), nam.di(w + 80, v), ...len(nu, -70), ...len(nam, -160)]);
  }
  async function banSung() {
    const w = W(); nu.dat(-70); nam.dat(-150);
    await Promise.all([nu.di(w * .22, 120), nam.di(w * .12, 120)]);
    nu.el.classList.add("cam-sung"); nam.el.classList.add("cam-sung");
    await nam.noi("Có quái vật!", 1200);
    for (let i = 0; i < 3; i++) {
      const dich = w * [.62, .5, .74][i], sl = them("px-slime" + (i === 1 ? " do" : ""), w + 30);
      await sl.animate([{ transform: `translateX(${w + 30}px)` }, { transform: `translateX(${dich}px)` }], { duration: (w + 30 - dich) / 110 * 1000, fill: "forwards" }).finished;
      for (let k = 0; k < 3; k++) {
        const ai = k % 2 ? nam : nu, tu = ai.x + 50, d = them("px-dan", tu);
        await d.animate([{ transform: `translateX(${tu}px)` }, { transform: `translateX(${dich}px)` }], { duration: Math.max(1, (dich - tu) / 700 * 1000) }).finished.catch(() => {});
        d.remove(); sl.animate([{ filter: "brightness(3)" }, { filter: "none" }], { duration: 160, easing: "steps(2)" });
      }
      await sl.animate([{ transform: `translateX(${dich}px) scale(1)`, opacity: 1 }, { transform: `translateX(${dich}px) scale(1.6,.3)`, opacity: 0 }], { duration: 360, easing: "steps(4)", fill: "forwards" }).finished;
      const xu = them("px-diem", dich); xu.textContent = "+10"; setTimeout(() => xu.remove(), 900);
    }
    nu.el.classList.remove("cam-sung"); nam.el.classList.remove("cam-sung");
    nam.nhay(30, 400); await nu.noi("Ngon lành!", 1200);
    const t = them("px-tim-to", (nu.x + nam.x) / 2 + 20); setTimeout(() => t.remove(), 1300); await ngu(1200);
    await Promise.all([nu.di(w + 100, 150), nam.di(w + 170, 150)]);
  }
  async function gapNhau() {
    const w = W(), giua = w * (.35 + Math.random() * .3); nu.dat(w + 40); nam.dat(-70);
    await Promise.all([nu.di(giua + 30, 130), nam.di(giua - 40, 130)]);
    nam.quay(1); nu.quay(-1); await nam.noi(rand(["Cố lên nha!", "Học xong đi ăn nha!", "Sắp xong rồi!"]), 1600); await ngu(600);
    await nu.noi(rand(["Thi tốt nha!", "Cùng qua môn!", "Hứa đó!"]), 1600);
    nu.nhay(26, 380); nam.nhay(26, 380);
    const t = them("px-tim-to", giua - 10); setTimeout(() => t.remove(), 1300); await ngu(1300);
    await Promise.all([nu.di(w + 100, 120), nam.di(w + 40, 120)]);
  }
  const CANH = [duoiNhau, khungLong, chuongNgai, banSung, gapNhau];
  window.PX_CANH = CANH; // để kiểm thử từng cảnh

  let dangDien = false;
  async function vong() {
    let ds = [];
    for (;;) {
      if (!bat()) { await ngu(1500); continue; }
      if (!ds.length) ds = CANH.slice().sort(() => Math.random() - .5);
      dangDien = true;
      try { await ds.pop()(); } catch {}
      dangDien = false; don(); await ngu(1500 + Math.random() * 2500);
    }
  }
  vong();

  /* ---------- phản ứng khi làm bài ---------- */
  window.PX_VUI = (ten) => {
    if (R.dataset.giao !== "pixel") return;
    let ai = [nu, nam].filter((v) => v.hien());
    if (!ai.length && !dangDien) { nam.dat(W() * .06); nu.dat(W() * .06 + 60); ai = [nu, nam]; setTimeout(() => { if (!dangDien) don(); }, 2200); }
    if (ten === "dung") { ai.forEach((v) => v.nhay(44, 560)); ai[0] && ai[0].noi("+1", 900); }
    else if (ten === "thuoc") { ai.forEach((v) => v.nhay(40, 520)); ai[0] && ai[0].noi("★", 900); }
    else if (ten === "sai") { ai.forEach((v) => v.giat()); ai[0] && ai[0].noi("Ối!", 900); }
    else if (ten === "ketQua") ai.forEach((v) => v.nhay(50, 600));
  };
})();

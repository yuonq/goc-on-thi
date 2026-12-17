/* Giao diện Pixel – phần "vui": dải cỏ dưới đáy trang, nhân vật pixel chạy qua lại,
   mặt trời ở góc. Nhân vật phản ứng theo bài làm: đúng → nhảy lên nhặt xu "+1", sai → giật mình,
   thuộc thẻ → nhảy. app.js gọi window.PX_VUI(ten) mỗi khi phát âm thanh (kể cả khi tắt tiếng).
   Chỉ hiện khi <html data-giao="pixel"> (CSS trong pixel.css). */
(() => {
  const MAU = { k: "#1f2340", B: "#2f5bea", b: "#7aa2ff", s: "#ffd6ae", r: "#ff6b8a", y: "#ffd23f", Y: "#e0a800", w: "#ffffff", n: "#6b4a2b" };
  // bé học sinh đội mũ lưỡi trai, 2 khung bước chân (16×18)
  const DAU = [
    ".....kkkkkk.....",
    "....kBBBBBBk....",
    "...kBBwBBBBBk...",
    "..kkkkkkkkkkkkk.",
    "....kssssssk....",
    "....kskssksk....",
    "....krssssrk....",
    "....kssrrssk....",
    ".....kssssk.....",
    "....kyyyyyyk....",
    "...kyyykkyyyk...",
    "...kskyyyykskk..",
    "....kyyyyyyk....",
  ];
  const CHAN_A = ["....kBBBBBBk....", "....kBBkkBBk....", "...kBBk..kBBk...", "..kkkk....kkkk..", "................"];
  const CHAN_B = ["....kBBBBBBk....", ".....kBBBBk.....", ".....kBkkBk.....", ".....kkk.kkk....", "................"];
  const ve = (rows, ox, s) => rows.map((row, y) => {
    let o = "";
    for (let x = 0; x < row.length;) { const c = row[x]; let n = 1; while (row[x + n] === c) n++;
      if (MAU[c]) o += `<rect x="${(ox + x) * s}" y="${y * s}" width="${n * s}" height="${s}" fill="${MAU[c]}"/>`; x += n; }
    return o; }).join("");
  const S = 3, W = 16, H = DAU.length + CHAN_A.length;
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${2 * W * S}" height="${H * S}" shape-rendering="crispEdges">` +
    ve(DAU.concat(CHAN_A), 0, S) + ve(DAU.concat(CHAN_B), W, S) + `</svg>`;
  const MAT_TROI = [
    "......yyyy......", "....yyyyyyyy....", "...yyyyyyyyyy...", "..yyywwyyyyyyy..", ".yyywyyyyyyyyyY.", ".yyyyyyyyyyyyyY.",
    "yyyyyyyyyyyyyyYY", "yyyyyyyyyyyyyyYY", "yyyyyyyyyyyyyYYY", "yyyyyyyyyyyyyYYY", ".yyyyyyyyyyyYYY.", ".yyyyyyyyyyYYYY.",
    "..yyyyyyyYYYYY..", "...yyyyYYYYYY...", "....YYYYYYYY....", "......YYYY......"];
  const troi = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" shape-rendering="crispEdges">${ve(MAT_TROI, 0, 6)}</svg>`;
  const url = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;

  const dat = document.createElement("div");
  dat.className = "px-dat"; dat.setAttribute("aria-hidden", "true");
  dat.innerHTML = `<div class="px-nv"><div class="px-huong"><div class="px-than"></div></div></div>`;
  const tr = document.createElement("div"); tr.className = "px-troi"; tr.setAttribute("aria-hidden", "true");
  document.documentElement.style.setProperty("--px-u-nv", url(sheet));
  document.documentElement.style.setProperty("--px-u-troi", url(troi));
  document.body.append(dat, tr);

  const than = dat.querySelector(".px-than"), nv = dat.querySelector(".px-nv"); // chữ "+1" gắn vào .px-nv để không bị lật ngược khi chạy về
  let hen = 0;
  function lam(cls, ms) {
    than.classList.remove("nhay", "giat"); void than.offsetWidth; than.classList.add(cls);
    clearTimeout(hen); hen = setTimeout(() => than.classList.remove(cls), ms);
  }
  function xu(chu) {
    const x = document.createElement("b"); x.className = "px-xu"; x.textContent = chu;
    nv.append(x); setTimeout(() => x.remove(), 900);
  }
  window.PX_VUI = (ten) => {
    if (document.documentElement.dataset.giao !== "pixel") return;
    if (ten === "dung") { lam("nhay", 600); xu("+1"); }
    else if (ten === "thuoc") { lam("nhay", 600); xu("★"); }
    else if (ten === "sai") { lam("giat", 600); xu("!"); }
    else if (ten === "ketQua") lam("nhay", 600);
  };
})();

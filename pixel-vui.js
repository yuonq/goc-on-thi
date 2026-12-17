/* Giao diện Pixel – góc học tập dưới đáy trang.
   Ảnh của người dùng (cắt bằng _tools/cat_goc.py): bạn nữ ngồi bàn góc trái, chú chó "Hưng Đào" cạnh bên,
   bạn nam ngồi bàn góc phải. Không chạy qua lại: mọi chuyển động đều tại chỗ và nhẹ
   (thở, đèn bàn sáng nhấp nháy, hơi bốc từ cốc, chó nhún) để không làm mất tập trung.
   Khi làm bài: đúng → chó nhảy "+1", thuộc thẻ → "★", sai → chó lắc đầu "Cố lên!", nộp bài → tim bay
   (app.js gọi window.PX_VUI(ten) mỗi lần phát âm thanh, kể cả khi tắt tiếng).
   Chỉ hiện khi <html data-giao="pixel">; CSS tắt chuyển động khi máy bật "giảm chuyển động". */
(() => {
  const MAU = { k: "#1f2340", w: "#ffffff", y: "#ffd23f", Y: "#e0a800", r: "#ff5a6e" };
  const ve = (rows, s) => rows.map((row, y) => {
    let o = "";
    for (let x = 0; x < row.length;) { const c = row[x]; let n = 1; while (row[x + n] === c) n++;
      if (MAU[c]) o += `<rect x="${x * s}" y="${y * s}" width="${n * s}" height="${s}" fill="${MAU[c]}"/>`; x += n; }
    return o; }).join("");
  const hinh = (rows, s) => { const w = Math.max(...rows.map((r) => r.length)) * s, h = rows.length * s;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${ve(rows, s)}</svg>`; };
  const url = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const TIM = [".kk.kk.", "krrkrrk", "krwrrrk", "krrrrrk", ".krrrk.", "..krk..", "...k..."];
  const SAO = ["...y...", "...y...", "..yYy..", "yyYwYyy", "..yYy..", "...y...", "...y..."];
  const R = document.documentElement;
  R.style.setProperty("--px-u-tim", url(hinh(TIM, 4)));
  R.style.setProperty("--px-u-sao", url(hinh(SAO, 3)));

  const dat = document.createElement("div"); dat.className = "px-dat"; dat.setAttribute("aria-hidden", "true");
  // các góc nằm SAU nội dung (z-index âm): thẻ câu hỏi che lên chúng, chỉ lộ ra ở lề và cuối trang
  const lop = document.createElement("div"); lop.className = "px-lop"; lop.setAttribute("aria-hidden", "true");
  // vị trí đèn/cốc tính theo phần trăm khung ảnh, nên đúng ở mọi cỡ màn hình
  lop.innerHTML = `<div class="px-goc px-goc-nu"><i class="px-anh"></i><i class="px-den" style="left:22%;top:23%"></i>
      <i class="px-sao" style="left:86%;top:4%"></i><i class="px-sao" style="left:6%;top:44%;animation-delay:-1.7s"></i></div>
    <div class="px-goc px-cho"><i class="px-anh"></i></div>
    <div class="px-goc px-goc-nam"><i class="px-anh"></i><i class="px-den" style="left:79%;top:24%"></i>
      <i class="px-hoi" style="left:27%;top:39%"></i><i class="px-hoi" style="left:31%;top:39%;animation-delay:-1.2s"></i></div>`;
  document.body.append(lop, dat);
  const cho = lop.querySelector(".px-cho"), nu = lop.querySelector(".px-goc-nu"), nam = lop.querySelector(".px-goc-nam");

  // bong bóng và tim nằm ở lớp trước (dải cỏ) để không bị nội dung che, đặt ngay trên góc tương ứng
  function treo(goc, el, ms) {
    const g = goc.getBoundingClientRect(), d = dat.getBoundingClientRect();
    el.style.left = g.left - d.left + g.width / 2 + "px"; el.style.bottom = d.bottom - g.top + 10 + "px";
    dat.append(el); setTimeout(() => el.remove(), ms);
  }
  function noi(goc, chu) {
    goc.noi?.remove(); // mỗi góc một bong bóng, góc khác không bị xóa
    const b = goc.noi = document.createElement("span"); b.className = "px-noi"; b.textContent = chu; treo(goc, b, 1100);
  }
  function tim(goc) { const t = document.createElement("i"); t.className = "px-tim-to"; treo(goc, t, 1400); }
  function dong(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }

  window.PX_VUI = (ten) => {
    if (R.dataset.giao !== "pixel") return;
    if (ten === "dung") { dong(cho, "nhay", 600); noi(cho, "+1"); }
    else if (ten === "thuoc") { dong(cho, "nhay", 600); noi(nam, "★"); }
    else if (ten === "sai") { dong(cho, "lac", 600); noi(cho, "Cố lên!"); }
    else if (ten === "ketQua") { dong(cho, "nhay", 600); tim(nu); tim(nam); }
  };
})();

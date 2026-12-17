/* Bộ biểu tượng "kẹo kính" cùng phong cách logo Góc Ôn Thi:
   khối bóng đổ chàm đậm + viền xanh→tím + ruột sáng chuyển màu + vệt bóng trắng.
   Mỗi biểu tượng là một <symbol> trong sprite; dùng window.IC.<tên> để chèn. */
(() => {
  const K = "#1e1b4b";
  const MAU = { // ruột: sáng ở trên, đậm dần xuống dưới (cùng hướng ánh sáng)
    f: ["#ffffff", "#dbeafe", "#7dd3fc"], y: ["#fffbeb", "#fde047", "#f59e0b"], g: ["#f0fdf4", "#86efac", "#16a34a"],
    r: ["#fff1f2", "#fda4af", "#e11d48"], o: ["#fff7ed", "#fdba74", "#ea580c"], v: ["#faf5ff", "#d8b4fe", "#7c3aed"],
  };
  const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1-${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1-${r}-${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r}-${r}z`;
  const tron = (cx, cy, r) => `M${cx} ${cy - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0-${2 * r}z`;
  const BONG = 'transform="translate(.9 1.2)"';
  // k = khối đặc; t = ống (nét dày có viền); c = nét chi tiết màu chàm; h = vệt bóng trắng
  const k = (d, m = "f") => `<path d="${d}" ${BONG} fill="${K}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="url(#icg-${m})" stroke="url(#ics)" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/>`;
  const t = (d, m = "f", w = 2.2) => `<path d="${d}" ${BONG} fill="none" stroke="${K}" stroke-width="${w + 2.2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="url(#ics)" stroke-width="${w + 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="url(#icg-${m})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const c = (d, w = 1.8) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const h = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>`;
  const LOA = "M3.5 9.2c0-.6.4-1 1-1h3l4.6-3.7c.6-.5 1.4-.1 1.4.7v13.6c0 .8-.8 1.2-1.4.7L7.5 15.8h-3c-.6 0-1-.4-1-1z";

  const HINH = {
    nguoi: k(tron(12, 7.6, 4.3)) + k("M4.2 20.2c.4-4.3 3.6-6.9 7.8-6.9s7.4 2.6 7.8 6.9c0 .5-.4.8-.9.8H5.1c-.5 0-.9-.3-.9-.8z") + h("M9.8 6.2a2.6 2.6 0 0 1 1.8-1.3"),
    loa: t("M16.6 9a4.2 4.2 0 0 1 0 6") + t("M19.2 6.3a8 8 0 0 1 0 11.4") + k(LOA) + h("M5.3 10.4v1.4"),
    cam: t("M16.6 9.4l4.6 5.2M21.2 9.4l-4.6 5.2", "r") + k(LOA) + h("M5.3 10.4v1.4"),
    trang: t("M12 1.8v1.9M12 20.3v1.9M1.8 12h1.9M20.3 12h1.9M4.8 4.8l1.3 1.3M17.9 17.9l1.3 1.3M4.8 19.2l1.3-1.3M17.9 6.1l1.3-1.3", "y", 1.8) + k(tron(12, 12, 5), "y") + h("M9.4 10.3a2.9 2.9 0 0 1 1.6-1.6"),
    toi: k("M19.8 14.6A8.3 8.3 0 1 1 9.4 4.2a6.6 6.6 0 0 0 10.4 10.4z", "y") + k("M17.6 2.8l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z") + h("M6.4 10a5.5 5.5 0 0 1 1.6-2.7"),
    chat: k("M6 3.8h12c1.8 0 3 1.2 3 3v7c0 1.8-1.2 3-3 3h-6.2l-4.3 3.7c-.5.4-1.1.1-1.1-.5v-3.2H6c-1.8 0-3-1.2-3-3v-7c0-1.8 1.2-3 3-3z") + c("M8 10.4v.1M12 10.4v.1M16 10.4v.1", 2.6) + h("M6 6.4h3"),
    co: t("M5.3 21V3.8") + k("M6.6 4.2h11.5c.7 0 1.1.8.7 1.4l-2.3 3.4 2.3 3.4c.4.6 0 1.4-.7 1.4H6.6z", "o") + h("M8.6 6.4h3.6"),
    gio: k(tron(12, 12, 8.6)) + c("M12 7.6V12l3 2") + h("M7.3 8.8a5.6 5.6 0 0 1 2.5-2.6"),
    luoi: k(rr(3, 3, 7.5, 7.5, 2)) + k(rr(13.5, 3, 7.5, 7.5, 2), "v") + k(rr(3, 13.5, 7.5, 7.5, 2), "v") + k(rr(13.5, 13.5, 7.5, 7.5, 2)) + h("M5 5.6v1.2") + h("M15.5 15.9v1.2"),
    dung: t("M4.6 12.6l4.7 4.6L19.4 7", "g", 3),
    sai: t("M6.6 6.6l10.8 10.8M17.4 6.6L6.6 17.4", "r", 3),
    anh: k(rr(2.8, 4.2, 18.4, 15.6, 3)) + k("M5.4 17.6l4.4-5.2c.4-.5 1.1-.5 1.5 0l2.6 3.1 1.6-1.7c.4-.4 1-.4 1.4 0l3.6 3.8z", "g") + k(tron(16, 8.9, 1.8), "y") + h("M5.2 7h2.4"),
    trung: k(rr(2.8, 2.8, 11.4, 11.4, 2.6), "v") + k(rr(9.6, 9.6, 11.4, 11.4, 2.6)) + h("M12 12h2.6"),
    ai: k("M11 2.5c.8 5 2.9 7.2 8 8-5.1.8-7.2 3-8 8-.8-5-2.9-7.2-8-8 5.1-.8 7.2-3 8-8z", "y") + k("M18.6 15.4c.3 1.7 1.1 2.6 3 3-1.9.4-2.7 1.3-3 3-.3-1.7-1.1-2.6-3-3 1.9-.4 2.7-1.3 3-3z"),
    canh: k("M10.4 4.2c.7-1.2 2.5-1.2 3.2 0l7.6 13.4c.7 1.2-.2 2.7-1.6 2.7H4.4c-1.4 0-2.3-1.5-1.6-2.7z", "y") + c("M12 9.4v4.2", 2.2) + c("M12 16.8v.1", 2.6),
    tim: t("M15.2 15.2l5 5", "o", 2.8) + k(tron(10.2, 10.2, 6.6)) + h("M7.1 9.2a3.6 3.6 0 0 1 2-2.2"),
    nha: k("M3.6 11.3l7.6-6.6c.5-.4 1.1-.4 1.6 0l7.6 6.6c.3.2.4.5.4.8V20c0 .6-.4 1-1 1h-4.4v-5.4H9v5.4H4.6c-.6 0-1-.4-1-1v-7.9c0-.3.1-.6.4-.8z") + h("M6.2 12.4v2.2"),
    lua: k("M12 21.4c-4.2 0-7-2.9-7-6.8 0-4.4 3-6.7 4.2-10.6 1.8 1.1 2.9 2.9 3 4.9 1.2-.8 1.9-2 2.1-3.4 2.7 2 4.7 5.3 4.7 9.1 0 3.9-2.8 6.8-7 6.8z", "o") + k("M12 21c-1.9 0-3.1-1.3-3.1-3 0-2 1.5-3 2.4-4.8.9 1 1.3 1.9 1.4 2.9.6-.4 1-1 1.2-1.6 1 .9 1.7 2.1 1.7 3.5 0 1.7-1.3 3-3.6 3z", "y"),
    sao: k("M12 2.8l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.4-4.2 6-.8z", "y") + h("M9.6 10.4l1.1-.2"),
    den: k(rr(9, 17.4, 6, 3.6, 1.3)) + k("M12 2.8a6.6 6.6 0 0 1 3.9 11.9c-.6.5-.9 1.1-.9 1.8v.6H9v-.6c0-.7-.3-1.3-.9-1.8A6.6 6.6 0 0 1 12 2.8z", "y") + h("M8.7 7.7a3.8 3.8 0 0 1 2-2"),
    can: c("M5.6 6.6L3.2 13M5.6 6.6L8 13M18.4 6.6L16 13M18.4 6.6L20.8 13", 1.2) + t("M12 4.2v15M7.5 20h9M4.6 6.6h14.8", "f", 1.8) + k("M2.4 13h6.4c0 1.9-1.4 3.2-3.2 3.2S2.4 14.9 2.4 13z", "y") + k("M15.2 13h6.4c0 1.9-1.4 3.2-3.2 3.2s-3.2-1.3-3.2-3.2z", "y"),
    sach: k(rr(2.8, 4.6, 5.2, 15.6, 1.4), "r") + k(rr(8.6, 3.2, 5.2, 17, 1.4)) + k("M14.9 6.1l3.7-1 3.9 14.6-3.7 1z", "v") + c("M4.4 8h2M10.2 6.8h2", 1.3),
  };

  const gr = Object.entries(MAU).map(([id, [a, b, z]]) =>
    `<linearGradient id="icg-${id}" gradientUnits="userSpaceOnUse" x1="0" y1="3" x2="0" y2="21"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${z}"/></linearGradient>`).join("");
  const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>${gr}` +
    `<linearGradient id="ics" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="22" y2="0"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>` +
    Object.entries(HINH).map(([ten, g]) => `<symbol id="ic-${ten}" viewBox="0 0 24 24" overflow="visible">${g}</symbol>`).join("") + `</svg>`;
  document.body.insertAdjacentHTML("afterbegin", sprite);

  window.IC = Object.fromEntries(Object.keys(HINH).map((ten) => [ten, `<svg class="ic ic-${ten}" viewBox="0 0 24 24" aria-hidden="true"><use href="#ic-${ten}"/></svg>`]));
  // huy hiệu: nét của từng huy hiệu vẽ thành ống kẹo trên nền tròn màu
  window.IC_HUY = (d) => `<svg class="ic-huy" viewBox="0 0 24 24" aria-hidden="true"><path class="b0" d="${d}"/><path class="b1" d="${d}"/><path class="b2" d="${d}"/></svg>`;
})();

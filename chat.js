/* Khung chat chung của Góc Ôn Thi: một phòng cho mọi trang môn.
   Dữ liệu: chat/{mã} = { uid, ten: biệt danh lúc gửi, nd: nội dung, t: giờ máy chủ }; chat_nhip/{uid} = { t, m: mã tin vừa gửi }.
   Quy tắc Firestore: ai cũng đọc được; phải đăng nhập mới gửi; mỗi tin ghi kèm chat_nhip để máy chủ chặn gửi dồn dập (3 giây/tin);
   chỉ người gửi và chủ web xóa được tin. Dùng chung đăng nhập, biệt danh, avatar với dongbo.js qua window.GON_TK.
   Tin nhắn được lưu trên Firestore. Khi mở chat, tải 50 tin gần nhất trước.
   Khi đóng chat, chỉ theo dõi tin mới nhất để báo chưa đọc. */
(() => {
  const TK = window.GON_TK; if (!TK) return; // mở bằng file:// hoặc dongbo.js cũ: không có chat
  const CHU_WEB = "bm3yOTN9aEZ9osAeIFDc3Ps6TKt1"; // trùng với uid trong firestore.rules
  const SO_TIN = 50, DAI = 300, NGHI = 3200, XEM = "gon_chat_xem";
  const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const am = (t) => window.TCTT.am && window.TCTT.am(t);

  const nut = document.createElement("button");
  nut.className = "chat-nut"; nut.type = "button"; nut.setAttribute("aria-label", "Mở khung chat chung"); nut.setAttribute("aria-expanded", "false"); nut.title = "Chat chung";
  nut.innerHTML = `${window.IC.chat}<i class="chat-cham" hidden></i>`;
  const khung = document.createElement("section");
  khung.className = "chat-khung giay"; khung.hidden = true; khung.setAttribute("role", "dialog"); khung.setAttribute("aria-label", "Chat chung");
  khung.innerHTML = `<header><h2>Chat chung</h2>
      <button type="button" class="nut vuong chat-gear" aria-label="Tùy chỉnh chat" title="Tùy chỉnh chat" aria-controls="chat-tuy-chinh" aria-expanded="false">⚙</button>
      <button type="button" class="nut vuong" data-chat="dong" aria-label="Đóng khung chat">${window.IC.sai}</button></header>
    <div id="chat-tuy-chinh" hidden>
      <div class="chat-biet-danh"><span>Biệt danh: <b></b></span><button class="nut" type="button" data-chat="ten">Đổi biệt danh</button></div>
      <label><input type="checkbox"> Tắt thông báo chat</label>
    </div>
    <ol class="chat-ds" aria-live="polite" tabindex="0" aria-label="Tin nhắn"></ol>
    <p class="chat-loi" role="status" hidden></p><footer></footer>`;
  document.body.append(khung, nut);
  const ds = khung.querySelector(".chat-ds"), chan = khung.querySelector("footer"), oLoi = khung.querySelector(".chat-loi");

  const gear = khung.querySelector(".chat-gear"), menu = khung.querySelector("#chat-tuy-chinh");
  const mute = menu.querySelector("input"), muteKey = "gon_chat_tat_thong_bao";
  try { mute.checked = localStorage.getItem(muteKey) === "1"; } catch {}
  mute.addEventListener("change", () => {
    try { localStorage.setItem(muteKey, mute.checked ? "1" : "0"); } catch {}
    nut.querySelector(".chat-cham").hidden = true;
  });
  function tuyChinh(open) {
    menu.hidden = !open;
    gear.setAttribute("aria-expanded", String(open));
  }
  gear.addEventListener("click", () => tuyChinh(menu.hidden));

  let tin = null, huy = null, mo = false, choDen = 0, hLoi = 0, lanTai = 0;
  const loi = (m) => { oLoi.textContent = m; oLoi.hidden = !m; clearTimeout(hLoi); if (m) hLoi = setTimeout(() => (oLoi.hidden = true), 5000); };
  const daXem = () => +(localStorage.getItem(XEM) || 0);
  const ghiXem = () => { const t = tin && tin.length ? tin[tin.length - 1].t : 0; if (t > daXem()) try { localStorage.setItem(XEM, t); } catch {} };
  const gio = (t) => { const d = new Date(t), hn = new Date().toDateString() === d.toDateString();
    return d.toLocaleString("vi-VN", hn ? { hour: "2-digit", minute: "2-digit" } : { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }); };

  /* ---- theo dõi tin ---- */
  async function nghe() {
    const lan = ++lanTai; if (huy) { huy(); huy = null; }
    const rong = mo; let dau = true;
    const { F, db } = await TK.nap(); if (lan !== lanTai) return;
    huy = F.onSnapshot(F.query(F.collection(db, "chat"), F.orderBy("t", "desc"), F.limit(rong ? SO_TIN : 1)), (s) => {
      if (lan !== lanTai) return;
      const docs = s.docs;
      const a = docs.map((d) => { const x = d.data({ serverTimestamps: "estimate" }); return { id: d.id, uid: x.uid, ten: x.ten, nd: x.nd, t: x.t ? x.t.toMillis() : Date.now() }; }).reverse();
      const toi = TK.nguoi(), cuoi = a[a.length - 1];
      if (!rong) { nut.querySelector(".chat-cham").hidden = !(!mute.checked && cuoi && cuoi.t > daXem() && cuoi.uid !== (toi && toi.uid)); return; }
      const coMoi = !dau && s.docChanges().some((c) => c.type === "added" && !c.doc.metadata.hasPendingWrites && c.doc.data().uid !== (toi && toi.uid));
      tin = a; veDs();
      if (dau) ds.scrollTop = ds.scrollHeight;
      dau = false;
      ghiXem(); if (coMoi && !mute.checked) am("tich");

    }, (e) => { console.warn("chat", e); if (rong) { if (!tin) ds.innerHTML = `<li class="chat-trong">Chưa tải được tin nhắn.</li>`; loi("Lỗi chat: " + (e.code || e.message)); } });
  }

  /* ---- vẽ ---- */
  function veDs() {
    const oDay = ds.scrollHeight - ds.scrollTop - ds.clientHeight < 60, toi = TK.nguoi(), uid = toi && toi.uid;
    if (!tin) { ds.innerHTML = `<li class="chat-trong">Đang tải tin nhắn…</li>`; return; }
    if (!tin.length) { ds.innerHTML = `<li class="chat-trong">Phòng chat chưa có tin nhắn. Mở lời trước đi!</li>`; return; }
    ds.innerHTML = tin.map((x, i) => {
      const tr = tin[i - 1], noi = tr && tr.uid === x.uid && tr.ten === x.ten && x.t - tr.t < 3e5, cua = x.uid === uid;
      return `<li class="${cua ? "toi" : ""}${noi ? " noi" : ""}">${noi ? "" : `<img class="bxh-av" src="${esc(TK.avatar(String(x.uid)))}" alt=""><p class="chat-ten"><b>${esc(x.ten)}</b>${x.uid === CHU_WEB ? ` <span class="chat-chu">Chủ web</span>` : ""}<time>${gio(x.t)}</time></p>`}
        <p class="chat-nd" title="${gio(x.t)}">${esc(x.nd)}</p>${cua || uid === CHU_WEB ? `<button type="button" class="chat-xoa" data-chat="xoa" data-ma="${esc(x.id)}">Xóa</button>` : ""}</li>`;
    }).join("");
    if (oDay) ds.scrollTop = ds.scrollHeight;
  }
  function veChan() { // ô nhập (đã đăng nhập) hoặc lời mời đăng nhập; giữ nguyên chữ đang gõ
    const cu = chan.querySelector("textarea"), dang = cu ? cu.value : "", focus = cu && cu === document.activeElement;
    const nhomTen = menu.querySelector(".chat-biet-danh");
    nhomTen.hidden = !TK.nguoi();
    nhomTen.querySelector("b").textContent = TK.nguoi() ? TK.ten() : "";
    chan.innerHTML = TK.nguoi()
      ? `<form><textarea rows="1" maxlength="${DAI}" placeholder="Nhắn gì đó…" aria-label="Nội dung tin nhắn" enterkeyhint="send"></textarea><button class="nut dam" type="submit">Gửi</button></form>`
      : `<button type="button" class="nut dam" data-chat="vao">Đăng nhập Google để nhắn</button><p>Người khác chỉ thấy biệt danh, không thấy tên thật hay email.</p>`;
    const o = chan.querySelector("textarea"); if (o) { o.value = dang; caoO(o); if (focus) o.focus(); }
  }
  const caoO = (o) => { o.style.height = "auto"; o.style.height = Math.min(110, o.scrollHeight + 2) + "px"; };

  /* ---- gửi / xóa ---- */
  async function gui() {
    const o = chan.querySelector("textarea"), u = TK.nguoi(); if (!o || !u) return;
    const nd = o.value.replace(/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, DAI); if (!nd) return;
    const con = choDen - Date.now(); if (con > 0) return loi(`Chờ ${Math.ceil(con / 1000)} giây rồi gửi tiếp nhé.`);
    choDen = Date.now() + NGHI; o.value = ""; caoO(o); loi(""); am("chon"); ds.scrollTop = ds.scrollHeight;
    try {
      const { F, db } = await TK.nap(), d = F.doc(F.collection(db, "chat")), b = F.writeBatch(db), t = F.serverTimestamp();
      b.set(d, { uid: u.uid, ten: TK.ten().slice(0, 24), nd, t }); b.set(F.doc(db, "chat_nhip", u.uid), { t, m: d.id });
      await b.commit(); choDen = Date.now() + NGHI;
    } catch (e) {
      const o2 = chan.querySelector("textarea"); if (o2 && !o2.value) { o2.value = nd; caoO(o2); } // trả lại chữ để khỏi gõ lại
      loi(e.code === "permission-denied" ? "Chưa gửi được: bạn gửi hơi nhanh, thử lại sau vài giây." : "Chưa gửi được: " + (e.code || e.message));
    }
  }
  async function xoa(b) {
    if (!b.dataset.chac) { b.dataset.chac = "1"; b.textContent = "Xóa thật?"; setTimeout(() => { if (b.isConnected) { delete b.dataset.chac; b.textContent = "Xóa"; } }, 3000); return; }
    try { const { F, db } = await TK.nap(); am("dong"); await F.deleteDoc(F.doc(db, "chat", b.dataset.ma)); } catch (e) { loi("Chưa xóa được: " + (e.code || e.message)); }
  }

  /* ---- mở / đóng ---- */
  function bat(v) {
    if (mo === v) return; mo = v; khung.hidden = !v; nut.setAttribute("aria-expanded", String(v)); nut.setAttribute("aria-label", v ? "Đóng khung chat" : "Mở khung chat chung");
    document.body.classList.toggle("chat-mo", v); am(v ? "mo" : "dong");
    if (v) { nut.querySelector(".chat-cham").hidden = true; veDs(); veChan(); ds.scrollTop = ds.scrollHeight; const o = chan.querySelector("textarea"); if (o && matchMedia("(pointer:fine)").matches) o.focus(); }
    else { tuyChinh(false); ghiXem(); tin = null; nut.focus(); }
    nghe().catch(() => v && loi("Không tải được chat (kiểm tra mạng)."));
  }
  nut.addEventListener("click", () => bat(!mo));
  khung.addEventListener("click", (e) => {
    const b = e.target.closest("[data-chat]"); if (!b) return;
    ({ dong: () => bat(false), vao: TK.moDangNhap, ten: TK.doiTen, xoa: () => xoa(b) })[b.dataset.chat]();
  });
  khung.addEventListener("submit", (e) => { e.preventDefault(); gui(); });
  khung.addEventListener("input", (e) => { if (e.target.tagName === "TEXTAREA") caoO(e.target); });
  khung.addEventListener("keydown", (e) => {
    e.stopPropagation(); // phím tắt làm bài (A–D, mũi tên, F…) không chạy khi đang ở trong khung chat
    if (e.key === "Escape" && !menu.hidden) { tuyChinh(false); gear.focus(); }
    else if (e.key === "Escape") bat(false);
    else if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.target.tagName === "TEXTAREA") { e.preventDefault(); gui(); }
  });
  TK.khiDoi(() => { if (mo) { veDs(); veChan(); } });
  // theo dõi chấm đỏ sau khi trang đã tải xong, không tranh băng thông với phần làm bài
  const sau = () => setTimeout(() => { if (!mo && !huy) nghe().catch(() => {}); }, 2500);
  document.readyState === "complete" ? sau() : addEventListener("load", sau, { once: true });
})();

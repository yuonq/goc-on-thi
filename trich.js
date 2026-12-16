/* Câu trích dẫn ngẫu nhiên dưới logo, đổi mỗi lần mở web (không lặp câu vừa hiện). */
(() => {
  const Q = [
    ["Có công mài sắt, có ngày nên kim."], ["Học, học nữa, học mãi.", "V. I. Lênin"],
    ["Không có việc gì khó, chỉ sợ lòng không bền.", "Hồ Chí Minh"], ["Học thầy không tày học bạn."],
    ["Đi một ngày đàng, học một sàng khôn."], ["Kiến tha lâu cũng đầy tổ."], ["Muốn biết phải hỏi, muốn giỏi phải học."],
    ["Nước chảy đá mòn."], ["Thất bại là mẹ thành công."], ["Chậm mà chắc."],
    ["Đầu tư vào tri thức luôn sinh lời cao nhất.", "Benjamin Franklin"],
    ["Giáo dục là vũ khí mạnh nhất để thay đổi thế giới.", "Nelson Mandela"],
    ["Mọi việc đều có vẻ bất khả thi cho tới khi được làm xong.", "Nelson Mandela"],
    ["Thành công là tổng những nỗ lực nhỏ lặp lại mỗi ngày.", "Robert Collier"],
    ["Bí quyết để tiến lên là bắt đầu.", "Mark Twain"],
    ["Sai hôm nay để đúng trong phòng thi."], ["Ôn ít mà đều hơn ôn nhiều một lần."],
    ["Hiểu bản chất thì nhớ lâu hơn học vẹt."], ["Câu sai là tấm bản đồ dẫn tới điểm cao."],
    ["Làm thêm 10 câu nữa thôi, rồi nghỉ."], ["Mỗi câu đúng là thêm một viên gạch."],
    ["Lãi kép không chỉ có ở tiền: kiến thức cũng vậy."], ["Tiền có thể lạm phát, kiến thức thì không."],
    ["Uống ngụm nước, hít thở sâu, rồi làm tiếp."], ["Hôm nay cố một chút, mai thi nhẹ một chút."],
  ];
  const el = document.querySelector(".hieu small"); if (!el) return;
  let cu = -1; try { cu = +localStorage.getItem("tctt_trich"); } catch {}
  let i = Math.floor(Math.random() * Q.length); if (i === cu) i = (i + 1) % Q.length;
  try { localStorage.setItem("tctt_trich", i); } catch {}
  const [cau, ai] = Q[i];
  el.className = "trich"; el.textContent = "“" + cau + "”" + (ai ? " — " + ai : "");
  el.title = el.textContent;
})();

import React, { useEffect, useRef, useState } from "react";
import { Highlighter, Eraser } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { usePhong, VUNG_TO } from "./congCuThi.jsx";

/* Bài đọc có BÚT TÔ SÁNG (14/10, theo chủ dự án), như gạch chân trên tờ đề.
 *
 * 22/12 (Phần 3): bốn màu (vàng, xanh biển, hồng, xanh lá), gạch chân, xoá dấu. Bút chọn ở
 * thanh trên cùng của phòng thi (PhongCtx); bôi đen là tô bằng bút đang chọn. Phím tắt 1 2 3 4
 * U X khi đang bôi đen áp vào vùng chứa chỗ bôi (đăng ký ở VUNG_TO, PhanThi nghe phím).
 * Bấm vào chỗ đã tô để bỏ tô.
 *
 * Tô theo TỪNG NÚT CHỮ (không bọc cả thẻ <p>), nên bôi qua nhiều đoạn văn vẫn giữ đúng cấu
 * trúc HTML. React chỉ đặt innerHTML MỘT lần (giá trị ban đầu giữ trong useState): sau đó DOM
 * do chính bút tô sửa, và bản đã tô được nhớ theo bài trong phiên, để chuyển sang bài khác rồi
 * quay lại vẫn còn. Không gửi lên máy chủ. */
const DA_TO = new Map();   // khoá vùng → innerHTML đã tô (trong phiên)
/* 25/12: `ben` (phòng thi Nói) giữ vết bút cả khi tải lại trang, ở sessionStorage. Bản lưu là chính HTML của
   đề đã qua bút tô trong tab này, cùng mức tin cậy với đề. `quenVung` xoá khi nộp bài. */
const KHO_BEN = "mcf-to:";
const docBen = (id) => { try { return sessionStorage.getItem(KHO_BEN + id); } catch { return null; } };
export function quenVung(dau) {
  [...DA_TO.keys()].forEach((k) => { if (k.startsWith(dau)) DA_TO.delete(k); });
  try { Object.keys(sessionStorage).forEach((k) => { if (k.startsWith(KHO_BEN + dau)) sessionStorage.removeItem(k); }); } catch { /* */ }
}

export function toVung(range, goc, kieu) {
  const walker = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT);
  const ds = [];
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (range.intersectsNode(n) && n.nodeValue.trim()) ds.push(n);
  }
  for (const n of ds) {
    const dau = n === range.startContainer ? range.startOffset : 0;
    const cuoi = n === range.endContainer ? range.endOffset : n.nodeValue.length;
    if (dau >= cuoi) continue;
    let t = n;
    if (dau > 0) t = t.splitText(dau);
    if (cuoi - dau < t.nodeValue.length) t.splitText(cuoi - dau);
    /* Đã nằm trong một dấu: đổi kiểu dấu đó (tô lại màu khác) thay vì lồng thêm. */
    const cu = t.parentElement.closest("mark.de-to");
    if (cu && goc.contains(cu)) { cu.dataset.mau = kieu; continue; }
    const m = document.createElement("mark");
    m.className = "de-to";
    m.dataset.mau = kieu;
    t.parentNode.insertBefore(m, t);
    m.appendChild(t);
  }
  return ds.length > 0;
}

export function xoaTrong(range, goc) {
  let co = false;
  goc.querySelectorAll("mark.de-to").forEach((m) => {
    if (range.intersectsNode(m)) { m.replaceWith(...m.childNodes); co = true; }
  });
  goc.normalize();
  return co;
}

export default function VanBanToSang({ exId, html, className = "", nhom = false, ben = false }) {
  const goc = useRef(null);
  const phong = usePhong();
  const [butRieng, setButRieng] = useState("vang");
  /* Trong phòng thi bút do thanh trên cùng giữ; ngoài phòng thi (không có ngữ cảnh) dùng nút riêng. */
  const but = phong ? phong.but : butRieng;
  const [banDau] = useState(() => DA_TO.get(exId) ?? (ben ? docBen(exId) : null) ?? html);
  const [coTo, setCoTo] = useState(() => DA_TO.has(exId));
  const luu = () => { DA_TO.set(exId, goc.current.innerHTML); if (ben) { try { sessionStorage.setItem(KHO_BEN + exId, goc.current.innerHTML); } catch { /* */ } } setCoTo(!!goc.current.querySelector("mark.de-to")); };

  const apDung = (kieu) => {
    const sel = window.getSelection();
    if (!goc.current || !sel || sel.isCollapsed || !sel.rangeCount) return false;
    const r = sel.getRangeAt(0);
    if (!goc.current.contains(r.commonAncestorContainer)) return false;
    const xong = kieu === "xoa" ? xoaTrong(r, goc.current) : toVung(r, goc.current, kieu);
    if (xong) { sel.removeAllRanges(); luu(); }
    return xong;
  };
  const apRef = useRef(apDung);
  apRef.current = apDung;
  useEffect(() => {
    const vung = { goc, apDung: (k) => apRef.current(k) };
    VUNG_TO.add(vung);
    return () => { VUNG_TO.delete(vung); };
  }, []);

  /* mouseup tô xong rồi click mới tới: không để cú click đó gỡ ngay dấu vừa tô (tô lại màu trong một dấu cũ). */
  const vuaTo = useRef(false);
  const khiNha = () => { vuaTo.current = !!but && apDung(but); };
  const khiBam = (e) => {
    if (vuaTo.current) { vuaTo.current = false; return; }
    const m = e.target.closest?.("mark.de-to");
    if (!m || !window.getSelection()?.isCollapsed) return;
    m.replaceWith(...m.childNodes);
    goc.current.normalize();
    luu();
  };
  const xoaHet = () => {
    goc.current.querySelectorAll("mark.de-to").forEach((m) => m.replaceWith(...m.childNodes));
    goc.current.normalize();
    luu();
  };

  /* `nhom`: chỉ vùng chữ, không thanh nút (dùng cho consigne / tài liệu phụ trong phòng thi). */
  if (nhom) {
    return <div ref={goc} onMouseUp={khiNha} onTouchEnd={khiNha} onClick={khiBam} className={className} dangerouslySetInnerHTML={{ __html: banDau }} />;
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2" style={{ fontFamily: "inherit" }}>
        {!phong && (
          <button type="button" onClick={() => setButRieng((x) => (x ? null : "vang"))} aria-pressed={!!butRieng}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-none border-[1.5px] border-solid border-[#111] px-3 py-1 text-xs font-bold uppercase tracking-wide ${butRieng ? "bg-[#fde047] text-[#111]" : "bg-white text-[#555]"}`}>
            <Highlighter size={14} /> {butRieng ? tr("Bút tô sáng: bật", "Surligneur : activé", "Highlighter: on") : tr("Bút tô sáng: tắt", "Surligneur : désactivé", "Highlighter: off")}
          </button>
        )}
        {coTo && (
          <button type="button" onClick={xoaHet}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-none border-[1.5px] border-solid border-[#999] bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#555] hover:border-[#111] hover:text-[#111]">
            <Eraser size={14} /> {tr("Xoá mọi dấu", "Tout effacer", "Clear all")}
          </button>
        )}
        <span className="de-nhat text-[11px] italic">
          {phong
            ? (but ? tr("Bôi đen để đánh dấu bằng bút đang chọn. Phím tắt: 1 2 3 4 màu, U gạch chân, X xoá.", "Sélectionnez pour marquer. Raccourcis : 1 2 3 4 couleurs, U souligner, X effacer.", "Select to mark. Shortcuts: 1 2 3 4 colours, U underline, X erase.")
              : tr("Chọn một bút ở thanh trên, hoặc bôi đen rồi bấm 1 2 3 4, U, X.", "Choisissez un surligneur en haut, ou sélectionnez puis 1 2 3 4, U, X.", "Pick a pen above, or select then press 1 2 3 4, U, X."))
            : (butRieng ? tr("Bôi đen để tô, bấm vào chỗ tô để bỏ.", "Sélectionnez pour surligner, cliquez pour retirer.", "Select to highlight, click to remove.") : "")}
        </span>
      </div>
      <div ref={goc} onMouseUp={khiNha} onTouchEnd={khiNha} onClick={khiBam} className={className}
        dangerouslySetInnerHTML={{ __html: banDau }} />
    </div>
  );
}

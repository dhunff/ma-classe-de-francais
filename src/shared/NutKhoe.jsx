import React, { useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { tr } from "./i18n.jsx";

/* Nút mở thẻ chia sẻ (27/12). `the` do theTuLuotThi() / theTuPhieu() dựng, hoặc thẻ cột mốc; null thì không có nút: chưa có
 * điểm thật thì không có gì để khoe. Nội dung thẻ chốt lúc bấm, nên trang bên dưới vẽ lại cũng không làm ảnh vẽ lại.
 * Hộp thẻ nạp khi bấm lần đầu; nạp hỏng (mất mạng, tab cũ sau khi deploy) thì nói ra chứ không làm sập trang. */
const KIEU = {
  gon: "rounded-xl border-0 bg-primary-soft px-3 py-1.5 text-xs text-primary hover:bg-primary/15",
  kinh: "rounded-xl border border-solid border-white/40 bg-white/10 px-3.5 py-2 text-xs text-white hover:bg-white/20",
  /* Nền trắng chữ đậm cố định: nằm trên băng kết quả nhiều màu, đọc rõ ở cả bản sáng lẫn tối. */
  trang: "rounded-2xl border-0 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-md hover:-translate-y-0.5",
  vien: "rounded-2xl border-2 border-solid border-primary bg-surface px-5 py-2.5 text-sm text-primary hover:bg-primary-soft",
};

export default function NutKhoe({ the, kieu = "gon", icon: Hinh = Camera, className = "", children }) {
  const [Hop, setHop] = useState(null);
  const [mo, setMo] = useState(null);
  const [dang, setDang] = useState(false);
  const [hong, setHong] = useState(false);
  if (!the) return null;
  const bam = async (e) => {
    e.stopPropagation();
    if (dang) return;
    setHong(false);
    if (!Hop) {
      setDang(true);
      try { const m = await import("./ShareCardModal.jsx"); setHop(() => m.default); } catch { setHong(true); setDang(false); return; }
      setDang(false);
    }
    setMo(the);
  };
  return (
    <>
      <button type="button" onClick={bam} aria-haspopup="dialog"
        className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-sans font-extrabold transition ${KIEU[kieu]} ${className}`}>
        {dang ? <Loader2 size={15} className="mcf-spin shrink-0" aria-hidden /> : <Hinh size={15} className="shrink-0" aria-hidden />}
        {children ?? tr("Khoe kết quả / Lưu Story", "Partager / Enregistrer la story", "Share / Save story")}
      </button>
      {hong && <span role="alert" className="text-xs font-semibold">{tr("Chưa mở được thẻ. Tải lại trang rồi thử lại.", "Carte indisponible. Rechargez la page.", "Couldn't open the card. Reload the page.")}</span>}
      {mo && Hop && <Hop the={mo} onDong={() => setMo(null)} />}
    </>
  );
}

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Nút « Gợi ý » (Phần D chặng 6, migration 259). Mở từng bước một, không bao giờ cho đáp án.
 * Chỉ dựng khi câu có gợi ý đã duyệt (`tong` > 0). Không hiện số bước (không hiện số cho học sinh).
 * `khoa`: đã trả lời / đã nộp thì thôi xin thêm, các bước đã mở vẫn hiện. */
/* Kiểu ĐẦU CÂU (12/12, chủ dự án): truyền `children` là dòng tiêu đề câu (số + đề). Nút pill « Gợi ý »
 * đứng bên phải tiêu đề, khung gợi ý trượt mở ngay dưới tiêu đề, trên các phương án; bấm lại « Ẩn gợi ý »
 * để gập. Mỗi câu giữ trạng thái riêng. `onMo(qid)` báo lần đầu mở được gợi ý của câu (đếm ở màn kết quả).
 * Không truyền `children` thì giữ kiểu cũ (nút dưới câu), Ôn hôm nay vẫn dùng. */
export default function NutGoiY({ qid, tong, xem, khoa = false, mau, children, onMo }) {
  const [buoc, setBuoc] = useState([]);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState("");
  const [hien, setHien] = useState(false);
  const het = buoc.length >= tong;
  const mo = async () => {
    if (dang || het || khoa) return;
    setDang(true); setLoi("");
    const r = await xem(qid, buoc.length + 1);
    setDang(false);
    if (r?.ok && r.chu) { setBuoc((b) => [...b, r.chu]); setHien(true); if (!buoc.length) onMo?.(qid); }
    else if (r?.ly_do === "qua_han_muc") setLoi(tr("Hôm nay bạn đã mở rất nhiều gợi ý. Thử tự làm câu này nhé.", "Vous avez ouvert beaucoup d'indices aujourd'hui. Essayez seul cette fois.", "You've opened many hints today. Try this one on your own."));
    else setLoi(tr("Chưa mở được gợi ý. Kiểm tra mạng rồi bấm lại.", "Indice indisponible. Vérifiez la connexion et réessayez.", "Couldn't open the hint. Check your connection and try again."));
  };
  if (children !== undefined) {
    if (!tong) return <div className="mb-3 last:mb-0">{children}</div>;
    const coNut = buoc.length > 0 || !khoa;
    const bam = (e) => {
      e.preventDefault(); e.stopPropagation();
      if (hien) setHien(false);
      else if (buoc.length) setHien(true);
      else mo();
    };
    return (
      <div className="mb-3 last:mb-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">{children}</div>
          {coNut && (
            <button type="button" onClick={bam} disabled={dang} aria-expanded={hien}
              className={"inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-solid px-2.5 py-1 font-sans text-xs font-bold transition-colors disabled:opacity-60 "
                + (hien ? "border-warn bg-warn-soft text-ink" : "border-line bg-surface text-soft hover:border-warn hover:text-ink")}>
              <Lightbulb size={14} strokeWidth={1.75} className={hien ? "text-warn" : ""} aria-hidden="true" />
              {dang ? tr("Đang mở…", "Ouverture…", "Opening…") : hien ? tr("Ẩn gợi ý", "Masquer l'indice", "Hide hint") : tr("Gợi ý", "Indice", "Hint")}
            </button>
          )}
        </div>
        <div className="grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none"
          style={{ gridTemplateRows: hien || loi ? "1fr" : "0fr", opacity: hien || loi ? 1 : 0 }}>
          <div className="min-h-0 overflow-hidden">
            {buoc.length > 0 && (
              <div className="mt-2 rounded-r-xl border-0 border-l-4 border-solid border-warn bg-warn-soft px-3 py-2 text-[14.5px] leading-relaxed text-ink">
                {buoc.map((b, i) => <p key={i} className="m-0 [&+p]:mt-1.5">{b}</p>)}
                {!het && !khoa && (
                  <button type="button" onClick={(e) => { e.stopPropagation(); mo(); }} disabled={dang}
                    className="mt-1 cursor-pointer border-0 bg-transparent p-0 font-sans text-sm font-bold text-warn underline disabled:opacity-60">
                    {tr("Gợi ý tiếp", "Indice suivant", "Next hint")}
                  </button>
                )}
              </div>
            )}
            {loi && <p role="alert" className="m-0 mt-1 text-sm font-semibold text-danger">{loi}</p>}
          </div>
        </div>
      </div>
    );
  }
  if (!tong) return null;
  return (
    <div className="mt-3">
      {buoc.length > 0 && (
        <ol className="m-0 mb-2 grid list-none gap-2 p-0">
          {buoc.map((b, i) => (
            <li key={i} className="flex gap-2 rounded-2xl bg-warn-soft px-3 py-2 text-sm leading-relaxed text-ink">
              <Lightbulb size={16} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />
              <span className="min-w-0">{b}</span>
            </li>
          ))}
        </ol>
      )}
      {!het && !khoa && (
        <button type="button" onClick={mo} disabled={dang}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-3 py-1.5 font-sans text-sm font-bold text-ink hover:bg-surface2 disabled:opacity-60"
          style={mau ? { borderColor: mau } : undefined}>
          <Lightbulb size={15} aria-hidden="true" />
          {dang ? tr("Đang mở…", "Ouverture…", "Opening…") : buoc.length ? tr("Gợi ý tiếp", "Indice suivant", "Next hint") : tr("Gợi ý", "Indice", "Hint")}
        </button>
      )}
      {loi && <p role="alert" className="m-0 mt-1 text-sm font-semibold text-danger">{loi}</p>}
    </div>
  );
}

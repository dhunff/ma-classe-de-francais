import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Nút « Gợi ý » (Phần D chặng 6, migration 259). Mở từng bước một, không bao giờ cho đáp án.
 * Chỉ dựng khi câu có gợi ý đã duyệt (`tong` > 0). Không hiện số bước (không hiện số cho học sinh).
 * `khoa`: đã trả lời / đã nộp thì thôi xin thêm, các bước đã mở vẫn hiện. */
export default function NutGoiY({ qid, tong, xem, khoa = false, mau }) {
  const [buoc, setBuoc] = useState([]);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState("");
  if (!tong) return null;
  const het = buoc.length >= tong;
  const mo = async () => {
    if (dang || het || khoa) return;
    setDang(true); setLoi("");
    const r = await xem(qid, buoc.length + 1);
    setDang(false);
    if (r?.ok && r.chu) setBuoc((b) => [...b, r.chu]);
    else if (r?.ly_do === "qua_han_muc") setLoi(tr("Hôm nay bạn đã mở rất nhiều gợi ý. Thử tự làm câu này nhé.", "Vous avez ouvert beaucoup d'indices aujourd'hui. Essayez seul cette fois.", "You've opened many hints today. Try this one on your own."));
    else setLoi(tr("Chưa mở được gợi ý. Kiểm tra mạng rồi bấm lại.", "Indice indisponible. Vérifiez la connexion et réessayez.", "Couldn't open the hint. Check your connection and try again."));
  };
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

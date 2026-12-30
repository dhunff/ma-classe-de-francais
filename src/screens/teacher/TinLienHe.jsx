import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Mail, Phone, RefreshCw } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { TheTrong } from "../../shared/TheNoiDung.jsx";
import { O_TimNhanh } from "../../shared/TheQuanTri.jsx";
import { docLienHe } from "../../shared/lienHe.js";
import { khongDau } from "./bangDungChung.jsx";

/* « Tin liên hệ » (30/12, chủ dự án): tin gửi từ form « Liên hệ » cuối trang FAQ, Điều khoản, Bảo mật. Mỗi tin được ghi vào
   bảng `leads` trước khi chuyển tới hộp thư, nên màn này vẫn đủ tin khi email chuyển tiếp hỏng.
   Chỉ đọc: không vai nào có quyền xoá bảng này từ web. Cột `nguon` mang IP người gửi, cố ý không hiện.
   `thu`: danh sách dựng sẵn cho /preview.html (không gọi mạng). */
const GIOI_HAN = 200;

/* gui-y-kien ghi chủ đề ở đầu nội dung: « [Góp ý] … ». */
const tachChuDe = (s) => {
  const m = String(s ?? "").match(/^\[([^\]\n]{1,30})\]\s*([\s\S]*)$/);
  return m ? { chuDe: m[1], chu: m[2] } : { chuDe: "", chu: String(s ?? "") };
};
const TEN_CHU_DE = () => ({
  "Góp ý": tr("Góp ý", "Suggestion", "Feedback"), "Báo lỗi": tr("Báo lỗi", "Signaler une erreur", "Report a problem"),
  "Thanh toán / VIP": tr("Thanh toán / VIP", "Paiement / VIP", "Payment / VIP"), "Bản quyền": tr("Bản quyền", "Droits d'auteur", "Copyright"), "Khác": tr("Khác", "Autre", "Other"),
});

export default function TinLienHe({ thu }) {
  const [ds, setDs] = useState(thu ?? null);
  const [hong, setHong] = useState(false);
  const [dang, setDang] = useState(false);
  const [tim, setTim] = useState("");

  const tai = useCallback(async () => {
    if (thu) return;
    setDang(true);
    const r = await docLienHe(GIOI_HAN).catch(() => null);
    setDang(false);
    setHong(r === null);
    if (r) setDs(r);
  }, [thu]);
  useEffect(() => { tai(); }, [tai]);

  const ten = TEN_CHU_DE();
  const k = khongDau(tim.trim());
  const loc = (ds ?? []).filter((r) => !k || khongDau(`${r.ho_ten} ${r.email} ${r.dien_thoai ?? ""} ${r.noi_dung ?? ""}`).includes(k));

  return (
    <div className="mx-auto max-w-5xl pb-16">
      <DaiDauTrang kieu="gv_tin" cam="chao" gon tieuDe={tr("Tin liên hệ", "Messages reçus", "Contact messages")}
        moTa={tr("Tin gửi từ form Liên hệ ở cuối trang FAQ, Điều khoản và Bảo mật. Mỗi tin cũng được chuyển tới hộp thư; bản ở đây vẫn còn khi email không tới.", "Messages du formulaire Contact des pages FAQ, Conditions et Confidentialité. Ils sont aussi transmis par e-mail ; la copie reste ici si l'e-mail n'arrive pas.", "Messages from the Contact form on the FAQ, Terms and Privacy pages. They are also forwarded by email; the copy here stays if the email doesn't arrive.")} />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <O_TimNhanh value={tim} onChange={setTim} placeholder={tr("Tìm theo tên, email, nội dung…", "Chercher par nom, e-mail, message…", "Search by name, email, message…")} className="w-full sm:w-80" />
        <button type="button" onClick={tai} disabled={dang}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-3.5 font-sans text-xs font-bold text-ink hover:border-primary hover:text-primary disabled:opacity-60">
          {dang ? <Loader2 size={14} className="mcf-spin" /> : <RefreshCw size={14} />} {tr("Tải lại", "Actualiser", "Refresh")}
        </button>
      </div>

      {hong && <p role="alert" className="m-0 mt-4 rounded-xl bg-danger-soft p-3 text-sm text-danger">{tr("Không đọc được tin liên hệ. Bấm « Tải lại » để thử lần nữa.", "Impossible de lire les messages. Cliquez sur « Actualiser ».", "Couldn't load the messages. Press “Refresh” to try again.")}</p>}
      {ds === null ? !hong && <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
        : ds.length === 0 ? <TheTrong Icon={Mail} tieuDe={tr("Chưa có tin nào.", "Aucun message.", "No messages yet.")} />
        : loc.length === 0 ? <p className="m-0 mt-4 text-sm text-soft">{tr("Không có tin nào khớp.", "Aucun message ne correspond.", "No matching message.")}</p>
        : (
          <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-3 p-0">
            {loc.map((r) => {
              const { chuDe, chu } = tachChuDe(r.noi_dung);
              return (
                <li key={r.id} className="min-w-0 rounded-2xl border border-solid border-line bg-surface p-4 shadow-sm">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="min-w-0 break-words text-sm font-extrabold text-ink">{r.ho_ten}</span>
                    {chuDe && <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-bold text-primary">{ten[chuDe] ?? chuDe}</span>}
                    <span className="text-[11.5px] tabular-nums text-soft sm:ml-auto">{new Date(r.created_at).toLocaleString()}</span>
                  </div>
                  <p className="m-0 mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">{chu || <span className="text-soft">{tr("(không có nội dung)", "(sans message)", "(no message)")}</span>}</p>
                  <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold">
                    <a href={`mailto:${encodeURIComponent(r.email).replace(/%40/g, "@")}`} className="inline-flex min-w-0 items-center gap-1.5 text-primary"><Mail size={14} aria-hidden className="shrink-0" /><span className="min-w-0 break-all">{r.email}</span></a>
                    {r.dien_thoai && <span className="inline-flex items-center gap-1.5 text-soft"><Phone size={14} aria-hidden /> {r.dien_thoai}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      {ds?.length === GIOI_HAN && <p className="m-0 mt-4 text-xs text-soft">{tr(`Chỉ hiện ${GIOI_HAN} tin mới nhất.`, `Seuls les ${GIOI_HAN} derniers messages sont affichés.`, `Only the latest ${GIOI_HAN} messages are shown.`)}</p>}
    </div>
  );
}

import React, { useState } from "react";
import { Languages, Headphones, MessageCircle } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Khoi, KhoiBang, NutNghe } from "../../shared/KhoiNoiDung.jsx";

/* Khối đọc của Giáo trình (08/12/2026, docs/thiet-ke-giao-trinh-A1.md mục 4.3). Chín loại khối của
 * « Học ngữ pháp » đi thẳng qua Khoi (shared/KhoiNoiDung.jsx); file này thêm năm loại riêng:
 *   hoiThoai  { tieuDe?, luot: [{ ai, fr, vi }] }       bản dịch ẩn sau nút
 *   audio     { tieuDe?, url, chepLoi: [câu] }           bản chép lời CHỈ hiện khi đã làm bài tập đi kèm
 *   hinh      { src, alt, chuThich? }
 *   mauCau    { tieuDe?, hang: [[chức năng, lịch sự, thân mật]] }
 *   tuDanhGia { muc: [{ ma, fr, vi }] }                  phiếu « Je peux… », không thành điểm */

function HoiThoai({ k }) {
  const [dich, setDich] = useState(false);
  return (
    <div className="my-4 rounded-2xl border border-solid border-line bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <MessageCircle size={16} className="text-primary" />
        {k.tieuDe && <p className="m-0 flex-1 text-sm font-extrabold text-ink">{k.tieuDe}</p>}
        <button type="button" onClick={() => setDich((v) => !v)} aria-pressed={dich}
          className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-3 py-1 font-sans text-xs font-bold text-ink hover:border-primary">
          <Languages size={13} /> {dich ? tr("Ẩn bản dịch", "Masquer la traduction", "Hide translation") : tr("Xem bản dịch", "Voir la traduction", "Show translation")}
        </button>
      </div>
      <ul className="m-0 grid list-none gap-2 p-0">
        {k.luot.map((l, i) => (
          <li key={i} className="text-sm">
            <span className="block text-xs font-bold text-primary">{l.ai}</span>
            <span className="block">
              <span lang="fr" className="text-ink">{l.fr}</span><NutNghe cau={l.fr} />
              {dich && l.vi && <span className="block text-xs text-soft">{l.vi}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AudioGT({ k, daLam }) {
  const chepLoi = Array.isArray(k.chepLoi) ? k.chepLoi : k.chepLoi ? [k.chepLoi] : [];
  return (
    <div className="my-4 rounded-2xl bg-surface2 p-4">
      <p className="m-0 mb-2 flex items-center gap-1.5 text-sm font-extrabold text-ink"><Headphones size={15} className="text-primary" /> {k.tieuDe || tr("Nghe", "Écoutez", "Listen")}</p>
      {k.url ? <audio controls preload="none" src={k.url} className="w-full" /> : <p className="m-0 text-sm text-soft">{tr("Audio đang được thu.", "Audio en préparation.", "Audio being recorded.")}</p>}
      {/* Bản chép lời là đáp án trá hình của bài nghe: chỉ hiện sau khi làm xong bài tập của bài học. */}
      {chepLoi.length > 0 && (daLam ? (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-bold text-primary">{tr("Bản chép lời", "Transcription", "Transcript")}</summary>
          <ul className="m-0 mt-2 grid list-none gap-1 p-0">{chepLoi.map((c, i) => <li key={i} lang="fr" className="text-sm text-ink">{c}</li>)}</ul>
        </details>
      ) : (
        <p className="m-0 mt-2 text-xs text-soft">{tr("Bản chép lời mở sau khi bạn làm bài tập của bài này.", "La transcription s'affiche après les exercices.", "The transcript opens after you do this lesson's exercises.")}</p>
      ))}
    </div>
  );
}

function Hinh({ k }) {
  return (
    <figure className="my-4 mx-0">
      <img src={k.src} alt={k.alt || ""} loading="lazy" className="block max-h-80 max-w-full rounded-2xl border border-solid border-line" />
      {k.chuThich && <figcaption className="mt-1 text-xs text-soft">{k.chuThich}</figcaption>}
    </figure>
  );
}

const MUC = () => [["tot", tr("Tốt", "Bien", "Good")], ["tam", tr("Tạm được", "Moyen", "So-so")], ["chua", tr("Chưa", "Pas encore", "Not yet")]];

function TuDanhGia({ k, giaTri, onLuu }) {
  const [chon, setChon] = useState(giaTri || {});
  const [trangThai, setTrangThai] = useState(null);
  const dat = async (ma, m) => {
    const moi = { ...chon, [ma]: m };
    setChon(moi);
    if (!onLuu) return;
    setTrangThai("dang");
    try { await onLuu(moi); setTrangThai("xong"); } catch { setTrangThai("loi"); }
  };
  return (
    <div className="my-4 rounded-2xl border border-solid border-line bg-surface p-4">
      <ul className="m-0 grid list-none gap-3 p-0">
        {k.muc.map((x) => (
          <li key={x.ma} className="flex flex-wrap items-center gap-2">
            <span className="min-w-[12rem] flex-1 text-sm"><span lang="fr" className="font-bold text-ink">{x.fr}</span>{x.vi && <span className="block text-xs text-soft">{x.vi}</span>}</span>
            <span className="flex gap-1" role="radiogroup" aria-label={x.fr}>
              {MUC().map(([m, ten]) => (
                <button key={m} type="button" role="radio" aria-checked={chon[x.ma] === m} onClick={() => dat(x.ma, m)}
                  className={`cursor-pointer rounded-full border border-solid px-3 py-1 font-sans text-xs font-bold ${chon[x.ma] === m ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink hover:border-primary"}`}>
                  {ten}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      {trangThai === "loi" && <p className="m-0 mt-3 text-xs font-bold text-danger">{tr("Chưa lưu được, bạn chọn lại nhé.", "Non enregistré, réessayez.", "Not saved, please try again.")}</p>}
      {trangThai === "xong" && <p className="m-0 mt-3 text-xs font-bold text-ok">{tr("Đã lưu.", "Enregistré.", "Saved.")}</p>}
    </div>
  );
}

export function KhoiGT({ k, daLam = false, tuDanhGia, onLuuTuDanhGia }) {
  if (k.loai === "hoiThoai") return <HoiThoai k={k} />;
  if (k.loai === "audio") return <AudioGT k={k} daLam={daLam} />;
  if (k.loai === "hinh") return <Hinh k={k} />;
  if (k.loai === "mauCau") return <KhoiBang k={{ tieuDe: k.tieuDe, cot: [tr("Chức năng", "Fonction", "Function"), tr("Lịch sự (vous)", "Formel (vous)", "Formal (vous)"), tr("Thân mật (tu)", "Familier (tu)", "Informal (tu)")], hang: k.hang }} tuongTac />;
  if (k.loai === "bang") return <KhoiBang k={k} tuongTac />;
  if (k.loai === "tuDanhGia") return <TuDanhGia k={k} giaTri={tuDanhGia} onLuu={onLuuTuDanhGia} />;
  return <Khoi k={k} />;
}

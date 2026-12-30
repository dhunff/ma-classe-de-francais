import React, { useEffect, useState } from "react";
import { tr } from "../../shared/i18n.jsx";
import { fmtPrice } from "../../shared/access.js";
import { supabase } from "../../storageShim.js";

/* Tiền đã về mà máy không cấp được VIP (26/12, bảng thanh_toan_treo, migration 326). Không có dòng nào chờ
 * xử lý thì không hiện gì. Cấp VIP tay ở bảng bên dưới rồi bấm « Đã xử lý ». */
const LY_DO = () => ({
  thieu_tien: tr("Thiếu tiền so với giá gói", "Montant insuffisant", "Amount too low"),
  goi_da_dung: tr("Mua gói 7 ngày lần thứ hai", "Offre 7 jours déjà utilisée", "7-day plan already used"),
  khong_co_goi: tr("Không nhận ra gói", "Offre inconnue", "Unknown plan"),
  hoa_hong_loi: tr("VIP đã cấp, hoa hồng giáo viên chưa ghi", "VIP accordé, commission non enregistrée", "VIP granted, commission not recorded"),
  student_not_found: tr("Không tìm thấy học sinh", "Élève introuvable", "Student not found"),
  memo_unrecognised: tr("Chưa nhận ra nội dung, có thể không phải tiền mua VIP", "Libellé non reconnu, peut-être sans lien avec le VIP", "Reference not recognised, may not be a VIP payment"),
  vip_student_ambiguous: tr("Nhiều học sinh trùng tên", "Plusieurs élèves du même nom", "Several students share this name"),
  /* Mua bộ flashcard (30/12): mở quyền bộ thẻ cho học sinh ở trang soạn Flashcard. */
  deck_thieu_tien: tr("Bộ flashcard: thiếu tiền so với giá", "Flashcards : montant insuffisant", "Flashcards: amount too low"),
  deck_bo_khong_ban: tr("Bộ flashcard: bộ này không còn bán", "Flashcards : ce lot n'est plus en vente", "Flashcards: this deck is no longer sold"),
  deck_student_ambiguous: tr("Bộ flashcard: nhiều học sinh trùng tên", "Flashcards : plusieurs élèves du même nom", "Flashcards: several students share this name"),
  deck_student_not_found: tr("Bộ flashcard: không tìm thấy học sinh", "Flashcards : élève introuvable", "Flashcards: student not found"),
  deck_ambiguous: tr("Bộ flashcard: hai bộ trùng mã", "Flashcards : deux lots ont le même code", "Flashcards: two decks share this code"),
  deck_rejected: tr("Bộ flashcard: chưa mở được", "Flashcards : accès non ouvert", "Flashcards: access not granted"),
});

export default function ThanhToanTreo({ thu, onDoi }) {
  const [ds, setDs] = useState(thu ?? []);
  const [loi, setLoi] = useState("");
  const tai = () => supabase.from("thanh_toan_treo").select("ref, noi_dung, so_tien, ly_do, luc, profiles(name)").eq("da_xu_ly", false).order("luc", { ascending: false }).limit(50)
    .then(({ data }) => setDs(data ?? []), () => {});
  useEffect(() => { if (!thu) tai(); }, [thu]);
  if (!ds.length) return null;
  const xong = async (ref) => {
    if (thu) return;
    const { data, error } = await supabase.rpc("gv_xong_thanh_toan_treo", { p_ref: ref });
    if (error || !data?.ok) { setLoi(error?.message ?? tr("Không lưu được.", "Non enregistré.", "Couldn't save.")); return; }
    setLoi(""); tai(); onDoi?.();
  };
  return (
    <div className="mb-3 rounded-2xl bg-warn-soft p-3.5">
      <h3 className="m-0 text-sm font-extrabold text-ink">{tr("Tiền đã về nhưng chưa cấp được VIP hoặc flashcard", "Paiements reçus, VIP ou flashcards non activés", "Payments received, VIP or flashcards not granted")}</h3>
      {loi && <p role="alert" className="m-0 mt-2 text-sm font-semibold text-danger">{loi}</p>}
      <ul className="m-0 mt-2 list-none p-0">
        {ds.map((d) => (
          <li key={d.ref} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-0 border-t border-solid border-line py-2 text-sm text-ink first:border-t-0">
            <strong className="tabular-nums">{fmtPrice(d.so_tien)}</strong>
            <span className="min-w-[10rem] flex-1 break-words">{d.profiles?.name ? `${d.profiles.name}: ` : ""}{d.noi_dung}</span>
            <span className="text-soft">{LY_DO()[d.ly_do] ?? d.ly_do}</span>
            <span className="tabular-nums text-soft">{new Date(d.luc).toLocaleString("vi-VN")}</span>
            <button type="button" onClick={() => xong(d.ref)} className="h-8 cursor-pointer rounded-lg border border-solid border-line bg-surface px-3 font-sans text-xs font-bold text-ink hover:text-primary">{tr("Đã xử lý", "Traité", "Done")}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

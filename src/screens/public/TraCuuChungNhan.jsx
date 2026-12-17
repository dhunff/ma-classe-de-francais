import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, SearchX, Loader2 } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import { dinhGio } from "../giaoTrinh/ChungNhanA1.jsx";

/* Trang tra cứu chứng nhận Giáo trình (17/12/2026): mã QR trên tờ chứng nhận trỏ tới /chung-nhan/<mã>.
 * Công khai, không cần đăng nhập; đọc qua rpc tra_cuu_chung_nhan (migration 291), chỉ trả tên, cấp, giờ học, ngày. */
export default function TraCuuChungNhan() {
  const { ma } = useParams();
  const [tt, setTt] = useState({ dang: true });
  useEffect(() => {
    let con = true;
    supabase.rpc("tra_cuu_chung_nhan", { p_ma: ma || "" }).then(({ data, error }) => {
      if (con) setTt(error ? { loi: true } : { cn: data || null });
    });
    return () => { con = false; };
  }, [ma]);
  const cn = tt.cn;
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg p-4 font-sans">
      <div className="w-full max-w-md rounded-3xl bg-surface p-6 shadow-xl">
        <Link to="/" className="mb-5 inline-flex items-center gap-2 font-extrabold text-ink no-underline">
          <img src="/logo-fracile.webp" alt="" width={30} height={30} className="rounded-lg" />FRACILE
        </Link>
        {tt.dang ? (
          <p className="m-0 flex items-center gap-2 text-soft"><Loader2 size={18} className="animate-spin" />{tr("Đang tra cứu…", "Vérification…", "Checking…")}</p>
        ) : cn ? (
          <>
            <p className="m-0 flex items-center gap-2 text-lg font-extrabold text-ok"><BadgeCheck size={22} />{tr("Chứng nhận hợp lệ", "Certificat valide", "Valid certificate")}</p>
            <p className="m-0 mt-4 text-3xl [font-family:Georgia,serif] font-bold italic text-ink">{cn.ten}</p>
            <p className="m-0 mt-1 text-soft">{tr(`đã hoàn thành Giáo trình DELF ${cn.cap} tại Fracile.`, `a terminé le parcours DELF ${cn.cap} sur Fracile.`, `completed the DELF ${cn.cap} course at Fracile.`)}</p>
            <dl className="m-0 mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-soft">{tr("Mã chứng nhận", "N° de certificat", "Certificate no.")}</dt><dd className="m-0 font-bold text-ink">{cn.ma}</dd>
              <dt className="text-soft">{tr("Thời gian học", "Temps d'étude", "Study time")}</dt><dd className="m-0 font-bold text-ink">{dinhGio(cn.phut)}</dd>
              <dt className="text-soft">{tr("Ngày cấp", "Délivré le", "Issued on")}</dt><dd className="m-0 font-bold text-ink">{new Date(cn.cap_luc).toLocaleDateString("vi-VN")}</dd>
            </dl>
            <p className="m-0 mt-5 text-xs text-soft">{tr("Thời gian học là thời gian làm bài đo được trên Fracile. Đây là chứng nhận hoàn thành khoá học, không phải bằng DELF.", "Le temps d'étude est le temps d'exercice mesuré sur Fracile. Certificat de fin de parcours, ce n'est pas un diplôme DELF.", "Study time is the exercise time measured on Fracile. This is a course completion certificate, not a DELF diploma.")}</p>
          </>
        ) : (
          <>
            <p className="m-0 flex items-center gap-2 text-lg font-extrabold text-danger"><SearchX size={22} />{tt.loi ? tr("Không tra cứu được", "Vérification impossible", "Lookup failed") : tr("Không tìm thấy chứng nhận", "Certificat introuvable", "Certificate not found")}</p>
            <p className="m-0 mt-2 text-soft">{tt.loi
              ? tr("Kiểm tra kết nối mạng rồi tải lại trang.", "Vérifiez la connexion puis rechargez la page.", "Check your connection and reload the page.")
              : tr(`Không có chứng nhận nào mang mã « ${ma} ».`, `Aucun certificat ne porte le numéro « ${ma} ».`, `No certificate has the number « ${ma} ».`)}</p>
          </>
        )}
      </div>
    </div>
  );
}

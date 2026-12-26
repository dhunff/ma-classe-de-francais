import React, { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Lượt thi thử (07/10; đổi 26/12, migration 326): 2 lượt cả đề mỗi TUẦN. Bấm « Bắt đầu » chưa mất lượt; lượt chỉ
 * tính khi đã nộp một phần hoặc ở trong phòng thi từ 5 phút (máy chủ tính, xem _luot_thi_tuan). Ba mảnh giao diện:
 *
 *   · (HopBatDau cũ đã gỡ 21/12: thay bằng Sảnh trước giờ thi, SanhThi.jsx, migration 304
 *                  chỉ tính lượt khi thi CẢ ĐỀ.)
 *   · HopThoat   : khi học sinh định rời bài thi đang dở.
 *   · useGiuPhongThi : chặn nút Back của trình duyệt (mở HopThoat thay vì rời
 *                  trang) và hiện hộp xác nhận của trình duyệt khi đóng tab/F5.
 *                  Trình duyệt KHÔNG cho tự viết chữ trong hộp đóng tab, nên
 *                  luật lượt được nói trước ở sảnh. */

function Nen({ children }) {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[300] grid place-items-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl bg-surface p-6 shadow-2xl">{children}</div>
    </div>
  );
}

/* 16/11 (chủ dự án): tổng thời gian thi hiện « X giờ Y phút », không hiện một số phút lớn (270 phút). */
export function gioPhut(ph) {
  const g = Math.floor(ph / 60), p = ph % 60;
  if (!g) return `${p} ${tr("phút", "min", "min")}`;
  if (!p) return `${g} ${tr("giờ", "h", "h")}`;
  return `${g} ${tr("giờ", "h", "h")} ${p}${tr(" phút", "", " min")}`;
}

/* 22/12 (Phần 3): thi CẢ ĐỀ thì có thể mất lượt (`tuan`: luật 326; không thì luật cũ, mất ngay); thi LẺ một kỹ năng thì không
   (bat_dau_thi với p_ky_nang không tính hạn mức, migration 304), nên hộp nói khác hẳn. */
export function HopThoat({ onO, onThoat, le = false, tuan = false, vip = false }) {
  return (
    <Nen>
      <div className="flex items-center gap-3">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${le ? "bg-warn-soft text-warn" : "bg-danger-soft text-danger"}`}><AlertTriangle size={22} /></span>
        <h2 className="m-0 text-lg font-extrabold text-ink">
          {le ? tr("Thoát khỏi phòng luyện kỹ năng này?", "Quitter cette salle d'entraînement ?", "Leave this skill practice room?")
            : tr("Bạn vẫn chưa làm xong bài thi", "Vous n'avez pas terminé l'examen", "You haven't finished the exam")}
        </h2>
      </div>
      {le ? (
        <p className="m-0 mt-3 text-sm leading-relaxed text-ink">
          <strong>{tr("Không bị trừ lượt thi.", "Aucun essai n'est décompté.", "No attempt is used.")}</strong>{" "}
          {tr("Phần đang làm sẽ không được lưu.", "La partie en cours ne sera pas enregistrée.", "The part in progress won't be saved.")}
        </p>
      ) : tuan ? (
        <p className="m-0 mt-3 text-sm leading-relaxed text-ink">
          {!vip && <>{tr("Lượt thi này được tính vào tuần nếu bạn đã nộp ít nhất một phần hoặc đã làm từ 5 phút.", "Cet essai compte pour la semaine si vous avez rendu au moins une partie ou passé 5 minutes dans la salle.", "This attempt counts towards your week if you've submitted at least one part or spent 5 minutes in the room.")}{" "}</>}
          {tr("Phần đã nộp vẫn được lưu, phần đang làm thì không.", "Les parties déjà rendues sont enregistrées, pas celle en cours.", "Parts already submitted are saved; the current one is not.")}
        </p>
      ) : (
        <p className="m-0 mt-3 text-sm leading-relaxed text-ink">
          {tr("Thoát bây giờ sẽ", "Quitter maintenant", "Leaving now will")} <strong>{tr("mất 1 lượt thi trong ngày", "vous fait perdre 1 essai du jour", "cost you 1 daily attempt")}</strong>{tr(". Phần đã nộp vẫn được lưu, phần đang làm thì không.", ". Les parties déjà rendues sont enregistrées, pas celle en cours.", ". Parts already submitted are saved; the current one is not.")}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onThoat}
          className="h-10 cursor-pointer rounded-full border border-solid border-danger bg-surface px-5 font-sans text-sm font-bold text-danger">{tr("Vẫn thoát", "Quitter quand même", "Leave anyway")}</button>
        <button type="button" onClick={onO} autoFocus
          className="h-10 cursor-pointer rounded-full border-0 bg-primary px-5 font-sans text-sm font-bold text-on-primary">{tr("Tiếp tục làm bài", "Continuer l'examen", "Keep going")}</button>
      </div>
    </Nen>
  );
}

export function useGiuPhongThi(dangThi, onMuonThoat) {
  const cb = useRef(onMuonThoat);
  cb.current = onMuonThoat;
  useEffect(() => {
    if (!dangThi) return;
    const truocKhiDong = (e) => { e.preventDefault(); e.returnValue = ""; };
    /* Đẩy một mốc lịch sử giả: bấm Back chỉ lùi về mốc đó, ta mở hộp cảnh
       báo và đẩy mốc lại — trang không rời đi. */
    /* 22/12: bài luyện cũng dùng, vào ra nhiều bài liền nhau: mốc cũ còn đó thì dùng lại, không chồng thêm. */
    if (!window.history.state?.phongThi) window.history.pushState({ phongThi: true }, "");
    const quayLai = () => { window.history.pushState({ phongThi: true }, ""); cb.current?.(); };
    window.addEventListener("beforeunload", truocKhiDong);
    window.addEventListener("popstate", quayLai);
    return () => {
      window.removeEventListener("beforeunload", truocKhiDong);
      window.removeEventListener("popstate", quayLai);
    };
  }, [dangThi]);
}

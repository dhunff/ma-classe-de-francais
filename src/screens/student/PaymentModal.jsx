import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Info, Loader2, CheckCircle2 } from "lucide-react";
import { useT, tr } from "../../shared/i18n.jsx";
import { fmtPrice, paymentMemo, vietQrUrl } from "../../shared/access.js";
import { supabase } from "../../storageShim.js";
import BangGiaVip from "./BangGiaVip.jsx";
import ThanhToanVip from "./ThanhToanVip.jsx";
import DongCk from "./dongChuyenKhoan.jsx";

/* Hộp thanh toán. Gói VIP: ThanhToanVip (chọn gói, mã ưu đãi, VietQR, MoMo) và bảng so quyền lợi BangGiaVip.
   Bài lẻ, bộ Flashcard: chỉ chuyển khoản, phần MuaLe bên dưới. */
export default function PaymentModal({ ex, student, config, onClose, onUnlocked }) {
  const t = useT();
  const [xemGia, setXemGia] = useState(!!ex.laVip && !ex.thangTra);
  /* Đã sang bước thanh toán thì giữ nó sống khi quay lại xem bảng so sánh: còn mã ưu đãi, đơn MoMo và mốc chờ tiền. */
  const [daMo, setDaMo] = useState(!xemGia);
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return createPortal(
    <div className="mcf-float fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-ink/50 p-4"
      onClick={onClose} role="dialog" aria-modal="true" aria-label={ex.laVip ? tr("Thanh toán gói VIP", "Paiement de l'offre VIP", "Pay for VIP") : t("pay.title")}>
      {!ex.laVip ? <MuaLe ex={ex} student={student} config={config} onClose={onClose} onUnlocked={onUnlocked} />
        : (
          <>
            {xemGia && <BangGiaVip onDangKy={() => { setDaMo(true); setXemGia(false); }} onClose={onClose} />}
            {daMo && (
              <div className={xemGia ? "hidden" : "contents"}>
                <ThanhToanVip ex={ex} student={student} config={config} onClose={onClose} onUnlocked={onUnlocked} onSoSanh={() => setXemGia(true)} />
              </div>
            )}
          </>
        )}
    </div>,
    document.body,
  );
}

function MuaLe({ ex, student, config, onClose, onUnlocked }) {
  const t = useT();
  const memo = paymentMemo(student, ex.id);
  const qr = vietQrUrl(config, ex.price, memo);
  const [paid, setPaid] = useState(false);

  /* Hỏi lại máy chủ mỗi 4 giây xem webhook SePay đã ghi quyền chưa. Đọc thẳng exercise_access: migration 001 cho đọc
     và chặn mọi lệnh ghi, nên client hỏi được mà không tự cấp quyền cho mình. Dừng hẳn khi thấy đã trả. */
  useEffect(() => {
    if (paid) return;
    let cancelled = false;
    const check = async () => {
      /* Bộ Flashcard (130): quyền nằm ở the_bo_quyen, học sinh đọc được dòng của mình. */
      const { data } = ex.laBo
        ? await supabase.from("the_bo_quyen").select("bo_id").eq("bo_id", ex.boId).limit(1)
        : await supabase.from("exercise_access").select("id").eq("student", student).eq("exercise_id", ex.id).limit(1);
      if (cancelled || !data?.length) return;
      setPaid(true);
      /* Chờ một nhịp để học sinh kịp thấy dấu tích, rồi mới đóng. Sự kiện chung (10/12): bỏ bộ nhớ tạm kho luyện tập. */
      setTimeout(() => { if (!cancelled) { window.dispatchEvent(new Event("fracile:vip-doi")); onUnlocked?.(ex); onClose(); } }, 1600);
    };
    check();
    const id = setInterval(check, 4000);
    return () => { cancelled = true; clearInterval(id); };
  }, [paid, student, ex.id, onUnlocked, onClose, ex]);

  const trangThai = paid ? (
    <p role="status" className="m-0 flex items-center gap-2 rounded-md bg-ok-soft px-3 py-2.5 text-sm font-bold text-ok">
      <CheckCircle2 size={18} className="shrink-0" /> {t("pay.unlocked")}
    </p>
  ) : (
    <p role="status" className="m-0 flex items-center gap-2 rounded-md bg-primary-soft px-3 py-2.5 text-sm font-semibold text-primary">
      <Loader2 size={16} className="mcf-spin shrink-0" /> {t("pay.waiting")}
    </p>
  );

  return (
    <div onClick={(e) => e.stopPropagation()}
      className={`mcf-scroll my-auto max-h-[90vh] w-full overflow-y-auto rounded-3xl border border-solid border-line bg-surface shadow-md ${qr ? "max-w-md md:max-w-3xl" : "max-w-md"}`}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-0 border-b border-solid border-line bg-surface px-5 py-3">
        <h2 className="m-0 text-base font-bold text-ink">{t("pay.title")}</h2>
        <button type="button" onClick={onClose} aria-label={t("pay.close")}
          className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-soft transition-colors hover:bg-surface2 hover:text-ink focus:outline-none focus:ring-2 focus:ring-primary/40">
          <X size={18} />
        </button>
      </div>
      <div className="px-5 py-4">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="m-0 text-sm font-bold text-ink">{ex.title}</p>
          <p className="m-0 text-2xl font-extrabold tracking-tight text-primary">{fmtPrice(ex.price)}</p>
        </div>
        {!qr ? (
          <>
            <p className="rounded-md bg-warn-soft px-3 py-2.5 text-sm text-warn">{t("pay.no_config")}</p>
            {trangThai}
          </>
        ) : (
          <div className="mb-3 grid gap-4 md:grid-cols-[264px_minmax(0,1fr)] md:gap-6">
            {/* 14/10: căn giữa. Preflight tắt nên <img> vẫn là inline và mx-auto không có tác dụng: bọc trong khung flex. */}
            <div className="flex flex-col items-center gap-3">
              <div className="rounded-2xl border border-solid border-line bg-white p-3 shadow-sm">
                <img src={qr} alt={t("pay.scan")} width={240} height={240} className="block h-auto w-[min(240px,70vw)]" />
              </div>
              <p className="m-0 text-sm leading-snug text-soft">{t("pay.scan")}</p>
            </div>
            <div className="flex min-w-0 flex-col gap-3">
              <div>
                <DongCk nhan={t("pay.bank")} giaTri={config.bank} />
                <DongCk nhan={t("pay.account")} giaTri={config.account} />
                {config.accountName && <DongCk nhan={t("pay.holder")} giaTri={config.accountName} />}
                <DongCk nhan={t("pay.amount")} giaTri={fmtPrice(ex.price)} chep={ex.price} />
                <DongCk nhan={t("pay.memo")} giaTri={memo} />
              </div>
              <p className="m-0 rounded-md bg-danger-soft px-3 py-2.5 text-sm font-semibold text-danger">{t("pay.memo_warning")}</p>
              {trangThai}
            </div>
          </div>
        )}
        <p className="mt-3 flex items-start gap-2 rounded-md bg-surface2 px-3 py-2.5 text-sm leading-relaxed text-soft">
          <Info size={16} className="mt-0.5 shrink-0" /> <span>{t("pay.manual")}</span>
        </p>
      </div>
    </div>
  );
}

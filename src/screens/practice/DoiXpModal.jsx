import React, { useEffect, useState } from "react";
import { Crown, Star, Ticket, X, Loader2, Lock } from "lucide-react";
import { doiXpLayBai, docViXp } from "../../shared/xp.js";
import { giaXp, TRAN_XP } from "../../shared/premium.js";
import { MON_XP } from "../../shared/tiemQua.js";
import { fmtPrice } from "../../shared/access.js";
import { VIP_PLANS } from "../../shared/vip.js";
import { tr } from "../../shared/i18n.jsx";

/* Hộp mở một bài trả phí: dùng vé đang có, hoặc đổi XP, hoặc đi tới gói VIP.
 * Từ 26/12 không còn bán lẻ từng bài bằng tiền (migration 328).
 *
 * Máy chủ quyết định vé hay XP và trừ bao nhiêu; giá gửi lên chỉ để nó từ chối khi màn hình này đang hiện giá cũ. */
export default function DoiXpModal({ ex, xp, t, onClose, onDone, onVip, viThu }) {
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState("");
  const [vi, setVi] = useState(viThu ?? null);
  useEffect(() => { if (!viThu) docViXp().then(setVi); }, [viThu]);
  const gia = giaXp(ex) || 0;
  const coVe = (vi?.unlock_credits ?? 0) > 0;
  const hetTuan = !coVe && (vi?.da_mua?.UNLOCK_LESSON_1 ?? 0) >= MON_XP.UNLOCK_LESSON_1.toiDa;
  const thieu = !coVe && !hetTuan && xp !== null && xp < gia;

  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape" && !dang) onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [dang, onClose]);

  const xacNhan = async () => {
    setDang(true); setLoi("");
    const kq = await doiXpLayBai(ex.id, gia);
    setDang(false);
    if (kq.ok) { onDone(kq.xp_balance ?? xp); return; }
    setLoi(kq.loi === "khong_du_xp"
      ? t("xp.err_khong_du_xp", { n: kq.xp_balance ?? xp ?? 0, gia: kq.gia ?? gia })
      : t(`xp.err_${kq.loi}`));
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      onMouseDown={(e) => { if (e.target === e.currentTarget && !dang) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="mo-bai-td"
        className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-3xl border border-solid border-line bg-surface p-6 font-sans shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
            {coVe ? <Ticket size={22} /> : <Lock size={22} />}
          </span>
          <button type="button" onClick={onClose} disabled={dang} aria-label={t("identity.close")}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink">
            <X size={16} />
          </button>
        </div>
        <h3 id="mo-bai-td" className="m-0 mt-4 text-lg font-bold text-ink">
          {coVe ? tr("Dùng một vé để mở khoá bài này?", "Utiliser un ticket pour débloquer cet exercice ?", "Use a ticket to unlock this exercise?") : t("xp.confirm_title", { n: gia })}
        </h3>
        <p className="m-0 mt-1 text-sm text-soft">{ex.title}</p>
        <p className="m-0 mt-2 text-sm text-ink">{tr("Bài mở vĩnh viễn.", "Il reste ouvert définitivement.", "It stays unlocked for good.")}</p>

        {!coVe && (
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface2 px-4 py-3 text-sm">
            <span className="text-soft">{t("xp.balance")}</span>
            <span className="inline-flex items-center gap-1 font-bold tabular-nums text-ink">
              <Star size={14} className="fill-current text-primary" /> {xp ?? "–"}{xp !== null && !thieu && !hetTuan && <> → {xp - gia}</>}
            </span>
          </div>
        )}

        {/* Thiếu XP: nói rõ còn bao nhiêu và ít nhất mấy ngày học (trần 60 XP/ngày). */}
        {thieu && (
          <div className="mt-3 rounded-2xl bg-warn-soft p-4 text-sm text-ink">
            <div className="h-2 overflow-hidden rounded-full bg-surface">
              <div className="h-full rounded-full bg-warn" style={{ width: Math.min(100, Math.round((xp / gia) * 100)) + "%" }} />
            </div>
            <p className="m-0 mt-2 font-semibold">{t("xp.con_thieu", { n: gia - xp, ngay: Math.ceil((gia - xp) / TRAN_XP.ngay) })}</p>
            <p className="m-0 mt-1 text-xs text-soft">{t("xp.cach_kiem")}</p>
          </div>
        )}
        {hetTuan && <p className="m-0 mt-3 rounded-2xl bg-warn-soft p-4 text-sm font-semibold text-ink">{t("xp.err_het_luot_tuan")}</p>}
        {loi && <p role="alert" className="m-0 mt-3 text-sm text-danger">{loi}</p>}

        <div className="mt-6 grid gap-2">
          {!thieu && !hetTuan && (
            <button type="button" onClick={xacNhan} disabled={dang}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-primary px-5 py-3 font-sans text-sm font-bold text-on-primary transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60">
              {dang ? <Loader2 size={15} className="animate-spin" /> : coVe ? <Ticket size={15} /> : <Star size={15} />}
              {coVe ? tr("Dùng vé", "Utiliser le ticket", "Use ticket") : t("xp.unlock_btn", { n: gia })}
            </button>
          )}
          {onVip && (
            <button type="button" onClick={onVip} disabled={dang}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-solid border-primary bg-transparent px-5 py-3 font-sans text-sm font-bold text-primary hover:bg-primary-soft">
              <Crown size={15} /> {tr(`Mở mọi bài với VIP, từ ${fmtPrice(VIP_PLANS.VIP_7D.gia)}`, `Tout ouvrir avec le VIP, dès ${fmtPrice(VIP_PLANS.VIP_7D.gia)}`, `Open everything with VIP, from ${fmtPrice(VIP_PLANS.VIP_7D.gia)}`)}
            </button>
          )}
          <button type="button" onClick={onClose} disabled={dang}
            className="cursor-pointer rounded-xl border-0 bg-transparent px-4 py-2.5 font-sans text-sm font-semibold text-soft hover:text-ink">
            {t("xp.cancel")}
          </button>
        </div>
      </div>
    </div>
  );
}

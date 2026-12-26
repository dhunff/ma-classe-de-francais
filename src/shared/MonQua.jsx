import React, { useCallback, useEffect, useState } from "react";
import { HeartPulse, Loader2, Mic, PenLine, Snowflake, Star, Ticket } from "lucide-react";
import { tr } from "./i18n.jsx";
import { docViXp, doiQua, SU_KIEN_DEO, SU_KIEN_XP } from "./xp.js";
import { MON_XP, tenDanhHieu, vuongMon } from "./tiemQua.js";

/* Phần dùng chung của ví XP ở thanh trên và Tiệm Quà Léon: tên món, nút đổi, nhãn XP. */
export const soXp = (n) => Number(n || 0).toLocaleString("vi-VN");
export const HINH_MON = { STREAK_FREEZE_1: Snowflake, STREAK_REPAIR_24H: HeartPulse, EXTRA_PO_1: Mic, EXTRA_PE_1: PenLine, UNLOCK_LESSON_1: Ticket };
export const tenMon = (ma) => ({
  STREAK_FREEZE_1: tr("Đá Đóng Băng", "Pierre de gel", "Freeze Stone"),
  STREAK_REPAIR_24H: tr("Khôi phục chuỗi vừa đứt", "Réparer la série perdue", "Repair your broken streak"),
  EXTRA_PO_1: tr("+1 buổi thi Nói với AI", "+1 oral avec l'IA", "+1 AI speaking exam"),
  EXTRA_PE_1: tr("+1 bài Viết AI chấm", "+1 écrit corrigé par l'IA", "+1 AI-marked text"),
  UNLOCK_LESSON_1: tr("Mở 1 bài lẻ hoặc +1 lượt thi cả đề", "1 exercice payant ou +1 examen complet", "Unlock 1 exercise or +1 full exam"),
}[ma] ?? tenDanhHieu(ma));

const loiDoi = (loi) => ({
  khong_du_xp: tr("Bạn chưa đủ XP cho món này.", "Vous n'avez pas assez d'XP.", "You don't have enough XP for this."),
  tui_day: tr("Túi đã đủ 3 viên.", "Vous avez déjà 3 pierres.", "You already hold 3 stones."),
  vip_da_mo: tr("VIP đã mở sẵn món này.", "Déjà inclus dans le VIP.", "Already included with VIP."),
  da_co: tr("Bạn đã có món này.", "Vous l'avez déjà.", "You already own this."),
  het_luot_tuan: tr("Bạn đã đổi hết lượt của tuần này.", "Vous avez atteint la limite de la semaine.", "You've reached this week's limit."),
  het_luot_thang: tr("Tháng này bạn đã khôi phục một lần.", "Une réparation déjà faite ce mois-ci.", "You've already repaired once this month."),
  khong_co_chuoi_de_sua: tr("Không có chuỗi nào cần khôi phục.", "Aucune série à réparer.", "There's no streak to repair."),
  chua_dang_nhap: tr("Phiên đăng nhập đã hết hạn. Đăng nhập lại rồi đổi.", "Session expirée. Reconnectez-vous.", "Your session expired. Log in again."),
}[loi] ?? tr("Chưa đổi được. Kiểm tra mạng rồi thử lại.", "Échange impossible. Vérifiez la connexion puis réessayez.", "Couldn't redeem. Check your connection and try again."));

/* Ví XP, tự đọc lại khi có XP mới, vừa đổi quà hay đổi khung. undefined đang tải, null không đọc được.
   `thu`: dữ liệu mẫu của trang xem thử, khi đó không gọi mạng. */
export function useViXp(thu, bat = true) {
  const [vi, setVi] = useState(thu);
  const nap = useCallback(() => { if (!thu) docViXp().then((d) => setVi((cu) => d ?? cu ?? null)); }, [thu]);
  useEffect(() => {
    if (!bat) return undefined;
    nap();
    window.addEventListener(SU_KIEN_XP, nap); window.addEventListener(SU_KIEN_DEO, nap);
    return () => { window.removeEventListener(SU_KIEN_XP, nap); window.removeEventListener(SU_KIEN_DEO, nap); };
  }, [nap, bat]);
  return [vi, setVi, nap];
}

const NUT = "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-0 font-sans text-sm font-bold transition-colors disabled:cursor-wait disabled:opacity-70";

/* Nút đổi một món, hỏi lại ngay tại chỗ vì XP đã trừ thì không hoàn. Chưa đủ XP thì nói còn thiếu bao nhiêu, không dựng nút chết.
   Nơi gọi tự lo các lý do khác (đã có, hết lượt…): món đang vướng thì nút này không hiện. */
export function NutDoi({ ma, vi, onDoi, doi = doiQua, gon = false, className = "" }) {
  const [buoc, setBuoc] = useState("");   // "" | hoi | dang
  const [loi, setLoi] = useState("");
  const gia = MON_XP[ma].gia, vuong = vuongMon(ma, vi);
  if (vuong && vuong !== "khong_du_xp") return null;
  if (vuong) {
    return <span className={`shrink-0 whitespace-nowrap text-xs font-bold text-soft ${className}`}>{tr(`Còn thiếu ${soXp(gia - vi.spendable_xp)} XP`, `Il manque ${soXp(gia - vi.spendable_xp)} XP`, `${soXp(gia - vi.spendable_xp)} XP to go`)}</span>;
  }
  const lam = async () => {
    setBuoc("dang"); setLoi("");
    const kq = await doi(ma);
    setBuoc("");
    if (kq.ok) onDoi?.(kq.vi, ma); else setLoi(loiDoi(kq.loi));
  };
  return (
    <span className={`flex flex-wrap items-center justify-end gap-1.5 ${className}`}>
      {buoc === "" ? (
        <button type="button" onClick={() => { setLoi(""); setBuoc("hoi"); }} aria-label={`${tenMon(ma)}, ${soXp(gia)} XP`}
          className={`${NUT} bg-primary px-4 py-2 text-on-primary hover:opacity-90`}>
          {!gon && <span>{tr("Đổi ngay", "Échanger", "Redeem")}</span>}<Star size={13} fill="currentColor" aria-hidden /> {soXp(gia)}
        </button>
      ) : (<>
        <button type="button" disabled={buoc === "dang"} onClick={() => setBuoc("")} className={`${NUT} bg-surface2 px-3 py-2 text-ink hover:bg-line`}>{tr("Thôi", "Annuler", "Cancel")}</button>
        <button type="button" autoFocus disabled={buoc === "dang"} onClick={lam} className={`${NUT} bg-primary px-4 py-2 text-on-primary hover:opacity-90`}>
          {buoc === "dang" && <Loader2 size={14} className="animate-spin" aria-hidden />}{tr(`Đổi ${soXp(gia)} XP`, `Échanger ${soXp(gia)} XP`, `Spend ${soXp(gia)} XP`)}
        </button>
      </>)}
      {loi && <span role="alert" className="basis-full text-right text-xs font-semibold text-danger">{loi}</span>}
    </span>
  );
}

/* Nhãn XP nhỏ trên thẻ trò chơi, trạm Lộ trình. `sang`: trên nền màu. */
export const NhanXp = ({ children, title, sang, className = "" }) => (
  <span title={title} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${sang ? "bg-black/25 text-white" : "bg-warn-soft text-warn"} ${className}`}>
    <Star size={11} fill="currentColor" aria-hidden /> {children}
  </span>
);

/* Túi đá: ba ô, ô có đá thì sáng. */
export const TuiDa = ({ so, tong = 3, o = "h-7" }) => (
  <span className="flex w-full gap-1.5" aria-hidden>
    {Array.from({ length: tong }, (_, i) => (
      <span key={i} className={`grid min-w-0 flex-1 place-items-center rounded-[10px] ${o} ${i < so ? "bg-gradient-to-br from-sky-400 to-blue-600 text-white" : "bg-surface text-soft/50"}`}>
        <Snowflake size={14} strokeWidth={2.5} />
      </span>
    ))}
  </span>
);

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Crown } from "lucide-react";
import { supabase } from "../storageShim.js";
import { load } from "../shared/storage.js";
import { PAYMENT_KEY } from "../shared/access.js";
import { goiVip } from "../shared/vip.js";
import { giaTuGon } from "../shared/tenGoiVip.js";
import { tr } from "../shared/i18n.jsx";
import { SU_KIEN_VIP } from "./AvatarMenu.jsx";
import PaymentModal from "../screens/student/PaymentModal.jsx";

/* Ô VIP cuối thanh bên (26/12, chủ dự án). Tài khoản thường: một thẻ mời nhỏ, bấm mở hộp thanh toán. Đang VIP: một
 * dòng ghi hạn, bấm sang tab Gói VIP. Chưa đọc được, giáo viên, khách, hay người được mở toàn quyền: không hiện gì.
 *
 * Trạng thái đọc MỘT lần ở Sidebar rồi đưa cho cả cột máy tính lẫn ngăn kéo điện thoại. */
export function useVipThanhBen(bat, thu) {
  const [tt, setTt] = useState(thu ?? null);
  useEffect(() => {
    if (!bat || thu) return;
    let con = true;
    const doc = async () => {
      const [v, h] = await Promise.all([supabase.rpc("toi_la_vip"), supabase.from("profiles").select("has_premium_access").limit(1).maybeSingle()]).catch(() => [{}, {}]);
      if (con && v.data && !h.error) setTt({ vip: !!v.data.vip, den: v.data.vip_den, toanQuyen: !!h.data?.has_premium_access });
    };
    doc();
    window.addEventListener(SU_KIEN_VIP, doc);
    return () => { con = false; window.removeEventListener(SU_KIEN_VIP, doc); };
  }, [bat, thu]);
  return bat ? tt : null;
}

/* Hộp thanh toán đặt ngoài <aside>: Sidebar dựng nó một lần cho cả hai chỗ bấm. */
export function HopMuaVip({ mo, onDong, ten }) {
  const [payCfg, setPayCfg] = useState(undefined);
  useEffect(() => { if (mo && payCfg === undefined) load(PAYMENT_KEY, null).then(setPayCfg, () => setPayCfg(null)); }, [mo, payCfg]);
  if (!mo || payCfg === undefined) return null;
  return <PaymentModal ex={goiVip(tr("Gói VIP", "Offre VIP", "VIP plan"))} student={ten} config={payCfg} onClose={onDong} onUnlocked={onDong} />;
}

/* Thanh thu gọn không cuộn được (chú giải phải tràn ra ngoài): màn thấp thì nhường chỗ cho các mục menu. */
const THAP = "[@media(max-height:860px)]:hidden";

export default function TheVip({ tt, expanded = true, onBlue = true, onMua, onNavigate }) {
  if (!tt) return null;
  if (tt.vip) {
    const chu = tt.den
      ? tr(`VIP đến ${new Date(tt.den).toLocaleDateString("vi-VN")}`, `VIP jusqu'au ${new Date(tt.den).toLocaleDateString("fr-FR")}`, `VIP until ${new Date(tt.den).toLocaleDateString("en-GB")}`)
      : "VIP";
    return (
      <Link to="/etudiant/compte?tab=vip" onClick={onNavigate} title={chu} aria-label={chu} data-the-vip="vip"
        className={`mx-3 mt-2 flex shrink-0 items-center gap-2 rounded-xl py-1.5 text-xs font-semibold no-underline ${expanded ? "px-3" : `justify-center px-0 ${THAP}`} ${onBlue ? "text-white/70 hover:bg-white/[0.08] hover:text-white" : "text-soft hover:bg-surface2 hover:text-ink"}`}>
        <Crown size={15} className={`shrink-0 ${onBlue ? "text-amber-300" : "text-amber-500"}`} aria-hidden />
        {expanded && <span className="truncate">{chu}</span>}
      </Link>
    );
  }
  if (tt.toanQuyen) return null;
  const loi = tr("Mở khoá Giám khảo AI & 1.030+ bài", "Examinateur IA et plus de 1 030 exercices", "Unlock the AI examiner & 1,030+ exercises");
  const gia = tr(`Chỉ từ ${giaTuGon()}`, `Dès ${giaTuGon()}`, `From ${giaTuGon()}`);
  return (
    <button type="button" onClick={onMua} title={expanded ? undefined : `${loi} · ${gia}`} aria-label={`${loi} · ${gia}`} data-the-vip="moi"
      className={`mx-3 mt-2 flex shrink-0 cursor-pointer items-center gap-2.5 rounded-2xl border border-solid text-left font-sans transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${expanded ? "p-2.5" : `justify-center border-transparent !bg-transparent p-0 ${THAP}`} ${onBlue
        ? "border-amber-300/50 bg-amber-300/15 text-white hover:bg-amber-300/25"
        : "border-amber-300/60 bg-warn-soft text-ink hover:border-amber-400"}`}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-400 text-amber-950"><Crown size={18} aria-hidden /></span>
      {expanded && (
        <span className="min-w-0 text-[13px] font-bold leading-snug">
          {loi}
          <span className={`block text-xs font-extrabold ${onBlue ? "text-amber-200" : "text-warn"}`}>{gia}</span>
        </span>
      )}
    </button>
  );
}

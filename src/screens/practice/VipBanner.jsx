import React from "react";
import { Crown } from "lucide-react";
import { vipConHan } from "../../shared/vip.js";
import { dongGiaVip } from "../../shared/tenGoiVip.js";
import { tr } from "../../shared/i18n.jsx";

/* Dải giới thiệu gói VIP ở Luyện thi (06/10) — chỉ học sinh.
 *
 * Còn hạn: cho biết hạn tới ngày nào + nút gia hạn (gia hạn nối tiếp, không
 * mất ngày). Chưa có / hết hạn: lợi ích + giá + nút mở bảng giá (25/12, BangGiaVip). Học sinh được giáo
 * viên mở toàn quyền thì không hiện gì (đã có mọi bài, chào mua là thừa).
 *
 * 19/12: thu thành MỘT dải gọn. Trước đó bốn lợi ích là bốn mục flex-wrap cạnh
 * nút, ở màn 390 px khối chữ bị ép hẹp và bẻ thành cột dọc rất cao. Nay lợi ích
 * là một dòng chữ nối bằng « · », nút xuống hàng riêng trên màn hẹp. Không hiện ở
 * chế độ Giáo trình (PracticeHub / LuyenTheoCap quyết định chỗ đặt).
 *
 * Màu hổ phách = cùng tông nhãn XP/vương miện; chữ dùng token để đọc được ở
 * cả bản sáng lẫn tối. */
export default function VipBanner({ vipDen, toanQuyen, onMua, t, className = "mb-5" }) {
  if (toanQuyen && !vipConHan(vipDen)) return null;
  const con = vipConHan(vipDen);
  return (
    <section className={`${className} flex flex-col gap-3 rounded-2xl border border-solid border-amber-300/60 bg-warn-soft p-3 sm:flex-row sm:items-center sm:px-4`}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500 text-white"><Crown size={18} /></span>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-sm font-extrabold text-ink">
            {con ? t("vip.active", { ngay: new Date(vipDen).toLocaleDateString("vi-VN") }) : tr("Gói VIP", "Offre VIP", "VIP plans")}
          </p>
          {!con && <p className="m-0 mt-0.5 text-[13px] font-bold leading-snug text-ink">{dongGiaVip()}</p>}
          <p className="m-0 mt-0.5 text-xs leading-snug text-soft">
            {["vip.b1", "vip.b2", "vip.b4", "vip.b3"].map((k) => t(k)).join(" · ")}
          </p>
        </div>
      </div>
      <button type="button" onClick={() => onMua(con)}
        className="mcf-nut-vip inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 px-4 py-2.5 font-sans text-sm font-extrabold focus-visible:!outline-primary">
        <Crown size={15} /> {con ? t("vip.renew") : tr("Xem bảng giá VIP", "Voir le tarif VIP", "See VIP pricing")}
      </button>
    </section>
  );
}

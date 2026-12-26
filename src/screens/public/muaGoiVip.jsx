import React, { Suspense, lazy, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Info, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { goiVip, VIP_PLANS } from "../../shared/vip.js";
import { taiDanhMucGoi, loiGoiVip } from "../../shared/goiVipMay.js";
import { PAYMENT_KEY } from "../../shared/access.js";
import { duongDangNhap } from "../../shared/veSauDangNhap.js";
import { supabase } from "../../storageShim.js";
import { load } from "../../shared/storage.js";
import KetQuaMoMo from "../../shared/KetQuaMoMo.jsx";
import { PhienCongKhai } from "./KhungCongKhai.jsx";

const PaymentModal = lazy(() => import("../student/PaymentModal.jsx"));

/* Tên gói: một nơi cho trang Bảng giá, trang chủ và tiêu đề trong hộp thanh toán. */
export const TEN_GOI = () => ({
  VIP_7D: tr("Pass Thử Lửa (7 Ngày)", "Pass Découverte (7 jours)", "Trial Pass (7 days)"),
  VIP_30D: tr("VIP Luyện Tập (30 Ngày)", "VIP Entraînement (30 jours)", "VIP Practice (30 days)"),
  VIP_90D: tr("VIP Mùa Thi (90 Ngày)", "VIP Session d'examen (90 jours)", "VIP Exam Season (90 days)"),
  VIP_365D: tr("VIP Cả Năm (365 Ngày)", "VIP Année (365 jours)", "VIP Full Year (365 days)"),
});

export const tien = (n) => `${Math.round(n).toLocaleString("vi-VN")}\u00a0₫`;
/* Giá quy ra ngày, làm tròn XUỐNG tới mức còn dễ đọc (2.633 → 2.600, 1.367 → 1.360). */
export const giaNgay = (g) => { const v = g.gia / g.ngay; const b = v < 2000 ? 10 : 100; return Math.floor(v / b) * b; };

/* Giá in sẵn lấy từ danh mục trong mã; bảng vip_goi trên máy chủ về thì dựng lại theo giá thật. */
export function useGiaGoi() {
  const [, dungLai] = useState(0);
  const ai = useContext(PhienCongKhai)?.name;
  useEffect(() => {
    let con = true;
    const tai = () => taiDanhMucGoi().then((co) => { if (con && co) dungLai((n) => n + 1); });
    tai();
    window.addEventListener("fracile:vip-doi", tai);   // vừa mua xong: có thể vừa thành Founding Member
    return () => { con = false; window.removeEventListener("fracile:vip-doi", tai); };
  }, [ai]);
  return Object.values(VIP_PLANS).filter((g) => g.dangBan !== false);
}

/* Mua gói từ trang công khai. Khách: sang đăng nhập, mang theo gói đã chọn. Học sinh: mở thẳng bước thanh toán.
 * Trả { mua(goi), dang, hop }: nơi gọi đặt `hop` một lần trong trang. */
export function useMuaGoi() {
  const phien = useContext(PhienCongKhai);
  const dieuHuong = useNavigate();
  const [dang, setDang] = useState(null);
  const [mo, setMo] = useState(null);       // { goi, cfg }
  const [bao, setBao] = useState("");
  const dong = useCallback(() => setMo(null), []);

  const mua = async (goi) => {
    if (dang) return;
    if (!phien) { dieuHuong(duongDangNhap(goi)); return; }
    if (phien.role !== "eleve") {
      setBao(tr("Gói VIP dành cho tài khoản học sinh. Tài khoản giáo viên đã mở sẵn mọi nội dung.", "L'offre VIP concerne les comptes élèves. Un compte enseignant a déjà accès à tout.", "VIP is for student accounts. Teacher accounts already have full access."));
      return;
    }
    setBao(""); setDang(goi);
    try {
      /* Gói 7 ngày chỉ mua một lần: báo TRƯỚC khi trả, đừng để tiền vào rồi mới bị giữ lại. */
      if (VIP_PLANS[goi].one_time_trial) {
        const { data } = await supabase.from("vip_giao_dich").select("goi").eq("goi", goi).limit(1);
        if (data?.length) { setBao(loiGoiVip("GOI_DA_DUNG")); return; }
      }
      const cfg = await load(PAYMENT_KEY, null);
      setMo({ ex: goiVip(TEN_GOI()[goi], true, goi), cfg });
    } catch {
      setBao(tr("Chưa mở được trang thanh toán (lỗi kết nối). Thử lại sau giây lát.", "Paiement indisponible (connexion). Réessayez dans un instant.", "Couldn't open checkout (connection). Try again shortly."));
    } finally { setDang(null); }
  };

  const hop = (
    <>
      {mo && <Suspense fallback={null}><PaymentModal ex={mo.ex} student={phien?.name} config={mo.cfg} onClose={dong} onUnlocked={dong} /></Suspense>}
      {/* Trả bằng MoMo ở đây thì MoMo đưa về đúng trang này, ngoài vỏ app. */}
      {phien && <KetQuaMoMo />}
      {bao && (
        <div role="alert" className="fixed inset-x-4 bottom-4 z-[80] mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-solid border-line bg-surface p-4 shadow-lg">
          <Info size={20} className="mt-0.5 shrink-0 text-primary" />
          <p className="m-0 flex-1 text-sm font-semibold text-ink">{bao}</p>
          <button type="button" onClick={() => setBao("")} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink"><X size={16} /></button>
        </div>
      )}
    </>
  );
  return { mua, dang, hop };
}

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion, animate } from "framer-motion";
import { Download, Share2, Loader2 } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { mocGanNhat, mauCua, loiMung, taoAnhChuoi, luuAnh, chiaSeAnh } from "../../shared/anhChuoi.js";
import { Leon } from "../../shared/leon.jsx";
import NgonLua from "./NgonLua.jsx";

/* Ăn mừng mốc chuỗi ngày học (14/11, chủ dự án): 3, 10, 30, 100 rồi mỗi 100 ngày (200, 300…).
 * 23/12 làm lại cho đồng bộ với trang chủ (chủ dự án): nền xanh có lưới, dấu tiếng Pháp mờ, sóng ở chân,
 * ngọn lửa sticker viền trắng (NgonLua.jsx) mang số ngày đếm lên, Léon đứng cạnh, pháo giấy.
 * Nút lưu / chia sẻ ẢNH STORY (anhChuoi.js, 1080 × 1920) vẽ cùng ngọn lửa đó.
 *
 * Mỗi mốc chỉ mừng MỘT lần trong một chuỗi, trên mỗi máy (localStorage `mcf-mung-chuoi`): lưu mốc và
 * ngày đã mừng. Chuỗi đứt rồi lên lại mốc cũ thì mừng lại. Chỉ mừng khi vừa qua mốc tối đa 3 ngày. Đây là
 * tiện ích hiển thị, không phải dữ liệu: số chuỗi vẫn do máy chủ tính (get_student_streak). */

export { laMocChuoi, mocGanNhat } from "../../shared/anhChuoi.js";
const KHOA = "mcf-mung-chuoi";
const homNay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const soNgayTu = (iso) => Math.round((new Date(homNay()) - new Date(iso)) / 86400000);

/** Mốc cần mừng bây giờ (0 = không). */
export function mocCanMung(chuoi) {
  const moc = mocGanNhat(chuoi);
  if (!moc || chuoi - moc > 3) return 0;
  try {
    const cu = JSON.parse(localStorage.getItem(KHOA) || "null");
    if (cu && cu.moc === moc && soNgayTu(cu.ngay) < chuoi) return 0;
  } catch { /* bỏ qua: mừng luôn */ }
  return moc;
}
export function ghiDaMung(moc) {
  try { localStorage.setItem(KHOA, JSON.stringify({ moc, ngay: homNay() })); } catch { /* bỏ qua */ }
}

/* Hai nút lưu / chia sẻ ảnh story. Dùng ở lớp phủ và ở ô chuỗi (StreakWidget). `toi`: nền tối. */
export function NutChiaSeChuoi({ so, ten = "", toi = false, gon = false, trai = false }) {
  const [dang, setDang] = useState("");
  const [bao, setBao] = useState("");
  const lam = async (kieu, e) => {
    e?.stopPropagation();
    if (dang) return;
    setDang(kieu); setBao("");
    try {
      const blob = await taoAnhChuoi(so, ten);
      if (!blob) throw new Error("no blob");
      if (kieu === "luu") { luuAnh(blob, so); setBao(tr("Đã lưu ảnh. Mở Instagram hoặc Facebook để đăng story.", "Image enregistrée. Publiez-la en story.", "Image saved. Post it to your story.")); }
      else {
        const kq = await chiaSeAnh(blob, so);
        if (kq === "da_tai") setBao(tr("Máy này chưa chia sẻ trực tiếp được nên ảnh đã được lưu về. Mở Instagram hoặc Facebook để đăng story.", "Partage direct indisponible : l'image a été enregistrée.", "Direct sharing isn't available: the image was saved."));
      }
    } catch { setBao(tr("Chưa tạo được ảnh, thử lại nhé.", "Impossible de créer l'image.", "Couldn't create the image.")); }
    setDang("");
  };
  const nut = toi
    ? "border-white/40 bg-white/10 text-white hover:bg-white/20"
    : "border-line bg-surface text-ink hover:border-primary hover:text-primary";
  return (
    <div className={gon ? "" : "mt-4"} onClick={(e) => e.stopPropagation()}>
      <div className={`flex flex-wrap gap-2 ${trai ? "justify-start" : "justify-center"}`}>
        <button type="button" onClick={(e) => lam("chia_se", e)} disabled={!!dang}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid px-3.5 py-2 font-sans text-xs font-bold transition-colors disabled:cursor-wait ${nut}`}>
          {dang === "chia_se" ? <Loader2 size={14} className="animate-spin" /> : <Share2 size={14} />} {tr("Chia sẻ story", "Partager en story", "Share to story")}
        </button>
        <button type="button" onClick={(e) => lam("luu", e)} disabled={!!dang}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid px-3.5 py-2 font-sans text-xs font-bold transition-colors disabled:cursor-wait ${nut}`}>
          {dang === "luu" ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} {tr("Lưu ảnh", "Enregistrer l'image", "Save image")}
        </button>
      </div>
      {bao && <p className={`m-0 mt-2 text-xs ${trai ? "text-left" : "text-center"} ${toi ? "text-white/90" : "text-soft"}`}>{bao}</p>}
    </div>
  );
}

/* Dấu tiếng Pháp mờ, cùng kiểu với sân khấu trang chủ. */
const DAU = [["é", "9%", "22%", 64, -10], ["ç", "86%", "17%", 60, 12], ["à", "7%", "66%", 54, 10], ["ê", "90%", "60%", 52, -8], ["«", "24%", "9%", 46, 0], ["»", "73%", "8%", 46, 0]];

/* Nền xanh, chữ trắng: NGOẠI LỆ màu có chủ ý, cùng dải với sân khấu trang chủ (chữ luôn trắng ở cả hai bản). */
export default function MungChuoi({ moc, ten = "", onDong }) {
  const giam = useReducedMotion();
  const mau = mauCua(moc);
  const [so, setSo] = useState(giam ? moc : 0);
  const manh = useMemo(() => Array.from({ length: 34 }, (_, k) => ({
    k, trai: Math.random() * 100, tre: Math.random() * 1.6, lau: 3 + Math.random() * 2.6,
    rong: 6 + Math.random() * 7, xoay: Math.random() * 360, lech: (Math.random() - 0.5) * 120, tron: k % 4 === 0,
    mau: ["#ffffff", mau[0], "#93c5fd", mau[1], "#fda4af"][k % 5],
  })), [moc]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    phat("mungChuoi");
    if (giam) return undefined;
    const ctl = animate(0, moc, { duration: Math.min(1.6, 0.6 + moc / 400), delay: 0.5, ease: "easeOut", onUpdate: (v) => setSo(Math.round(v)) });
    return () => ctl.stop();
  }, [moc, giam]);
  useEffect(() => {
    const thoat = (e) => { if (e.key === "Escape") onDong(); };
    window.addEventListener("keydown", thoat);
    return () => window.removeEventListener("keydown", thoat);
  }, [onDong]);

  return createPortal(
    <motion.div role="dialog" aria-modal="true" aria-label={tr(`Chuỗi ${moc} ngày học`, `Série de ${moc} jours`, `${moc}-day streak`)}
      onClick={onDong} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[400] cursor-pointer overflow-y-auto overflow-x-hidden bg-gradient-to-br from-[#17359E] via-[#2563EB] to-[#4338CA] font-sans dark:from-[#0B132B] dark:via-[#1E3A8A] dark:to-[#312E81]">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <span className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
        <span className="absolute left-1/2 top-[38%] h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(circle, rgba(255,255,255,0.38), transparent 68%)" }} />
        {DAU.map(([chu, x, y, co, xoay]) => (
          <span key={chu} className="absolute select-none font-extrabold text-white opacity-[0.14]" style={{ left: x, top: y, fontSize: co, transform: `rotate(${xoay}deg)` }}>{chu}</span>
        ))}
        <span className="absolute inset-x-0 bottom-0 h-24 sm:h-32">
          <svg className="mcf-song-troi-cham absolute bottom-0 left-0 h-full w-[200%] fill-white/10" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d="M0 70 C240 20 480 20 720 60 C960 100 1200 100 1440 60 C1680 20 1920 20 2160 60 C2400 100 2640 100 2880 60 V120 H0 Z" />
          </svg>
          <svg className="mcf-song-troi absolute bottom-0 left-0 h-[70%] w-[200%] fill-white/15" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d="M0 60 C200 100 520 10 720 50 C920 90 1240 20 1440 60 C1640 100 1960 10 2160 50 C2360 90 2680 20 2880 60 V120 H0 Z" />
          </svg>
        </span>
        {!giam && manh.map((m) => (
          <span key={m.k} className="mcf-giay-roi absolute -top-8"
            style={{ left: `${m.trai}%`, width: m.rong, height: m.tron ? m.rong : m.rong * 1.6, borderRadius: m.tron ? 99 : 2, background: m.mau, animationDelay: `${m.tre}s`, animationDuration: `${m.lau}s`, "--xoay": `${m.xoay}deg`, "--lech": `${m.lech}px` }} />
        ))}
      </div>

      <div className="relative z-10 flex min-h-full flex-col items-center justify-center px-5 py-8 text-center text-white">
        <div className="relative w-[min(250px,64vw)]">
          <motion.div className="[filter:drop-shadow(0_18px_28px_rgba(9,20,70,0.45))]" style={{ transformOrigin: "50% 95%" }}
            initial={giam ? false : { scale: 0.2, y: 60, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 190, damping: 12, delay: 0.3 }}>
            <NgonLua mau={mau} id={`mc${moc}`} so={so} dong={!giam} className="block h-auto w-full" />
          </motion.div>
          <motion.div className="absolute -bottom-3 -right-[25%] w-[54%]"
            initial={giam ? false : { x: 50, opacity: 0, rotate: 14 }} animate={{ x: 0, opacity: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.85 }}>
            <Leon cam="yeah" size={135} className="!h-auto !w-full drop-shadow-[0_12px_18px_rgba(9,20,70,0.4)]" />
          </motion.div>
        </div>

        <motion.div initial={giam ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.4 }}>
          <p className="m-0 mt-7 text-4xl font-extrabold tracking-tight sm:text-5xl">{tr(`Chuỗi ${moc} ngày học!`, `${moc} jours d'affilée !`, `${moc}-day streak!`)}</p>
          <p className="m-0 mx-auto mt-2 max-w-md text-base text-white/90">{loiMung(moc)}</p>
          {/* Chữ xanh cố định trên nút trắng: token primary ở bản tối là xanh nhạt, đọc không rõ trên nền trắng. */}
          <button type="button" onClick={(e) => { e.stopPropagation(); onDong(); }}
            className="mt-6 cursor-pointer rounded-2xl border-0 bg-white px-8 py-3.5 font-sans text-base font-extrabold text-[#1D4ED8] shadow-lg transition-transform hover:-translate-y-0.5">
            {tr("Tiếp tục giữ lửa", "Garder la flamme", "Keep the flame going")}
          </button>
          <NutChiaSeChuoi so={moc} ten={ten} toi />
        </motion.div>
      </div>
    </motion.div>,
    document.body,
  );
}

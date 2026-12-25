import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, animate } from "framer-motion";
import { Check, Zap } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import HuyHieuHang from "./HuyHieuHang.jsx";

/* Màn mừng khi nộp xong bài tập của Giáo trình (25/12, chủ dự án). Màu của kỹ năng toả ra từ góc nút nộp,
 * vòng điểm chạy đầy, Léon nhảy lên, dấu hạng đóng xuống, rồi tự mở ra trang chữa sau `HET` giây.
 * Từ 70% có pháo giấy; dưới 70% chỉ có Léon động viên, không pháo giấy, không đóng dấu hạng (hạng vẫn có ở thẻ kết quả). Bấm hay nhấn phím bất kỳ là bỏ qua.
 * Máy bật giảm chuyển động thì không hiện (thẻ kết quả bên dưới đã đủ thông tin). Không có âm thanh riêng. */
const DAY = 0.45, CHAY = 1, DONG = DAY + CHAY, HET = 3.4;
const R = 88, CHU_VI = 2 * Math.PI * R;
const GIAY = ["#ffffff", "#FDE68A", "#93C5FD", "#FDA4AF", "#6EE7B7"];

export default function MungHoanThanh({ nen, diem = 0, tong = 0, hang = null, xp = 0, hetGio = false, onXong }) {
  const tiLe = tong > 0 ? diem / tong : null;
  const tot = tiLe === null ? !hetGio : tiLe >= 0.7;
  const tronVen = tiLe === 1;
  const [so, setSo] = useState(0);
  const [dong, setDong] = useState(false);
  const xong = useRef(onXong); xong.current = onXong;

  useEffect(() => {
    const ctl = animate(0, diem, { duration: CHAY, delay: DAY, ease: "easeOut", onUpdate: (v) => setSo(Math.round(v)) });
    const h = setTimeout(() => setDong(true), HET * 1000);
    const phim = (e) => { if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); setDong(true); };
    window.addEventListener("keydown", phim, true);
    return () => { ctl.stop(); clearTimeout(h); window.removeEventListener("keydown", phim, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* Không chờ sự kiện của hoạt ảnh để đóng: thẻ trình duyệt ở nền có thể không vẽ, lớp phủ sẽ kẹt lại. */
  useEffect(() => {
    if (!dong) return undefined;
    const h = setTimeout(() => xong.current(), 420);
    return () => clearTimeout(h);
  }, [dong]);

  const manh = useMemo(() => Array.from({ length: tronVen ? 54 : 30 }, (_, k) => {
    const trai = k % 2 === 0, luc = 0.5 + Math.random() * 0.5;
    return { k, trai, c: GIAY[k % GIAY.length], x: (trai ? 1 : -1) * (8 + Math.random() * 42) * luc, len: -(38 + Math.random() * 44) * luc, r: Math.random() * 900 - 450, tre: DONG + Math.random() * 0.18, w: 7 + Math.random() * 6, tron: k % 5 === 0 };
  }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const loi = hetGio ? tr("Hết giờ làm bài", "Le temps est écoulé", "Time's up")
    : tiLe === null ? tr("Bạn đã nộp bài!", "Exercice rendu !", "Exercise submitted!")
    : tronVen ? tr("Đúng tất cả!", "Sans faute !", "All correct!")
    : tot ? tr("Làm tốt lắm!", "Bien joué !", "Well done!")
    : tr("Xong bài rồi!", "Exercice terminé !", "Exercise done!");
  const phu = tiLe !== null && !tot ? tr("Cùng xem lại chỗ sai để lần sau làm tốt hơn nhé.", "Revoyons les erreurs pour progresser.", "Let's review the mistakes and improve.") : null;

  return createPortal(
    <motion.div role="status" onClick={() => setDong(true)}
      initial={{ clipPath: "circle(0% at 88% 96%)" }} animate={dong ? { opacity: 0, y: -40 } : { clipPath: "circle(150% at 88% 96%)" }}
      transition={dong ? { duration: 0.38, ease: "easeIn" } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[10000] grid cursor-pointer place-items-center overflow-hidden px-5 text-center font-sans text-white" style={{ background: nen }}>
      <span aria-hidden className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:32px_32px]" />
      <span aria-hidden className="absolute left-1/2 top-[42%] h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(circle, rgba(255,255,255,0.3), transparent 66%)" }} />
      {tot && manh.map((m) => (
        <motion.span key={m.k} aria-hidden className="absolute bottom-0" style={{ [m.trai ? "left" : "right"]: "6%", width: m.w, height: m.tron ? m.w : m.w * 1.7, borderRadius: m.tron ? 99 : 2, background: m.c }}
          initial={{ x: 0, y: 20, opacity: 0 }}
          animate={{ x: [0, `${m.x * 0.8}vw`, `${m.x}vw`], y: [20, `${m.len}vh`, "20vh"], opacity: [0, 1, 1], rotate: m.r }}
          transition={{ duration: 2.2, delay: m.tre, times: [0, 0.38, 1], ease: ["easeOut", "easeIn"] }} />
      ))}

      <div className="relative">
        <motion.div className="relative mx-auto h-[220px] w-[220px]" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 220, damping: 18 }}>
          <motion.svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden
            animate={tot ? { scale: [1, 1.07, 1] } : {}} transition={{ delay: DONG, duration: 0.4 }}>
            <circle cx="100" cy="100" r={R} fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.25)" strokeWidth="11" />
            <motion.circle cx="100" cy="100" r={R} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeDasharray={CHU_VI}
              initial={{ strokeDashoffset: CHU_VI, opacity: 0 }} animate={{ strokeDashoffset: CHU_VI * (1 - (tiLe ?? 1)), opacity: tiLe === 0 ? 0 : 1 }}
              transition={{ duration: CHAY, delay: DAY, ease: "easeOut", opacity: { duration: 0.1, delay: DAY } }} />
          </motion.svg>
          <motion.div className="absolute inset-0 grid place-items-center" animate={tot ? { y: [0, -26, 0, -9, 0], rotate: [0, -4, 0, 3, 0] } : {}} transition={{ delay: DONG, duration: 0.8, ease: "easeOut" }}>
            <Leon cam={tot ? "yeah" : "quyet-tam"} size={138} />
          </motion.div>
          {tot && <motion.div className="absolute -bottom-1 -right-1" initial={{ scale: 3, opacity: 0, rotate: 30 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} transition={{ delay: DONG, type: "spring", stiffness: 420, damping: 20 }}>
            {hang ? <HuyHieuHang hang={hang} size={66} /> : <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-ok shadow-lg"><Check size={30} strokeWidth={3.5} /></span>}
          </motion.div>}
        </motion.div>

        {tong > 0 && <p className="m-0 mt-6 text-5xl font-extrabold tabular-nums leading-none" aria-label={`${diem}/${tong}`}>{so}<span className="text-3xl opacity-80">/{tong}</span></p>}
        <motion.p className="m-0 mt-3 text-2xl font-extrabold sm:text-3xl" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: DONG, duration: 0.35 }}>{loi}</motion.p>
        {phu && <motion.p className="m-0 mx-auto mt-2 max-w-sm text-base text-white/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: DONG + 0.2 }}>{phu}</motion.p>}
        {/* Giữ chỗ sẵn: XP về sau điểm một nhịp, không được đẩy chữ phía trên. */}
        <div className="mt-4 h-10">
          {xp > 0 && so === diem && (
            <motion.p className="m-0 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-lg font-extrabold text-[#B45309]" /* nền trắng cố định ở cả bản tối nên màu cam cũng cố định */
              initial={{ scale: 0, y: 12 }} animate={{ scale: 1, y: 0 }} transition={{ delay: 0.25, type: "spring", stiffness: 380, damping: 16 }}>
              <Zap size={19} className="fill-current" /> +{xp} XP
            </motion.p>
          )}
        </div>
      </div>
    </motion.div>, document.body);
}

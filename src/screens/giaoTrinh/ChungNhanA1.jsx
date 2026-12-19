import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Download, X, Award, PartyPopper } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useTenHocSinh } from "./PhieuTongKet.jsx";
import QRCode from "qrcode";
import { supabase } from "../../storageShim.js";

/* « 68 giờ 30 phút ». Số phút do máy chủ tính (cap_chung_nhan, migration 291). */
export const dinhGio = (phut) => {
  const g = Math.floor(phut / 60), p = phut % 60;
  return tr(`${g} giờ ${p} phút`, `${g} h ${String(p).padStart(2, "0")}`, `${g} h ${p} min`);
};
export const duongTraCuu = (ma) => `https://www.fracile.vn/chung-nhan/${ma}`;

/* Chứng nhận hoàn thành TOÀN BỘ Giáo trình DELF A1 (17/12/2026, chủ dự án: « thêm một chứng nhận lớn khi
 * học sinh xong toàn bộ Giáo trình A1 và dùng hình ảnh này để chúc mừng », ảnh poster Léon
 * `public/leon/poster-a1.webp`). Hiện khi mọi chủ đề và mọi bài kiểm tra chặng đều xong (GiaoTrinhA1 › BanDo).
 * In PDF bằng `window.print()` như phiếu tổng kết: cùng lớp `.mcf-in-phieu` và khung tờ A4 `.mcf-pk-*`
 * (base.css), phần riêng ở `.mcf-cna-*`. Không hiện số đếm. */

const RONG_A4 = 794;
const POSTER = "/leon/poster-a1.webp";

/* Thẻ chúc mừng trên bản đồ giáo trình. `chuDe`: [{ ma, ten, tenVi }] của mọi chủ đề đã xong. */
export function MungXongA1({ chuDe, thu }) {
  const [mo, setMo] = useState(false);
  return (
    <>
      <motion.section initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[28px] bg-[#1E88E5] text-white shadow-[0_24px_60px_-24px_rgba(30,136,229,0.8)]">
        <div className="grid items-stretch sm:grid-cols-[minmax(0,15rem)_1fr]">
          <img src={POSTER} alt={tr("Léon chúc mừng bạn", "Léon vous félicite", "Léon congratulates you")} className="block h-64 w-full object-cover object-top sm:h-full" />
          <div className="flex flex-col justify-center gap-3 p-5 sm:p-7">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold"><PartyPopper size={14} />{tr("Hoàn thành giáo trình", "Parcours terminé", "Course completed")}</span>
            <h2 className="m-0 text-2xl font-extrabold leading-tight sm:text-3xl">{tr("Chúc mừng! Bạn đã xong toàn bộ Giáo trình DELF A1", "Bravo ! Vous avez terminé tout le parcours DELF A1", "Congratulations! You finished the whole DELF A1 course")}</h2>
            <p className="m-0 max-w-lg text-sm text-white/90">{tr("Từ câu chào đầu tiên tới bài kiểm tra cuối cùng, bạn đã đi hết chặng đường. Léon gửi bạn tấm chứng nhận mang tên bạn.", "Du premier bonjour à la dernière évaluation, vous avez fait tout le chemin. Léon vous offre votre certificat.", "From your first hello to the last test, you made it all the way. Léon has a certificate with your name on it.")}</p>
            <button type="button" onClick={() => setMo(true)}
              className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-2xl border-0 bg-white px-5 py-3 font-sans text-sm font-extrabold text-[#1565C0] shadow-lg transition-transform hover:-translate-y-0.5">
              <Award size={18} /> {tr("Nhận chứng nhận", "Recevoir mon certificat", "Get my certificate")}
            </button>
          </div>
        </div>
      </motion.section>
      {mo && <ChungNhanA1 chuDe={chuDe} thu={thu} onDong={() => setMo(false)} />}
    </>
  );
}

/* 17/12 (lần 2): dựng theo bản mẫu chủ dự án gửi: nửa trên nền xanh « FRACILE / A1 / BRAVO ! » + Léon
   (cắt từ chính bản mẫu, `public/leon/bravo-a1.webp`), nửa dưới tờ kem bo góc có tên, bốn kỹ năng, ngày cấp. */
/* 17/12 (lần 3): phần dưới theo bản mẫu thứ hai của chủ dự án: chữ có chân, câu « Bravo pour tes progrès ! »,
   chân trang có QR tra cứu + giờ học + ngày cấp + mã, FRACILE.VN và chữ ký Léon. `cn` = { ma, phut } từ máy chủ;
   chưa có (đang tải, lỗi, khách) thì để trống chỗ đó chứ không in số giả. */
function TrangChungNhanA1({ ten, ngay, cn, qr }) {
  return (
    <section className="mcf-pk-trang mcf-cnb">
      <p className="mcf-cnb-logo">FRACILE</p>
      <p className="mcf-cnb-a1">A1</p>
      <p className="mcf-cnb-bravo">BRAVO !</p>
      <img className="mcf-cnb-leon" src="/leon/bravo-a1.webp" alt="" />
      <div className="mcf-cnb-to">
        <p className="mcf-cnb-tieu">{tr("Chứng nhận", "Certificat", "Certificate")}</p>
        <p className="mcf-cnb-phu">{tr("Hoàn thành giáo trình DELF A1", "Parcours DELF A1 terminé", "DELF A1 course completed")}</p>
        <p className="mcf-cnb-xac">{tr("Chứng nhận học viên", "Ce certificat est décerné à", "This certifies that")}</p>
        <p className="mcf-cnb-ten">{ten || " "}</p>
        <p className="mcf-cnb-xac lon">{tr("đã hoàn thành toàn bộ giáo trình tiếng Pháp A1 tại Fracile.", "a terminé l'intégralité du parcours de français A1 sur Fracile.", "has completed the whole A1 French course at Fracile.")}</p>
        <p className="mcf-cnb-bravo2" lang="fr">Bravo pour tes progrès !</p>
        <div className="mcf-cnb-chan">
          <div className="mcf-cnb-tt">
            {qr ? <img className="mcf-cnb-qr" src={qr} alt="" /> : <span className="mcf-cnb-qr trong" />}
            <dl>
              <dt>{tr("Thời gian học", "Temps d'étude", "Study time")}</dt><dd>{cn ? dinhGio(cn.phut) : " "}</dd>
              <dt>{tr("Ngày cấp", "Délivré le", "Issued on")}</dt><dd>{ngay}</dd>
              <dt>{tr("Mã chứng nhận", "N° de certificat", "Certificate no.")}</dt><dd>{cn?.ma || " "}</dd>
            </dl>
          </div>
          <b className="mcf-cnb-web">FRACILE.VN</b>
          {/* 19/12 (chủ dự án): chữ ký và huy hiệu là ảnh chủ dự án gửi, thay cho chữ dựng bằng CSS. */}
          <img className="mcf-cnb-ky" src="/leon/chu-ky-leon.webp" alt="Léon" />
        </div>
        <p className="mcf-cnb-chu">{tr("Chứng nhận hoàn thành khoá học của Fracile, không phải bằng DELF.", "Certificat de fin de parcours Fracile. Ce n'est pas un diplôme DELF.", "Fracile course completion certificate. This is not a DELF diploma.")}</p>
      </div>
      <img className="mcf-cnb-huy" src="/leon/huy-hieu-aventure.webp" alt="" />
    </section>
  );
}

export default function ChungNhanA1({ chuDe, onDong, thu }) {
  const [ten, setTen] = useTenHocSinh();
  /* Nhận chứng nhận ở máy chủ: lấy mã + giờ học, và lưu tên in trên giấy (trang tra cứu hiện đúng tên này).
     Gọi lại sau khi ngừng gõ tên 0,8 giây. `thu` (chỉ preview.jsx) thay lời gọi máy chủ. */
  const [cn, setCn] = useState(thu || null);
  const [loiCn, setLoiCn] = useState(false);
  const [qr, setQr] = useState(null);
  useEffect(() => {
    if (thu) return undefined;
    const t = ten.trim(); if (!t) return undefined;
    let con = true;
    const h = setTimeout(async () => {
      const { data, error } = await supabase.rpc("cap_chung_nhan", { p_cap: "A1", p_ten: t });
      if (!con) return;
      if (error || !data?.ma) setLoiCn(true); else { setLoiCn(false); setCn(data); }
    }, 800);
    return () => { con = false; clearTimeout(h); };
  }, [ten, thu]);
  useEffect(() => {
    if (!cn?.ma) return;
    QRCode.toString(duongTraCuu(cn.ma), { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0E1B4D", light: "#FAF8F4" } })
      .then((svg) => setQr(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)).catch(() => setQr(null));
  }, [cn?.ma]);
  const ngay = new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  const khungRef = useRef(null);
  const [zoom, setZoom] = useState(0.6);
  useLayoutEffect(() => {
    const el = khungRef.current; if (!el) return undefined;
    const tinh = () => setZoom(Math.min(1, (el.clientWidth - 2) / RONG_A4));
    tinh();
    const ro = new ResizeObserver(tinh); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const phim = (e) => { if (e.key === "Escape") onDong(); };
    window.addEventListener("keydown", phim);
    return () => window.removeEventListener("keydown", phim);
  }, [onDong]);
  const taiPdf = () => {
    const cu = document.title;
    document.title = `FRACILE - Chung nhan Giao trinh DELF A1${ten ? ` - ${ten}` : ""}`;
    const traLai = () => { document.title = cu; window.removeEventListener("afterprint", traLai); };
    window.addEventListener("afterprint", traLai);
    window.print();
  };
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tr("Chứng nhận Giáo trình A1", "Certificat du parcours A1", "A1 course certificate")}
      className="mcf-in-phieu mcf-float fixed inset-0 z-[9999] flex flex-col items-center gap-3 overflow-y-auto bg-ink/60 p-3 sm:p-6">
      <div className="mcf-phieu-nut w-full max-w-3xl rounded-3xl bg-surface p-4 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="m-0 text-base font-extrabold text-ink">{tr("Chứng nhận hoàn thành Giáo trình DELF A1", "Certificat du parcours DELF A1", "DELF A1 course certificate")}</p>
            <p className="m-0 mt-0.5 text-sm text-soft">{tr("Bấm « Tải PDF » rồi chọn « Lưu dưới dạng PDF » ở ô máy in.", "Cliquez « Télécharger » puis choisissez « Enregistrer au format PDF ».", "Click « Download PDF » then choose « Save as PDF ».")}</p>
          </div>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")}
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border-0 bg-surface2 text-ink"><X size={18} /></button>
        </div>
        <label className="mt-3 block text-sm font-bold text-ink">
          {tr("Tên in trên chứng nhận", "Nom sur le certificat", "Name on the certificate")}
          <input value={ten} onChange={(e) => setTen(e.target.value.slice(0, 60))} placeholder={tr("Họ và tên của bạn", "Votre nom", "Your name")}
            className="mt-1 block w-full rounded-xl border border-solid border-line bg-surface2 px-3 py-2 font-sans text-sm text-ink outline-none focus:border-primary" />
        </label>
        {loiCn && <p className="m-0 mt-2 text-sm font-semibold text-danger">{tr("Chưa lấy được mã chứng nhận và giờ học. Kiểm tra mạng rồi sửa tên một chút để thử lại.", "Impossible d'obtenir le numéro et le temps d'étude. Vérifiez la connexion puis modifiez le nom pour réessayer.", "Could not get the certificate number and study time. Check your connection, then edit the name to retry.")}</p>}
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={taiPdf}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary">
            <Download size={16} /> {tr("Tải PDF", "Télécharger", "Download PDF")}
          </button>
        </div>
      </div>
      <div ref={khungRef} className="mcf-phieu-khung w-full max-w-3xl">
        <div className="mcf-phieu-giay" style={{ zoom }}>
          <TrangChungNhanA1 ten={ten.trim()} ngay={ngay} cn={cn} qr={qr} />
        </div>
      </div>
    </div>,
    document.body
  );
}

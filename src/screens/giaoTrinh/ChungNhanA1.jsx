import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Download, X, Award, PartyPopper } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useTenHocSinh } from "./PhieuTongKet.jsx";

/* Chứng nhận hoàn thành TOÀN BỘ Giáo trình DELF A1 (17/12/2026, chủ dự án: « thêm một chứng nhận lớn khi
 * học sinh xong toàn bộ Giáo trình A1 và dùng hình ảnh này để chúc mừng », ảnh poster Léon
 * `public/leon/poster-a1.webp`). Hiện khi mọi chủ đề và mọi bài kiểm tra chặng đều xong (GiaoTrinhA1 › BanDo).
 * In PDF bằng `window.print()` như phiếu tổng kết: cùng lớp `.mcf-in-phieu` và khung tờ A4 `.mcf-pk-*`
 * (base.css), phần riêng ở `.mcf-cna-*`. Không hiện số đếm. */

const RONG_A4 = 794;
const POSTER = "/leon/poster-a1.webp";

/* Thẻ chúc mừng trên bản đồ giáo trình. `chuDe`: [{ ma, ten, tenVi }] của mọi chủ đề đã xong. */
export function MungXongA1({ chuDe }) {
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
      {mo && <ChungNhanA1 chuDe={chuDe} onDong={() => setMo(false)} />}
    </>
  );
}

function TrangChungNhanA1({ ten, ngay, chuDe }) {
  return (
    <section className="mcf-pk-trang mcf-pk-cn">
      <div className="mcf-pk-cn-khung" />
      <i className="mcf-pk-goc a" /><i className="mcf-pk-goc b" /><i className="mcf-pk-goc c" /><i className="mcf-pk-goc d" />
      <div className="mcf-pk-cn-ruot">
        <div className="mcf-pk-logo"><img src="/logo-fracile.webp" alt="" width={30} height={30} />FRACILE</div>
        <p className="mcf-pk-cn-tieu">{tr("Chứng nhận", "Certificat", "Certificate")}</p>
        <p className="mcf-pk-cn-phu">{tr("Hoàn thành Giáo trình DELF A1", "Parcours DELF A1 terminé", "DELF A1 course completed")}</p>
        <div className="mcf-pk-gach" />
        <p className="mcf-pk-cn-xac">{tr("Chứng nhận rằng", "Ce certificat atteste que", "This certifies that")}</p>
        <p className="mcf-pk-cn-ten">{ten || " "}</p>
        <p className="mcf-pk-cn-xac">{tr("đã hoàn thành toàn bộ Giáo trình DELF A1 của FRACILE, gồm các chủ đề:", "a terminé l'intégralité du parcours DELF A1 de FRACILE, avec les thèmes :", "has completed the whole FRACILE DELF A1 course, including the topics:")}</p>
        <div className="mcf-cna-hang">
          <img className="mcf-cna-poster" src={POSTER} alt="" />
          <div className="mcf-cna-ds">
            {chuDe.map((c) => <div key={c.ma}><b lang="fr">{c.ten}</b>{c.tenVi && <em>{c.tenVi}</em>}</div>)}
          </div>
        </div>
      </div>
      <div className="mcf-pk-dau-son mcf-cna-dau"><span>A1<br />{ngay}</span></div>
      <div className="mcf-pk-ky">
        <div><b>{ten || " "}</b>{tr("Học viên", "Apprenant", "Learner")}</div>
        <div><b>FRACILE</b>{tr("Ngày cấp", "Délivré le", "Issued on")} {ngay}</div>
      </div>
      <p className="mcf-pk-cn-chu">{tr("Chứng nhận của FRACILE cho quá trình tự học, không phải bằng DELF.", "Certificat FRACILE d'apprentissage personnel. Ce n'est pas un diplôme DELF.", "A FRACILE certificate for self-study. This is not a DELF diploma.")}</p>
    </section>
  );
}

export default function ChungNhanA1({ chuDe, onDong }) {
  const [ten, setTen] = useTenHocSinh();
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
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={taiPdf}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary">
            <Download size={16} /> {tr("Tải PDF", "Télécharger", "Download PDF")}
          </button>
        </div>
      </div>
      <div ref={khungRef} className="mcf-phieu-khung w-full max-w-3xl">
        <div className="mcf-phieu-giay" style={{ zoom }}>
          <TrangChungNhanA1 ten={ten.trim()} ngay={ngay} chuDe={chuDe} />
        </div>
      </div>
    </div>,
    document.body
  );
}

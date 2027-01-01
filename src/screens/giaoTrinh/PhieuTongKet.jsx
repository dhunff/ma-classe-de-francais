import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, X, Award, Lock } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { capCuaMa } from "./capGT.js";
import { NoiDungGT } from "./KhoiGiaoTrinh.jsx";
import { OTenChungNhan, useTenChungNhan } from "./TenChungNhan.jsx";

/* Phiếu tổng kết in thành PDF (10/12/2026, chủ dự án: « phiếu này cho học sinh, làm bản pdf đẹp, có chứng
 * nhận hoàn thành đầy đủ »). Mở từ thẻ công cụ ở trạm đích của mỗi chủ đề (01/01/2027,
 * không còn là một bài học). « Xem nhanh » đọc trên màn hình, bấm nghe được; « Bản in » là tờ A4 của tệp PDF.
 *
 * Trang 1: các mục của khối `tomTat` (ví dụ tiếng Pháp + giải thích, bảng chia động từ, ghi chú), mỗi mục một thẻ.
 * Trang 2: chứng nhận có tên học sinh, CHỈ khi mọi bài của chủ đề (trừ bài đang soạn)
 * đã xong. Chưa đủ thì khung xem trước nói còn những bài nào, không in trang chứng nhận.
 *
 * Tải PDF = `window.print()` (« Lưu dưới dạng PDF » của trình duyệt), không thêm thư viện. Khi in chỉ còn
 * lớp này (`.mcf-in-phieu`, base.css), mỗi trang là một tờ A4 dọc (`@page phieu`). Màu viết cứng trong
 * base.css (`.mcf-pk-*`) có chủ đích: đây là tờ giấy, giữ nguyên ở cả bản tối. Không hiện số đếm. */

const RONG_A4 = 794;   // 210 mm ở 96 dpi: khung xem trước co tờ giấy theo chiều rộng này

const tachY = (o) => String(o ?? "").split(/\s*•\s*/).map((s) => s.trim()).filter(Boolean);

function DauTrang({ soCd, cd }) {
  const cap = capCuaMa(cd.ma);
  return (
    <div className="mcf-pk-dau">
      <div className="mcf-pk-logo"><img src="/logo-fracile.webp" alt="" width={34} height={34} />FRACILE</div>
      <p className="mcf-pk-nhan">{tr(`Giáo trình DELF ${cap} · Chủ đề ${soCd}`, `Parcours DELF ${cap} · Thème ${soCd}`, `DELF ${cap} course · Topic ${soCd}`)}</p>
      <h1 lang="fr">{cd.ten}</h1>
      {cd.tenVi && <p className="mcf-pk-phu">{cd.tenVi}</p>}
    </div>
  );
}

function TrangPhieu({ soCd, cd, khoi, ten, ngay }) {
  /* Khối `tomTat` (mục có ví dụ, bảng chia, ghi chú). Bài cũ còn dạng bảng thì mỗi dòng thành một mục,
     ý ngăn « • » thành từng dòng. */
  const muc = khoi.flatMap((k) => (k.loai === "tomTat" ? k.muc || []
    : k.loai === "bang" ? (k.hang || []).map((h) => ({ ten: h[0], y: tachY(h.slice(1).filter(Boolean).join(" • ")).map((x) => [x]) })) : []));
  return (
    <section className="mcf-pk-trang">
      <DauTrang soCd={soCd} cd={cd} />
      <div className="mcf-pk-than">
        <div className="mcf-pk-hang-dau">
          <h2>{tr("Phiếu tổng kết", "Fiche bilan", "Summary sheet")}</h2>
          <p>{ten ? <><b>{ten}</b> · </> : null}{ngay}</p>
        </div>
        <div className="mcf-pk-luoi">
          {muc.map((m, i) => (
            <div key={i} className={`mcf-pk-the${m.chia ? " rong" : ""}`}>
              <p className="mcf-pk-muc"><span>{i + 1}</span>{m.ten}</p>
              {m.chia && (
                <table className="mcf-pk-chia"><tbody>
                  {m.chia.map(([dt, dang], j) => <tr key={j}><th>{dt}</th><td lang="fr">{dang}</td></tr>)}
                </tbody></table>
              )}
              {m.y && <ul>{m.y.map(([fr, vi], j) => <li key={j}><b lang="fr">{fr}</b>{vi && <em>{vi}</em>}</li>)}</ul>}
              {m.ghi && <p className="mcf-pk-ghi">{m.ghi}</p>}
            </div>
          ))}
        </div>
        <p className="mcf-pk-meo">{tr("Đọc lại phiếu này trước bài kiểm tra cuối chủ đề và bài kiểm tra giữa chặng. Che cột phải, tự nói lại từng mục.", "Relisez cette fiche avant les évaluations. Cachez la colonne de droite et redites chaque point.", "Reread this sheet before the tests. Cover the right side and say each point again.")}</p>
      </div>
      <div className="mcf-pk-chan"><span>FRACILE · fracile.vn</span><span>{tr("Phiếu tổng kết", "Fiche bilan", "Summary sheet")}</span></div>
    </section>
  );
}

function TrangChungNhan({ soCd, cd, ten, ngay, dsBai }) {
  const cap = capCuaMa(cd.ma);
  return (
    <section className="mcf-pk-trang mcf-pk-cn">
      <div className="mcf-pk-cn-khung" />
      <i className="mcf-pk-goc a" /><i className="mcf-pk-goc b" /><i className="mcf-pk-goc c" /><i className="mcf-pk-goc d" />
      <div className="mcf-pk-cn-ruot">
        <div className="mcf-pk-logo"><img src="/logo-fracile.webp" alt="" width={30} height={30} />FRACILE</div>
        <p className="mcf-pk-cn-tieu">{tr("Chứng nhận", "Certificat", "Certificate")}</p>
        <p className="mcf-pk-cn-phu">{tr("Hoàn thành chủ đề", "Thème terminé", "Topic completed")}</p>
        <div className="mcf-pk-gach" />
        <p className="mcf-pk-cn-xac">{tr("Chứng nhận rằng", "Ce certificat atteste que", "This certifies that")}</p>
        <p className="mcf-pk-cn-ten">{ten || " "}</p>
        <p className="mcf-pk-cn-xac">{tr(`đã hoàn thành đầy đủ Chủ đề ${soCd} của Giáo trình DELF ${cap}`, `a terminé l'intégralité du thème ${soCd} du parcours DELF ${cap}`, `has fully completed Topic ${soCd} of the DELF ${cap} course`)}</p>
        <p className="mcf-pk-cn-cd" lang="fr">{cd.ten}</p>
        {cd.tenVi && <p className="mcf-pk-cn-vi">{cd.tenVi}</p>}
        <div className="mcf-pk-cn-ds">
          {dsBai.map((b) => <div key={b.ma}>{b.ten}</div>)}
        </div>
      </div>
      <img className="mcf-pk-leon" src="/leon/tuyet-voi.webp" alt="" />
      <div className="mcf-pk-dau-son"><span>{tr("Đã hoàn thành", "Terminé", "Completed")}<br />{ngay}</span></div>
      <div className="mcf-pk-ky">
        <div><b>{ten || " "}</b>{tr("Học viên", "Apprenant", "Learner")}</div>
        <div><b>FRACILE</b>{tr("Ngày cấp", "Délivré le", "Issued on")} {ngay}</div>
      </div>
      <p className="mcf-pk-cn-chu">{tr("Chứng nhận của FRACILE cho quá trình tự học, không phải bằng DELF.", "Certificat FRACILE d'apprentissage personnel. Ce n'est pas un diplôme DELF.", "A FRACILE certificate for self-study. This is not a DELF diploma.")}</p>
    </section>
  );
}

export default function PhieuTongKet({ soCd, chuDe, khoi, onDong, thu = false }) {
  const [banIn, setBanIn] = useState(false);
  const q = useTenChungNhan(chuDe.cd.ma, thu);
  const ten = q.tenIn;
  const conLai = chuDe.bai.filter((o) => o.tt !== "sapCo" && o.tt !== "xong");
  const du = conLai.length === 0;
  const dsBai = chuDe.bai.filter((o) => o.tt === "xong").map((o) => o.bai);
  const ngay = new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

  /* Xem trước: co tờ A4 cho vừa khung (zoom), khi in thì về cỡ thật (base.css). */
  const khungRef = useRef(null);
  const [zoom, setZoom] = useState(0.6);
  useLayoutEffect(() => {
    const el = khungRef.current; if (!el) return undefined;
    const tinh = () => el.clientWidth && setZoom(Math.min(1, (el.clientWidth - 2) / RONG_A4));
    tinh();
    const ro = new ResizeObserver(tinh); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const phim = (e) => { if (e.key === "Escape") onDong(); };
    window.addEventListener("keydown", phim);
    return () => window.removeEventListener("keydown", phim);
  }, [onDong]);

  /* Tên tệp PDF trình duyệt đề xuất lấy từ document.title: đặt tạm rồi trả lại sau khi in. */
  const taiPdf = () => {
    const cu = document.title;
    document.title = `FRACILE - Phieu tong ket - Chu de ${soCd}${ten ? ` - ${ten}` : ""}`;
    const traLai = () => { document.title = cu; window.removeEventListener("afterprint", traLai); };
    window.addEventListener("afterprint", traLai);
    window.print();
  };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tr("Phiếu tổng kết PDF", "Fiche bilan PDF", "Summary sheet PDF")}
      className="mcf-in-phieu mcf-float fixed inset-0 z-[9999] flex flex-col items-center gap-3 overflow-y-auto bg-ink/60 p-3 sm:p-6">
      <div className="mcf-phieu-nut w-full max-w-3xl rounded-3xl bg-surface p-4 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="m-0 text-base font-extrabold text-ink">{tr("Phiếu tổng kết", "Fiche bilan", "Summary sheet")} · {chuDe.cd.ten}</p>
            <p className="m-0 mt-0.5 text-sm text-soft">{tr("Bấm « Tải PDF » rồi chọn « Lưu dưới dạng PDF » ở ô máy in.", "Cliquez « Télécharger » puis choisissez « Enregistrer au format PDF ».", "Click “Download PDF”, then choose “Save as PDF” as the printer.")}</p>
          </div>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")}
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border-0 bg-surface2 text-ink"><X size={18} /></button>
        </div>
        <OTenChungNhan q={q} nhan={tr("Tên in trên phiếu và chứng nhận", "Nom sur la fiche et le certificat", "Name on the sheet and certificate")} />
        {du ? (
          <p className="m-0 mt-3 flex items-center gap-2 rounded-2xl bg-ok-soft p-3 text-sm font-bold text-ok"><Award size={18} className="shrink-0" />
            {tr("Bạn đã hoàn thành cả chủ đề: phiếu có kèm chứng nhận mang tên bạn.", "Thème terminé : la fiche inclut votre certificat.", "Topic completed: the sheet includes your certificate.")}</p>
        ) : (
          <details className="mt-3 rounded-2xl bg-warn-soft p-3 text-sm text-ink">
            <summary className="cursor-pointer font-bold"><Lock size={16} className="mr-1.5 inline align-[-3px] text-warn" />
              {tr("Làm xong các bài còn lại thì phiếu có thêm chứng nhận. Xem các bài đó", "Le certificat s'ajoute une fois le thème terminé. Voir les leçons restantes", "Finish the topic to add your certificate. See the remaining lessons")}</summary>
            <ul className="m-0 mt-1.5 pl-6">{conLai.map((o) => <li key={o.bai.ma}>{o.bai.ten}</li>)}</ul>
          </details>
        )}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={tr("Cách xem", "Affichage", "View")} className="inline-flex rounded-full bg-surface2 p-1">
            {[[false, tr("Xem nhanh", "Aperçu", "Quick view")], [true, tr("Bản in", "Version imprimée", "Print version")]].map(([v, t]) => (
              <button key={String(v)} type="button" aria-pressed={banIn === v} onClick={() => setBanIn(v)}
                className={`min-h-[36px] cursor-pointer rounded-full border-0 px-4 font-sans text-xs font-bold ${banIn === v ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft hover:text-ink"}`}>{t}</button>
            ))}
          </div>
          {/* Có chứng nhận thì phải chốt tên trước, để không in được tờ mang tên khác. Chỉ có phiếu thì tải được ngay, không tên. */}
          <button type="button" onClick={taiPdf} disabled={du && !q.daChot}
            className="inline-flex cursor-pointer disabled:cursor-default disabled:opacity-50 items-center gap-2 rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary">
            <Download size={16} /> {tr("Tải PDF", "Télécharger", "Download PDF")}
          </button>
        </div>
      </div>
      {!banIn && <div className="mcf-phieu-nut w-full max-w-3xl"><NoiDungGT khoi={khoi} /></div>}
      <div ref={khungRef} className={`mcf-phieu-khung w-full max-w-3xl ${banIn ? "" : "hidden"}`}>
        <div className="mcf-phieu-giay" style={{ zoom }}>
          <TrangPhieu soCd={soCd} cd={chuDe.cd} khoi={khoi} ten={ten} ngay={ngay} />
          {du && <TrangChungNhan soCd={soCd} cd={chuDe.cd} ten={ten} ngay={ngay} dsBai={dsBai} />}
        </div>
      </div>
    </div>,
    document.body
  );
}

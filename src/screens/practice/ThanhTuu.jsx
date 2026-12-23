import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Award, Check, ChevronDown, ChevronLeft, Lock, Medal, Printer, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import { KY } from "./LuyenTheoCap.jsx";
import HuyHieuHang from "./HuyHieuHang.jsx";
import { khungCuon } from "../giaoTrinh/GiaoTrinhA1.jsx";
import { ChanThe, DauThe, HinhChim, MAU_O, OCap, OMau, THE_BAM, THE_NEN } from "../../shared/TheNoiDung.jsx";
import { THANG_HANG, tinhMoiCap } from "../../shared/hangLuyenTap.js";

/* Trang Thành tựu của Luyện tập, mở bằng nút nhỏ ở đầu trang (23/12, trước là tab (01/11/2026): thang hạng và chứng nhận từng kỹ năng lớn, từng
 * trình độ. Mọi số tính từ `exercises` + `hist` qua shared/hangLuyenTap.js, không lưu riêng.
 * 22/12 (chủ dự án: « làm lại phần thành tựu luôn »): dựng bằng bộ thẻ TheNoiDung. Đầu trang là chứng nhận
 * gần nhất, rồi thang hạng, rồi mỗi trình độ một khối; trình độ chưa đạt kỹ năng nào thì thu gọn. */

const MO_TA_HANG = () => ({
  S: [tr("Xuất sắc", "Excellent", "Outstanding"), "95–100%"],
  A: [tr("Giỏi", "Très bien", "Very good"), "85–94%"],
  B: [tr("Đạt", "Validé", "Passed"), "70–84%"],
  C: [tr("Gần đạt", "Presque", "Almost"), "60–69%"],
  D: [tr("Cần ôn", "À revoir", "Needs review"), "50–59%"],
  F: [tr("Làm lại", "À refaire", "Try again"), tr("Dưới 50%", "Moins de 50 %", "Under 50%")],
});

/* Tờ chứng nhận: giấy trắng ở cả bản tối, vì nó là một tờ giấy và phải in được. */
function ToChungNhan({ cn, ten, onDong }) {
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tr("Chứng nhận hoàn thành", "Certificat de réussite", "Certificate of completion")}
      className="mcf-in-cn mcf-float fixed inset-0 z-[9999] flex flex-col items-center gap-3 overflow-y-auto bg-ink/60 p-4 sm:justify-center">
      <div className="mcf-cn-nut flex w-full max-w-4xl justify-end gap-2">
        <button type="button" onClick={() => window.print()} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-surface px-4 py-2 font-sans text-sm font-bold text-ink"><Printer size={16} /> {tr("In chứng nhận", "Imprimer", "Print")}</button>
        <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 bg-surface text-ink"><X size={18} /></button>
      </div>
      <article className="mcf-cn-giay w-full max-w-4xl shrink-0">
        <div className="mcf-cn-khung flex flex-col items-center text-center">
          <div className="flex items-center gap-2"><img src="/logo-fracile.webp" alt="" width={40} height={40} className="h-10 w-10 object-contain" /><span className="text-lg font-extrabold">FRACILE</span></div>
          <p className="mcf-cn-nhan m-0 mt-4">{tr("Chứng nhận hoàn thành", "Certificat de réussite", "Certificate of completion")}</p>
          <p className="m-0 mt-5 text-sm">{tr("Chứng nhận rằng", "Ce certificat atteste que", "This certifies that")}</p>
          <p className="mcf-cn-ten m-0 mt-1">{ten}</p>
          <p className="m-0 mt-3 text-sm">{tr("đã hoàn thành lộ trình luyện tập", "a terminé le parcours d'entraînement", "has completed the practice path")}</p>
          <p className="m-0 mt-1 text-2xl font-extrabold">{cn.ten}</p>
          <div className="mt-5 flex items-center gap-3">
            {cn.hang ? <HuyHieuHang hang={cn.hang} size={64} /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-amber-400 text-amber-950"><Award size={34} /></span>}
            <p className="m-0 text-left text-sm font-bold leading-snug">
              {cn.hang ? tr(`Hạng ${cn.hang}`, `Rang ${cn.hang}`, `Rank ${cn.hang}`) : tr("Hoàn thành", "Terminé", "Completed")}
              {cn.tb !== null && <span className="block font-medium">{tr(`Trung bình ${Math.round(cn.tb * 100)}%`, `Moyenne ${Math.round(cn.tb * 100)} %`, `Average ${Math.round(cn.tb * 100)}%`)}</span>}
              {cn.luc > 0 && <span className="block font-medium">{new Date(cn.luc).toLocaleDateString("vi-VN")}</span>}
            </p>
          </div>
          <p className="mcf-cn-chu m-0 mt-5">{tr("Chứng nhận của FRACILE cho quá trình tự luyện, không phải bằng DELF hay DALF.", "Certificat FRACILE d'entraînement personnel. Ce n'est pas un diplôme DELF ou DALF.", "A FRACILE certificate for self-study. This is not a DELF or DALF diploma.")}</p>
        </div>
      </article>
    </div>,
    document.body
  );
}

const MAU_KY = { CO: MAU_O.xanh, CE: MAU_O.luc, PE: MAU_O.do, PO: MAU_O.tim };
/* Vàng của chứng nhận: cùng màu ở bản sáng và tối, vì là màu nhận dạng của tờ chứng nhận. */
const VANG = "from-amber-600 to-orange-700";

const Thanh = ({ x, mau, className = "" }) => (
  <span aria-hidden className={`block h-1.5 overflow-hidden rounded-full bg-surface2 ${className}`}>
    <span className={`block h-full rounded-full bg-gradient-to-r ${mau}`} style={{ width: `${Math.min(1, x) * 100}%` }} />
  </span>
);

/* Thẻ chứng nhận một kỹ năng lớn: đã nhận thì mở được, chưa nhận thì nói còn thiếu gì. */
function OChungNhan({ ten, Icon, mau, cn, moTa, onMo }) {
  const Goc = cn.du ? "button" : "div";
  return (
    <Goc {...(cn.du ? { type: "button", onClick: onMo } : {})}
      className={`${cn.du ? `${THE_BAM} cursor-pointer !border-amber-500/60` : THE_NEN} flex h-full w-full min-w-0 flex-col p-4 text-left font-sans`}>
      {cn.du && <HinhChim Icon={Award} size={92} />}
      <span className="flex items-start justify-between gap-2">
        <OMau mau={mau} Icon={Icon} className={`h-11 w-11 [&>svg]:h-5 [&>svg]:w-5 ${cn.du || cn.dat ? "" : "opacity-50"}`} />
        {cn.du ? (cn.hang ? <HuyHieuHang hang={cn.hang} size={36} /> : <span className="grid h-9 w-9 place-items-center rounded-full bg-ok-soft text-ok"><Check size={18} strokeWidth={3} /></span>)
          : <Lock size={15} className="mt-1 shrink-0 text-soft" />}
      </span>
      <span className="mt-3 block text-sm font-extrabold leading-snug text-ink">{ten}</span>
      {cn.du ? <ChanThe mau={mau}>{moTa}</ChanThe> : (
        <>
          <span className="mt-0.5 block text-xs font-semibold leading-relaxed text-soft">{moTa}</span>
          <span className="mt-auto block pt-3"><Thanh x={cn.tong ? cn.dat / cn.tong : 0} mau={mau} /></span>
        </>
      )}
    </Goc>
  );
}

/* Một trình độ: đầu khối bấm để mở hoặc thu gọn, bốn kỹ năng lớn, rồi chứng nhận cả trình độ. */
function KhoiCap({ c, KYN, moTaKy, onMo, moSan }) {
  const [mo, setMo] = useState(moSan);
  const tenCap = tr(`Trình độ ${c.cap}`, `Niveau ${c.cap}`, `Level ${c.cap}`);
  const coDat = c.kyLon.some((k) => k.dat > 0), soKy = c.kyLon.filter((k) => k.du).length;
  const Goc = c.du ? "button" : "div";
  return (
    <section className={`${THE_NEN} p-4 sm:p-5`}>
      <h2 className="m-0">
        <button type="button" onClick={() => setMo(!mo)} aria-expanded={mo} className="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left font-sans">
          <OCap cap={c.cap} className={`h-12 w-12 ${coDat ? "" : "opacity-60"}`} />
          <span className="min-w-0 flex-1">
            <span className="block text-base font-extrabold leading-snug text-ink">{tenCap}</span>
            <span className={`block text-xs font-semibold ${c.du ? "text-ok" : "text-soft"}`}>{c.du ? tr("Đã nhận chứng nhận trình độ", "Certificat du niveau obtenu", "Level certificate earned") : coDat ? tr("Đang luyện", "En cours", "In progress") : tr("Chưa đạt kỹ năng nào", "Aucune compétence validée", "No skill passed yet")}</span>
          </span>
          <ChevronDown size={18} className={`shrink-0 text-soft transition-transform motion-reduce:transition-none ${mo ? "rotate-180" : ""}`} />
        </button>
      </h2>
      {mo && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {c.kyLon.map((k) => {
              const m = KYN[k.ky], ten = `${m.ten} ${c.cap}`;
              return <OChungNhan key={k.ky} ten={ten} Icon={m.Icon} mau={MAU_KY[k.ky]} cn={k} moTa={moTaKy(k)} onMo={() => onMo(k, ten)} />;
            })}
          </div>
          <Goc {...(c.du ? { type: "button", onClick: () => onMo(c, tenCap) } : {})}
            className={`mt-3 flex w-full items-center gap-3 rounded-2xl border border-solid p-3 text-left font-sans ${c.du ? "cursor-pointer border-amber-500/60 bg-warn-soft transition-shadow hover:shadow-md" : "border-line bg-surface2"}`}>
            <OMau mau={c.du ? VANG : MAU_O.xam} Icon={Medal} className={`h-10 w-10 [&>svg]:h-5 [&>svg]:w-5 ${c.du ? "" : "opacity-60"}`} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold text-ink">{tr("Chứng nhận cả trình độ", "Certificat du niveau", "Level certificate")}</span>
              <span className={`block text-xs font-semibold ${c.du ? "text-ink" : "text-soft"}`}>{c.du ? tr("Xem chứng nhận", "Voir le certificat", "View certificate") : tr(`Cần đủ 4 kỹ năng, có ${soKy}`, `${soKy}/4 compétences`, `${soKy}/4 skills`)}</span>
            </span>
            {c.du && c.hang ? <HuyHieuHang hang={c.hang} size={36} /> : !c.du && <Lock size={15} className="mr-1 shrink-0 text-soft" />}
          </Goc>
        </>
      )}
    </section>
  );
}

export default function ThanhTuu({ exercises, hist, biKhoa, ten, onVe }) {
  /* Mở từ nút nhỏ ở đầu hoặc từ cuối thẻ kỹ năng: luôn hiện từ đầu trang. */
  useEffect(() => { khungCuon().scrollTo({ top: 0 }); }, []);
  const moiCap = useMemo(() => tinhMoiCap(exercises, hist, biKhoa), [exercises, hist, biKhoa]);
  const [xem, setXem] = useState(null);
  const KYN = KY();
  const moTaHang = MO_TA_HANG();
  const dem = Object.fromEntries(THANG_HANG.map(({ hang }) => [hang, moiCap.reduce((n, c) => n + c.dem[hang], 0)]));
  const soCn = moiCap.reduce((n, c) => n + c.kyLon.filter((k) => k.du).length + (c.du ? 1 : 0), 0);
  const moTaKy = (k) => {
    if (k.du) return tr("Xem chứng nhận", "Voir le certificat", "View certificate");
    if (k.sapCo) return tr(`Đạt ${k.dat}/${k.tong}, còn kỹ năng đang soạn`, `${k.dat}/${k.tong} validées, d'autres en préparation`, `${k.dat}/${k.tong} passed, others being prepared`);
    return tr(`Đạt ${k.dat}/${k.tong} kỹ năng nhỏ`, `${k.dat}/${k.tong} sous-compétences validées`, `${k.dat}/${k.tong} sub-skills passed`);
  };
  /* Chứng nhận gần nhất: đã đạt ít nhất một kỹ năng nhỏ, tỉ lệ cao nhất. Kỹ năng lớn còn phần đang soạn thì
     chưa thể nhận được nên không mời. */
  const gan = moiCap.flatMap((c) => c.kyLon.map((k) => ({ ...k, cap: c.cap }))).filter((k) => !k.du && !k.sapCo && k.dat > 0)
    .sort((a, b) => b.dat / b.tong - a.dat / a.tong)[0];
  const coDat = moiCap.some((c) => c.kyLon.some((k) => k.dat > 0));
  return (
    <div className="grid gap-4">
      {onVe && (
        <button type="button" onClick={onVe}
          className="group inline-flex cursor-pointer items-center gap-1 justify-self-start rounded-full border border-solid border-line bg-surface py-2 pl-2.5 pr-4 font-sans text-sm font-bold text-ink transition-colors hover:border-primary hover:text-primary">
          <ChevronLeft size={17} className="transition-transform group-hover:-translate-x-0.5" /> {tr("Về bài luyện", "Retour aux exercices", "Back to practice")}
        </button>
      )}
      <section className={`${THE_NEN} mcf-cau-vao flex flex-wrap items-center gap-4 p-5`}>
        <Leon cam={soCn ? "yeah" : "quyet-tam"} size={84} className="shrink-0" />
        <div className="min-w-[13rem] flex-1">
          <h2 className="m-0 text-xl font-extrabold text-ink">{soCn ? tr(`Bạn có ${soCn} chứng nhận`, `Vous avez ${soCn} certificat${soCn > 1 ? "s" : ""}`, `You have ${soCn} certificate${soCn > 1 ? "s" : ""}`) : tr("Chứng nhận đầu tiên đang chờ bạn", "Votre premier certificat vous attend", "Your first certificate is waiting")}</h2>
          <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{tr("Đạt mọi kỹ năng nhỏ của một kỹ năng lớn để nhận chứng nhận. Đủ bốn kỹ năng lớn là nhận chứng nhận cả trình độ.", "Validez toutes les sous-compétences d'une compétence pour obtenir son certificat. Les quatre compétences donnent le certificat du niveau.", "Pass every sub-skill of a skill to earn its certificate. All four skills earn the level certificate.")}</p>
        </div>
        {gan && (
          <div className="w-full rounded-2xl border border-solid border-line bg-surface p-3 shadow-sm md:w-64">
            <p className="m-0 mb-2 text-[11px] font-bold text-soft">{tr("Chứng nhận gần nhất", "Certificat le plus proche", "Closest certificate")}</p>
            <div className="flex items-center gap-3">
              <OMau mau={MAU_KY[gan.ky]} Icon={KYN[gan.ky].Icon} className="h-10 w-10 [&>svg]:h-5 [&>svg]:w-5" />
              <div className="min-w-0 flex-1">
                <p className="m-0 text-sm font-extrabold leading-snug text-ink">{KYN[gan.ky].ten} {gan.cap}</p>
                <p className="m-0 text-xs font-semibold text-soft">{moTaKy(gan)}</p>
              </div>
            </div>
            <Thanh x={gan.dat / gan.tong} mau={MAU_KY[gan.ky]} className="mt-3" />
          </div>
        )}
      </section>

      <section className={`${THE_NEN} p-4 sm:p-5`}>
        <DauThe mau={VANG} Icon={Medal} tieuDe={tr("Thang hạng", "Échelle des rangs", "Rank scale")} moTa={tr("Từ B trở lên là đạt.", "À partir de B, c'est validé.", "B or above is a pass.")} />
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 lg:grid-cols-6">
          {THANG_HANG.map(({ hang }) => (
            <li key={hang} className={`flex min-w-0 flex-col items-center rounded-2xl px-2 py-3 text-center ${dem[hang] ? "bg-primary-soft" : "bg-surface2"}`}>
              <HuyHieuHang hang={hang} size={44} className={dem[hang] ? "" : "opacity-60"} />
              <span className="mt-2 block text-sm font-extrabold leading-snug text-ink">{moTaHang[hang][0]}</span>
              <span className="block text-xs text-soft">{moTaHang[hang][1]}</span>
              <span className={`mt-1 block text-xs font-bold tabular-nums ${dem[hang] ? "text-ink" : "text-soft"}`}>{tr(`${dem[hang]} kỹ năng`, `${dem[hang]} compét.`, `${dem[hang]} skills`)}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-4 text-xs leading-relaxed text-soft">{tr("Mỗi bài lấy điểm cao nhất, nên làm lại chỉ có thể lên hạng. Bài viết tự do chưa có điểm máy chấm nên ghi Hoàn thành, không xếp hạng. Bài nói được AI chấm từng câu.", "Chaque exercice compte pour sa meilleure note : refaire ne peut que faire monter. Les textes libres n'ont pas de note automatique : ils comptent comme terminés, sans rang. L'oral est noté par l'IA, question par question.", "Each exercise counts its best score, so retrying can only raise your rank. Free writing has no automatic score, so it shows as completed without a rank. Speaking is scored by AI, question by question.")}</p>
      </section>

      {/* `key` theo trạng thái mở sẵn: điểm về sau lần dựng đầu thì tính lại khối nào mở sẵn. */}
      {moiCap.map((c, i) => {
        const san = coDat ? c.kyLon.some((k) => k.dat > 0) : i === 0;
        return <KhoiCap key={`${c.cap}-${san}`} c={c} KYN={KYN} moTaKy={moTaKy} moSan={san} onMo={(cn, tenCn) => setXem({ ...cn, ten: tenCn })} />;
      })}
      {xem && <ToChungNhan cn={xem} ten={ten} onDong={() => setXem(null)} />}
    </div>
  );
}

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { Play } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { MAU_BO, MUC_BO } from "../../shared/mauBo.js";
import { MO_THE_TROI } from "./danhMucTroChoi.js";
import { tenMuc } from "./DauTroChoi.jsx";

/* Sảnh trò chơi làm lại cho đồng bộ với Flashcard (23/12). Mỗi trò một tấm thẻ mang màu nhận dạng (`mau` ở
 * danhMucTroChoi.js, chữ luôn MUC_BO, không đảo sáng tối). Trò chơi nhanh có một « cảnh chơi » nhỏ bằng từ tiếng Pháp:
 * đứng yên đã nói được cách chơi, rê chuột hoặc tới bằng phím Tab thì cảnh diễn ra. Trò có cốt truyện: Léon đủ màu nhô
 * lên khỏi mép thẻ. Trò mới phải có `mau`, mục ở MO_THE_TROI và (nếu là trò nhanh) một cảnh ở CANH. */

const NAY = " transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none ";
const HIEN = " transition-opacity duration-300 motion-reduce:transition-none ";
const GIAY = "rounded-lg bg-white px-2.5 py-1 shadow-[0_3px_8px_rgba(27,32,51,0.16)] ";
const SONG = [10, 22, 34, 18, 28, 14], SONG2 = [16, 30, 20, 36, 24, 12];

export const CANH = {
  flashcard: () => (
    <span className="relative block h-16 w-32">
      <span className={GIAY + NAY + "absolute left-[3.7rem] top-5 rotate-6 py-2.5 group-hover:translate-x-3 group-hover:rotate-12 group-focus-visible:translate-x-3"} lang="vi">vậy nên</span>
      <span className={GIAY + NAY + "absolute left-0 top-0 -rotate-6 py-2.5 group-hover:-translate-x-3 group-hover:-rotate-12 group-focus-visible:-translate-x-3"}>du coup</span>
    </span>
  ),
  gioi_tinh: ({ dam }) => (
    <span className="relative flex h-[4.5rem] w-32 items-end justify-between">
      {["LE", "LA"].map((x) => <span key={x} className="grid h-9 w-14 place-items-center rounded-b-xl rounded-t-sm text-sm text-white" style={{ background: dam }}>{x}</span>)}
      <span className={GIAY + NAY + "absolute left-1/2 top-0 -ml-9 w-[4.5rem] text-center group-hover:translate-x-9 group-hover:translate-y-3 group-hover:rotate-12 group-focus-visible:translate-x-9"}>maison</span>
    </span>
  ),
  nghe_chon: ({ dam }) => (
    <span className="flex items-center">
      {[SONG, SONG2].map((ds, j) => (
        <span key={j} className={"flex h-12 items-center gap-1 rounded-lg bg-white px-2 shadow-[0_3px_8px_rgba(27,32,51,0.16)]" + NAY + (j ? "ml-3 rotate-6 group-hover:-translate-x-1.5 group-hover:rotate-0 group-focus-visible:rotate-0" : "-rotate-6 group-hover:translate-x-1.5 group-hover:rotate-0 group-focus-visible:rotate-0")}>
          {ds.map((h, k) => <span key={k} className="w-1 rounded-full" style={{ height: h, background: dam }} />)}
        </span>
      ))}
    </span>
  ),
  mua_chu: () => (
    <span className="flex h-[4.5rem] items-start gap-1.5 max-sm:gap-0.5 max-sm:text-xs">
      {[["pluie", "mt-5 group-hover:translate-y-3"], ["fleur", "group-hover:translate-y-8"], ["nez", "mt-8 group-hover:translate-y-1"]].map(([x, l]) => <span key={x} className={GIAY + NAY + "!rounded-full !px-2 " + l}>{x}</span>)}
    </span>
  ),
  xep_cau: ({ dam }) => (
    <span className="flex items-end border-0 border-b-2 border-solid pb-1.5" style={{ borderColor: dam }}>
      {[["Je", "group-hover:translate-x-1.5"], ["pars", "mx-2 max-sm:mx-1"], ["à Nice", "group-hover:-translate-x-1.5"]].map(([x, l]) => (
        <span key={x} className={"relative whitespace-nowrap rounded-md bg-white px-2 py-1.5 max-sm:px-1 max-sm:text-xs shadow-[0_3px_8px_rgba(27,32,51,0.16)]" + NAY + l}>{x}
          {["left-1", "right-1"].map((b) => <span key={b} className={"absolute -bottom-1.5 h-2.5 w-2.5 rounded-full " + b} style={{ background: dam }} />)}
        </span>
      ))}
    </span>
  ),
  san_loi: ({ dam }) => (
    <span className={GIAY + "-rotate-2 py-3 text-[15px]"}>Elle est <span className="relative ml-1.5 mr-1">parti<span className={HIEN + "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"} style={{ color: dam }}>e</span>
      <span className={"absolute -inset-x-1.5 -inset-y-1 rounded-[50%] border-2 border-solid" + HIEN + "group-hover:opacity-0 group-focus-visible:opacity-0"} style={{ borderColor: dam }} /></span></span>
  ),
  dung_sai: ({ dam }) => (
    <span className="flex items-center gap-2.5">
      <span className={"rounded-lg border-2 border-solid px-2 py-1" + NAY + "-rotate-6 group-hover:scale-90"} style={{ borderColor: dam, color: dam }}>VRAI</span>
      <span className={"rounded-lg px-2 py-1.5 text-white" + NAY + "rotate-6 group-hover:-rotate-3 group-hover:scale-125 group-focus-visible:scale-125"} style={{ background: dam }}>FAUX</span>
    </span>
  ),
  chep_nhanh: ({ dam }) => (
    <span className="flex gap-1">
      {[..."SECRET"].map((x, k) => {
        const an = k === 1 || k === 3 || k === 4;
        return <span key={k} className="relative grid h-8 w-[1.2rem] place-items-center rounded-md bg-white shadow-[0_3px_8px_rgba(27,32,51,0.16)]">
          <span className={an ? HIEN + "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" : ""} style={an ? { transitionDelay: `${k * 60}ms` } : undefined}>{x}</span>
          {an && <span className={"absolute h-1.5 w-1.5 rounded-full" + HIEN + "group-hover:opacity-0 group-focus-visible:opacity-0"} style={{ background: dam }} />}
        </span>;
      })}
    </span>
  ),
  noi_mo_khoa: ({ dam }) => (
    <span className="relative grid h-[4.5rem] w-32 place-items-center overflow-hidden rounded-t-xl bg-white">
      Salut !
      {["left-0 origin-left group-hover:scale-x-[.35] group-focus-visible:scale-x-[.35]", "right-0 origin-right group-hover:scale-x-[.35] group-focus-visible:scale-x-[.35]"].map((l) => (
        <span key={l} className={"absolute inset-y-0 w-[31%]" + NAY + l} style={{ background: `repeating-linear-gradient(90deg, ${dam} 0 9px, color-mix(in srgb, ${dam} 82%, #000) 9px 12px)` }} />
      ))}
    </span>
  ),
};

/* Kỷ lục: chỉ nêu mức đã chơi, chưa chơi mức nào thì không hiện gì. */
function KyLuc({ ma, kl }) {
  const co = ["de", "vua", "kho"].filter((m) => kl[`${ma}:${m}`] != null);
  if (!co.length) return null;
  return <span className="mt-1.5 block text-xs font-bold tabular-nums">{tr("Kỷ lục:", "Record :", "Best:")} {co.map((m) => `${tenMuc(m)} ${kl[`${ma}:${m}`]}`).join(", ")}</span>;
}

/* Trò có cốt truyện. Léon đứng sau tấm trắng ghi tên trò, đầu nhô khỏi mép trên của thẻ. */
const CAO_LEON = { tham_tu: 318, do_vui: 300, phieu_luu: 300 };
function TheTruyen({ x, kl, i }) {
  const m = MAU_BO[x.mau];
  return (
    <Link to={`/etudiant/tro-choi/${x.ma}`} style={{ animationDelay: `${i * 70}ms`, color: MUC_BO }}
      className="mcf-cau-vao group relative block pt-10 no-underline outline-none max-md:w-[17rem] max-md:shrink-0 max-md:snap-center">
      <span className={"relative block h-[20rem] rounded-3xl shadow-[0_10px_22px_rgba(27,32,51,0.16)] group-focus-visible:ring-4 group-focus-visible:ring-primary group-active:scale-[0.98]" + NAY} style={{ background: m.nen }}>
        <span aria-hidden className="absolute inset-x-0 -top-10 bottom-0 flex justify-center overflow-hidden rounded-b-3xl">
          <img src={x.leon.src} alt="" loading="lazy" draggable={false} style={{ height: CAO_LEON[x.ma] ?? 300 }}
            className={"mt-3 w-auto max-w-none shrink-0 select-none origin-bottom group-hover:-translate-y-2 group-hover:rotate-2" + NAY} />
        </span>
        <span className={"absolute inset-x-3 bottom-3 flex items-end gap-3 rounded-2xl p-4 shadow-[0_4px_12px_rgba(27,32,51,0.14)]"} style={{ background: `color-mix(in srgb, ${m.nen} 7%, #FFFFFF)` }}>
          <span className="min-w-0 flex-1">
            <span className="block text-xl font-extrabold leading-tight tracking-tight">{x.ten}</span>
            <span className="mt-1 block text-sm leading-snug">{tr(...MO_THE_TROI[x.ma])}</span>
            <KyLuc ma={x.ma} kl={kl} />
          </span>
          <span className={"grid h-11 w-11 shrink-0 place-items-center rounded-full text-white group-hover:scale-110" + NAY} style={{ background: m.dam }}><Play size={17} fill="currentColor" className="ml-0.5" /></span>
        </span>
      </span>
    </Link>
  );
}

function TheNhanh({ x, kl, i }) {
  const m = MAU_BO[x.mau];
  return (
    <Link to={x.den ?? `/etudiant/tro-choi/${x.ma}`} style={{ animationDelay: `${i * 45}ms`, color: MUC_BO }} className="mcf-cau-vao group relative flex pb-2 no-underline outline-none">
      <span aria-hidden className={"absolute inset-x-4 bottom-0 top-8 rounded-3xl group-hover:translate-y-1.5" + NAY} style={{ background: `color-mix(in srgb, ${m.nen} 72%, ${m.dam})` }} />
      <span className={"relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl p-5 shadow-[0_10px_22px_rgba(27,32,51,0.16)] group-focus-visible:ring-4 group-focus-visible:ring-primary group-active:scale-[0.98] max-sm:p-3.5" + NAY} style={{ background: m.nen }}>
        <span aria-hidden lang="fr" className="mb-4 grid h-24 place-items-center text-[13px] font-extrabold max-sm:mb-2.5"><span className="block sm:scale-125">{CANH[x.ma]?.(m)}</span></span>
        <span className="block text-lg font-extrabold leading-tight tracking-tight max-sm:text-base">{x.ten}</span>
        <span className="mt-1 block text-sm leading-snug max-sm:text-[13px]">{tr(...MO_THE_TROI[x.ma])}</span>
        {!x.den && <KyLuc ma={x.ma} kl={kl} />}
      </span>
    </Link>
  );
}

const NHOM_TRO = () => [
  ["tat", tr("Tất cả", "Tout", "All")],
  ["tu", tr("Từ vựng", "Vocabulaire", "Vocabulary")],
  ["ng", tr("Nghe và nói", "Écoute et oral", "Listening and speaking")],
  ["np", tr("Ngữ pháp", "Grammaire", "Grammar")],
  ["on", tr("Ôn luyện", "Révision", "Review")],
];

export default function SanhTro({ ds, kl }) {
  const [loc, setLoc] = useState("tat");
  const truyen = ds.filter((x) => x.leon);
  const hien = ds.filter((x) => !x.leon && (loc === "tat" || x.nhom === loc));
  return (
    <MotionConfig reducedMotion="user">
      <section className="mb-9">
        <h2 className="m-0 text-lg font-extrabold tracking-tight text-ink">{tr("Phiêu lưu cùng Léon", "Les aventures de Léon", "Adventures with Léon")}</h2>
        <p className="m-0 mt-0.5 text-sm text-soft">{tr("Trò dài có cốt truyện, chơi nhiều buổi.", "Des jeux à histoire, sur plusieurs séances.", "Story games, played over several sessions.")}</p>
        {/* Điện thoại: dải vuốt ngang; padding trong khung cuộn để tai Léon và bóng thẻ không bị cắt. */}
        <div className="no-scrollbar grid gap-5 max-md:-mx-4 max-md:flex max-md:snap-x max-md:gap-4 max-md:overflow-x-auto max-md:px-4 max-md:pb-7 md:grid-cols-3">
          {truyen.map((x, i) => <TheTruyen key={x.ma} x={x} kl={kl} i={i} />)}
        </div>
      </section>

      <section className="mb-9 max-md:-mt-3">
        <h2 className="m-0 text-lg font-extrabold tracking-tight text-ink">{tr("Chơi nhanh", "Parties rapides", "Quick rounds")}</h2>
        <LayoutGroup id="sanh-tro">
          <div role="group" aria-label={tr("Kỹ năng", "Compétence", "Skill")} className="no-scrollbar -mx-1 mb-4 mt-2 flex gap-1 overflow-x-auto p-1">
            {NHOM_TRO().map(([k, ten]) => {
              const chon = loc === k;
              return (
                <button key={k} type="button" aria-pressed={chon} onClick={() => { if (!chon) phat("tiep"); setLoc(k); }}
                  className={"relative shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-4 py-2 font-sans text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary max-sm:px-3 " + (chon ? "text-on-primary" : "text-soft hover:text-ink")}>
                  {chon && <motion.span layoutId="o-loc" aria-hidden className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <span className="relative">{ten}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
        <div key={loc} className="grid grid-cols-2 gap-5 max-sm:gap-3 lg:grid-cols-3">
          {hien.map((x, i) => <TheNhanh key={x.ma} x={x} kl={kl} i={i} />)}
        </div>
      </section>
    </MotionConfig>
  );
}

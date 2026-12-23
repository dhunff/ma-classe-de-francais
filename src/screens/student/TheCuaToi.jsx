import { trangThaiThe } from "../../shared/hocThe.js";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Plus, Search, Volume2, Pencil, Trash2, Check, X, Eye, EyeOff, Layers, ChevronDown, Loader2, Sparkles, Play } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import { phat } from "../../shared/amThanh.js";
import { MAU_BO, MUC_BO } from "../../shared/mauBo.js";

/* Tab « Flashcard » của Học tập: thẻ của CHÍNH học sinh (bảng so_tu, RLS chỉ chủ dòng).
 * Làm lại 17/11 (chủ dự án: « dễ dùng hơn và cá nhân hoá hơn »), KHÔNG đổi lược đồ:
 *
 *   Dễ dùng   · thêm thẻ ngay trên trang (Enter để lưu, con trỏ về ô đầu để thêm liên tiếp), không
 *               còn hộp thoại; sửa thẻ tại chỗ (trước chỉ xoá được); tìm, lọc, sắp xếp; nghe từ.
 *   Cá nhân   · lời chào theo tên và việc của HÔM NAY; mỗi thẻ mang trạng thái nhớ của riêng bạn,
 *               suy từ lịch ôn SM-2 đã có (reps, lapses, interval_days): Mới, Đang học, Hay quên,
 *               Đã thuộc; NHÓM tự đặt (dùng lại cột ten_bai: thẻ ghi từ bài tập mang sẵn tên bài);
 *               ôn riêng đúng các thẻ đang lọc; « Che nghĩa » và cách sắp xếp nhớ theo máy.
 *
 * Không thêm số đếm mới: hai con số có từ trước (tổng thẻ, cần ôn hôm nay) giữ nguyên, phần còn
 * lại là dải tỉ lệ và nhãn.
 *
 * 23/12 (chủ dự án: « đồng bộ lại thiết kế »): cùng dáng với Luyện thẻ và Thách đấu. Mỗi thẻ là một chồng thẻ màu,
 * tấm trắng phía sau ghi tên nhóm; MÀU là mức nhớ (MAU_TT), nên nhìn lưới là biết từ nào còn yếu. Ô thêm thẻ là hai
 * mặt của một tấm thẻ trống. Màu thẻ là màu nhận dạng (shared/mauBo.js), không đảo sáng tối, chữ trên đó luôn MUC_BO. */

const LO_XO = { type: "spring", stiffness: 420, damping: 32 };
const homNay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const boDau = (x) => String(x ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

/* Trạng thái nhớ của một thẻ, suy từ lịch ôn. Thứ tự xét: hay quên thắng đã thuộc. */
export { trangThaiThe };
const TT = () => ({
  moi: tr("Mới", "Nouvelle", "New"),
  hoc: tr("Đang học", "En cours", "Learning"),
  quen: tr("Hay quên", "Souvent oubliée", "Often forgotten"),
  thuoc: tr("Đã thuộc", "Acquise", "Mastered"),
});
const MAU_TT = { moi: MAU_BO.xanh, hoc: MAU_BO.vang, quen: MAU_BO.hong, thuoc: MAU_BO.la };
const NAY = "ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none";
const LUOI = "m-0 grid list-none grid-cols-2 gap-x-5 gap-y-5 p-0 max-sm:gap-x-3 max-sm:gap-y-3 lg:grid-cols-3 xl:grid-cols-4";
const KHUNG = "rounded-[1.75rem] border border-solid border-line bg-surface p-5 shadow-sm max-sm:p-4";
const NUT_CHINH = "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-primary/40 disabled:opacity-60 motion-reduce:transition-none";
const NUT_PHU = "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-solid border-line bg-surface px-4 py-2.5 font-sans text-sm font-bold text-ink outline-none transition-colors hover:bg-surface2 focus-visible:ring-4 focus-visible:ring-primary/40";
const ngayNgan = (d) => String(d).split("-").reverse().slice(0, 2).join("/");

const doc = (chu) => {
  try {
    const s = window.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new window.SpeechSynthesisUtterance(chu); u.lang = "fr-FR"; u.rate = 0.9;
    s.speak(u);
  } catch { /* máy không có giọng đọc thì thôi */ }
};
const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* bỏ qua */ } return null; };

const O_CHON = "min-w-0 max-w-[13rem] cursor-pointer truncate rounded-2xl border border-solid border-line bg-surface px-3 py-2.5 font-sans text-sm font-bold text-ink outline-none focus:border-primary max-sm:order-1 max-sm:max-w-none max-sm:flex-1 max-sm:basis-[45%]";
const O_NHAP = "min-w-0 rounded-xl border-2 border-solid border-line bg-surface2 px-3 py-2.5 font-sans text-[15px] text-ink outline-none transition-colors placeholder:text-soft focus:border-primary";

/* Một mặt thẻ để viết: cả tấm là nhãn của ô, bấm đâu cũng vào ô. */
const O_THE = "w-full min-w-0 border-0 bg-transparent p-0 text-center font-sans text-xl font-extrabold tracking-tight text-current outline-none placeholder:font-bold placeholder:text-current placeholder:opacity-60 max-sm:text-lg";
const MatViet = ({ mat, nhan, children }) => (
  <label className="flex h-28 cursor-text flex-col rounded-3xl px-4 pb-6 pt-3 shadow-[0_6px_14px_rgba(27,32,51,0.12)] transition-shadow focus-within:ring-4 focus-within:ring-primary/50 max-sm:h-24 max-sm:pb-4" style={{ background: mat, color: MUC_BO }}>
    <span className="text-[13px] font-bold opacity-80">{nhan}</span>
    <span className="my-auto block">{children}</span>
  </label>
);

/* Thêm thẻ ngay trên trang. Lưu xong xoá ô, con trỏ về ô đầu: thêm mười từ không rời bàn phím. */
function ThemNhanh({ onThem, nhom }) {
  const [tu, setTu] = useState(""); const [nghia, setNghia] = useState(""); const [viDu, setViDu] = useState("");
  const [nh, setNh] = useState(() => nho("mcf-fc-nhom") || "");
  const [mo, setMo] = useState(false);
  const [tt, setTT] = useState(null);      // null | "dang" | { ok } | { loi }
  const oDau = useRef(null);
  const luu = async (e) => {
    e.preventDefault();
    if (!tu.trim() || !nghia.trim()) { setTT({ loi: tr("Cần cả từ tiếng Pháp và nghĩa.", "Il faut le mot et son sens.", "Both the French word and its meaning are needed.") }); return; }
    setTT("dang");
    const ok = await onThem({ tu, nghia, viDu, nhom: nh });
    if (!ok) { setTT({ loi: tr("Chưa lưu được, thử lại nhé.", "Échec, réessayez.", "Couldn't save, try again.") }); return; }
    phat("dung"); nho("mcf-fc-nhom", nh.trim());
    setTT({ ok: tu.trim() }); setTu(""); setNghia(""); setViDu("");
    oDau.current?.focus();
  };
  return (
    <form onSubmit={luu} className={KHUNG}>
      <h2 className="m-0 mb-3 text-xl font-extrabold tracking-tight text-ink">{tr("Thêm thẻ mới", "Nouvelle carte", "New card")}</h2>
      {/* Hai mặt của một tấm thẻ trống: viết thẳng lên thẻ. */}
      <div className="grid gap-3 sm:grid-cols-2">
        <MatViet mat={MAU_BO.xanh.nen} nhan={tr("Mặt trước: tiếng Pháp", "Recto : français", "Front: French")}>
          <input ref={oDau} lang="fr" maxLength={120} value={tu} onChange={(e) => { setTu(e.target.value); setTT(null); }} className={O_THE}
            placeholder={tr("Từ hoặc câu", "Mot ou phrase", "Word or phrase")} />
        </MatViet>
        <MatViet mat={`color-mix(in srgb, ${MAU_BO.xanh.nen} 28%, #FFFFFF)`} nhan={tr("Mặt sau: nghĩa", "Verso : sens", "Back: meaning")}>
          <input maxLength={300} value={nghia} onChange={(e) => { setNghia(e.target.value); setTT(null); }} className={O_THE}
            placeholder={tr("Nghĩa", "Sens", "Meaning")} />
        </MatViet>
      </div>
      {mo && (
        <div className="mcf-cau-vao mt-3 grid gap-3 sm:grid-cols-2">
          <input lang="fr" maxLength={300} value={viDu} onChange={(e) => setViDu(e.target.value)} className={`${O_NHAP} text-sm`}
            placeholder={tr("Câu ví dụ (không bắt buộc)", "Exemple (facultatif)", "Example (optional)")} aria-label={tr("Câu ví dụ", "Exemple", "Example")} />
          <input list="mcf-fc-ds-nhom" maxLength={60} value={nh} onChange={(e) => setNh(e.target.value)} className={`${O_NHAP} text-sm`}
            placeholder={tr("Nhóm, ví dụ: Du lịch, Đề B1…", "Groupe, ex. : Voyage, Sujet B1…", "Group, e.g. Travel, B1 paper…")} aria-label={tr("Nhóm của thẻ", "Groupe de la carte", "Card group")} />
          <datalist id="mcf-fc-ds-nhom">{nhom.map((n) => <option key={n} value={n} />)}</datalist>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={() => setMo((v) => !v)} aria-expanded={mo}
          className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-sans text-sm font-bold text-soft hover:text-primary">
          <ChevronDown size={14} className={`transition-transform duration-200 ${mo ? "rotate-180" : ""}`} /> {tr("Thêm ví dụ, xếp vào nhóm", "Exemple et groupe", "Example and group")}
        </button>
        {tt?.loi && <span className="mcf-rung text-xs font-bold text-danger">{tt.loi}</span>}
        {tt?.ok && <span className="text-xs font-bold text-ok">{tr(`Đã thêm « ${tt.ok} ». Gõ tiếp thẻ sau nhé.`, `« ${tt.ok} » ajoutée. Continuez.`, `Added « ${tt.ok} ». Keep going.`)}</span>}
        {!tt && <span className="text-xs text-soft">{tr("Nhấn Enter để lưu.", "Entrée pour enregistrer.", "Press Enter to save.")}</span>}
        <button type="submit" disabled={tt === "dang"} className={`${NUT_CHINH} ml-auto max-sm:w-full`}>
          {tt === "dang" ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} strokeWidth={3} />} {tr("Thêm thẻ", "Ajouter", "Add card")}
        </button>
      </div>
    </form>
  );
}

/* Một thẻ: xem, nghe, che/hiện nghĩa, sửa tại chỗ, xoá. */
function MotThe({ x, i, che, nhom, onSua, onXoa }) {
  const [sua, setSua] = useState(null);     // null | { tu, nghia, viDu, nhom, dang, loi }
  const [hien, setHien] = useState(false);
  useEffect(() => { setHien(false); }, [che]);
  const ds = TT();
  const tt = trangThaiThe(x);
  const denHan = String(x.due_at) <= homNay();
  const luu = async (e) => {
    e.preventDefault();
    if (!sua.tu.trim() || !sua.nghia.trim()) { setSua({ ...sua, loi: true }); return; }
    setSua({ ...sua, dang: true, loi: false });
    const ok = await onSua(x, { tu: sua.tu, nghia: sua.nghia, viDu: sua.viDu, nhom: sua.nhom });
    if (ok) { phat("dung"); setSua(null); } else setSua((s) => ({ ...s, dang: false, loi: true }));
  };
  if (sua) return (
    <li className="mb-2 mt-9 rounded-3xl border-2 border-solid border-primary/50 bg-surface p-3 shadow-md max-sm:col-span-2">
      <form onSubmit={luu} className="grid gap-2">
        <input lang="fr" autoFocus maxLength={120} value={sua.tu} onChange={(e) => setSua({ ...sua, tu: e.target.value })} className={`${O_NHAP} py-2 font-semibold`} aria-label={tr("Tiếng Pháp", "Français", "French")} />
        <input maxLength={300} value={sua.nghia} onChange={(e) => setSua({ ...sua, nghia: e.target.value })} className={`${O_NHAP} py-2`} aria-label={tr("Nghĩa", "Sens", "Meaning")} />
        <input lang="fr" maxLength={300} value={sua.viDu} onChange={(e) => setSua({ ...sua, viDu: e.target.value })} className={`${O_NHAP} py-2 text-sm`} placeholder={tr("Câu ví dụ", "Exemple", "Example")} aria-label={tr("Câu ví dụ", "Exemple", "Example")} />
        <input list="mcf-fc-ds-nhom" maxLength={60} value={sua.nhom} onChange={(e) => setSua({ ...sua, nhom: e.target.value })} className={`${O_NHAP} py-2 text-sm`} placeholder={tr("Nhóm", "Groupe", "Group")} aria-label={tr("Nhóm", "Groupe", "Group")} />
        {sua.loi && <p className="m-0 text-xs font-bold text-danger">{tr("Chưa lưu được. Cần cả từ và nghĩa; nếu đủ rồi thì thử lại.", "Non enregistré. Il faut le mot et le sens.", "Not saved. Both word and meaning are needed.")}</p>}
        <div className="flex gap-2">
          <button type="button" onClick={() => setSua(null)} className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm font-bold text-ink"><X size={15} /> {tr("Huỷ", "Annuler", "Cancel")}</button>
          <button type="submit" disabled={sua.dang} className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-0 bg-primary px-3 py-2 font-sans text-sm font-extrabold text-on-primary disabled:opacity-60">{sua.dang ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} strokeWidth={3} />} {tr("Lưu", "Enregistrer", "Save")}</button>
        </div>
      </form>
    </li>
  );
  const giau = che && !hien;
  const { nen, dam } = MAU_TT[tt];
  const chu = String(x.matTruoc ?? "");
  /* Cỡ chữ theo cả độ dài lẫn TỪ dài nhất: « correspondance » cỡ lớn bị bẻ giữa từ trên điện thoại. */
  const dai = Math.max(...chu.split(/\s+/).map((t) => t.length));
  const nutNho = "grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-white/60 text-current outline-none transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-current";
  return (
    <li className="mcf-cau-vao group relative flex flex-col pb-2 pt-9" style={{ animationDelay: `${Math.min(i, 12) * 35}ms`, color: MUC_BO }}>
      <span aria-hidden className="absolute inset-x-4 bottom-0 top-16 rounded-3xl" style={{ background: `color-mix(in srgb, ${nen} 72%, ${dam})` }} />
      <span title={x.nhom || undefined} className={"absolute inset-x-3 top-1 block h-24 -rotate-1 truncate rounded-3xl px-4 pt-2 text-center text-[13px] font-bold shadow-[0_4px_12px_rgba(27,32,51,0.14)] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-2 " + NAY} style={{ background: `color-mix(in srgb, ${nen} 7%, #FFFFFF)` }}>{x.nhom}</span>
      <div className="relative flex min-h-[11.5rem] flex-1 flex-col rounded-3xl p-4 text-center shadow-[0_10px_22px_rgba(27,32,51,0.16)] max-sm:min-h-[10.5rem] max-sm:p-3" style={{ background: nen }}>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full px-2.5 py-1 text-xs font-extrabold text-white" style={{ background: dam }}>{ds[tt]}</span>
          <button type="button" onClick={() => doc(x.matTruoc)} title={tr("Nghe", "Écouter", "Listen")} aria-label={tr("Nghe từ này", "Écouter ce mot", "Listen to this word")} className={nutNho}><Volume2 size={16} /></button>
        </div>
        <div className="my-auto py-3">
          <p lang="fr" className={`m-0 break-words font-extrabold leading-tight tracking-tight [hyphens:auto] [text-wrap:balance] ${chu.length > 40 || dai > 18 ? "text-base max-sm:text-sm" : chu.length > 18 || dai > 11 ? "text-lg max-sm:text-[15px]" : "text-xl max-sm:text-lg"}`}>{x.matTruoc}</p>
          {giau ? (
            <button type="button" onClick={() => { phat("lat"); setHien(true); }}
              className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white/60 px-3 py-1.5 font-sans text-xs font-bold text-current outline-none transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-current">
              <Eye size={14} /> {tr("Xem nghĩa", "Voir le sens", "Show meaning")}
            </button>
          ) : <p className={`m-0 mt-1.5 break-words text-sm font-semibold leading-snug ${che ? "mcf-cau-vao" : ""}`}>{x.matSau}</p>}
          {x.ghiChu && !giau && <p lang="fr" className="m-0 mt-1.5 line-clamp-2 break-words text-[13px] italic leading-snug opacity-80" title={x.ghiChu}>{x.ghiChu}</p>}
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`mr-auto text-left text-xs leading-tight ${denHan ? "font-extrabold" : "font-semibold opacity-80"}`}>
            {denHan ? tr("Cần ôn hôm nay", "À réviser aujourd'hui", "Due today") : tr(`Ôn lại ${ngayNgan(x.due_at)}`, `Révision le ${ngayNgan(x.due_at)}`, `Next ${ngayNgan(x.due_at)}`)}
          </span>
          <button type="button" onClick={() => setSua({ tu: x.matTruoc, nghia: x.nghia ?? "", viDu: x.ghiChu ?? "", nhom: x.nhom ?? "" })} title={tr("Sửa thẻ", "Modifier", "Edit")} aria-label={tr("Sửa thẻ", "Modifier la carte", "Edit card")} className={nutNho}><Pencil size={14} /></button>
          <button type="button" onClick={() => onXoa(x)} title={tr("Xoá thẻ", "Supprimer", "Delete")} aria-label={tr("Xoá thẻ", "Supprimer la carte", "Delete card")} className={nutNho}><Trash2 size={14} /></button>
        </div>
      </div>
    </li>
  );
}

/* Tối đa ba thẻ THẬT của học sinh xoè như bài cầm tay, chỉ tấm trên cùng ghi từ (tấm dưới bị che, đọc ra chữ cụt);
   chưa có thẻ nào thì là ba tấm trống. */
function QuatThe({ ds }) {
  const la = ds.length ? ds.slice(0, 3).reverse().map((x) => [x.matTruoc, MAU_TT[trangThaiThe(x)].nen]) : ["cam", "la", "tim"].map((m) => ["", MAU_BO[m].nen]);
  return (
    <div aria-hidden className="relative h-28 w-40 shrink-0 max-sm:hidden">
      {la.map(([chu, nen], i) => {
        const o = i - (la.length - 1) / 2;
        return (
          <motion.span key={i} initial={{ x: 0, rotate: 0, opacity: 0 }} animate={{ x: o * 42, rotate: o * 13, y: Math.abs(o) * 7, opacity: 1 }} transition={{ ...LO_XO, delay: i * 0.06 }}
            className="absolute left-10 top-2 grid h-[5.75rem] w-20 place-items-center overflow-hidden rounded-xl p-1.5 text-center text-xs font-extrabold leading-tight shadow-md" style={{ background: nen, color: MUC_BO }}>
            <span lang="fr" className="line-clamp-4 max-w-full break-words">{i === la.length - 1 ? chu : ""}</span>
          </motion.span>
        );
      })}
    </div>
  );
}

export default function TheCuaToi({ soTu, ten, onOn, onOnLoc, onThem, onSua, onXoa }) {
  const [tim, setTim] = useState("");
  const [loc, setLoc] = useState("tat");                 // tat | han | moi | hoc | quen | thuoc
  const [nhomChon, setNhomChon] = useState("");
  const [sap, setSap] = useState(() => nho("mcf-fc-sap") || "moi");   // moi | han | az
  const [che, setChe] = useState(() => nho("mcf-fc-che") === "1");
  const nay = homNay();
  const ds = Array.isArray(soTu) ? soTu : [];
  const nhom = useMemo(() => [...new Set(ds.map((x) => x.nhom).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi")), [ds]);
  const hien = useMemo(() => {
    const k = boDau(tim.trim());
    const r = ds.filter((x) => (loc === "tat" || (loc === "han" ? String(x.due_at) <= nay : trangThaiThe(x) === loc))
      && (!nhomChon || x.nhom === nhomChon)
      && (!k || boDau(x.matTruoc).includes(k) || boDau(x.matSau).includes(k)));
    if (sap === "az") r.sort((a, b) => a.matTruoc.localeCompare(b.matTruoc, "fr"));
    else if (sap === "han") r.sort((a, b) => String(a.due_at).localeCompare(String(b.due_at)));
    else r.sort((a, b) => String(b.taoLuc ?? "").localeCompare(String(a.taoLuc ?? "")));
    return r;
  }, [ds, tim, loc, nhomChon, sap, nay]);

  if (soTu === undefined) return <div role="status" aria-label={tr("Đang tải thẻ của bạn…", "Chargement de vos cartes…", "Loading your cards…")} className={LUOI}>{[0, 1, 2, 3].map((i) => <span key={i} className="mt-9 block h-44 animate-pulse rounded-3xl bg-surface2 motion-reduce:animate-none" />)}</div>;
  if (soTu === null) return <p className="m-0 rounded-2xl bg-danger-soft p-5 text-center text-sm font-semibold text-danger">{tr("Không đọc được thẻ của bạn. Tải lại trang thử nhé.", "Chargement impossible.", "Couldn't load your cards.")}</p>;

  const denHan = ds.filter((x) => String(x.due_at) <= nay).length;
  const quen = ds.some((x) => trangThaiThe(x) === "quen");
  const TTs = TT();
  const tiLe = ["moi", "hoc", "quen", "thuoc"].map((k) => [k, ds.filter((x) => trangThaiThe(x) === k).length]).filter((p) => p[1]);
  const goi = ten ? String(ten).trim().split(/\s+/)[0] : "";
  const dangLoc = loc !== "tat" || !!nhomChon || !!tim.trim();
  const LOC = [["tat", tr("Tất cả", "Toutes", "All")], ["han", tr("Cần ôn hôm nay", "À réviser", "Due today")], ...Object.entries(TTs)];

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-4">
        <div className="grid items-stretch gap-4 lg:grid-cols-[5fr_6fr]">
        {/* Việc của hôm nay, nói với đúng người đang học. */}
        <section className={`${KHUNG} flex flex-col gap-4 ${ds.length ? "justify-between" : "justify-center"}`}>
          <div className="flex items-center gap-5">
          <QuatThe ds={denHan ? ds.filter((x) => String(x.due_at) <= nay) : ds} />
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-xl font-extrabold leading-snug tracking-tight text-ink">
              {!ds.length ? tr(`${goi ? goi + " ơi, " : ""}tạo thẻ đầu tiên của bạn nhé`, `${goi ? goi + ", " : ""}créez votre première carte`, `${goi ? goi + ", " : ""}make your first card`)
                : denHan ? tr(`${goi ? goi + " ơi, " : ""}hôm nay có ${denHan} thẻ đến lúc ôn`, `${goi ? goi + ", " : ""}${denHan} carte(s) à réviser aujourd'hui`, `${goi ? goi + ", " : ""}${denHan} card(s) to review today`)
                  : tr(`${goi ? goi + " ơi, " : ""}hôm nay bạn đã ôn đủ rồi`, `${goi ? goi + ", " : ""}rien à réviser aujourd'hui`, `${goi ? goi + ", " : ""}nothing left to review today`)}
            </h2>
            <p className="m-0 mt-1 text-sm text-soft">
              {!ds.length ? tr("Viết một từ vào ô « Thêm thẻ mới », hoặc bôi đen một từ khi làm bài rồi chọn « Ghi vào sổ từ ».", "Écrivez un mot dans « Nouvelle carte », ou sélectionnez un mot pendant un exercice.", "Write a word under “New card”, or select a word while doing an exercise.")
                : denHan ? tr("Ôn đúng lúc sắp quên thì nhớ lâu nhất. Mất vài phút thôi.", "Réviser juste avant d'oublier, c'est ce qui fixe le mieux.", "Reviewing just before you forget is what sticks best.")
                  : quen ? tr("Còn vài thẻ bạn hay quên: luyện thêm riêng các thẻ đó cho chắc.", "Quelques cartes vous échappent encore : travaillez-les à part.", "A few cards keep slipping: practise just those.")
                    : tr("Thêm từ mới gặp hôm nay, hoặc luyện thêm cho chắc.", "Ajoutez les mots du jour, ou entraînez-vous encore.", "Add today's new words, or practise some more.")}
            </p>
          </div>
          </div>
            {tiLe.length > 0 && (
              <div>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-surface2" role="img" aria-label={tr("Tỉ lệ thẻ theo mức nhớ", "Répartition des cartes par niveau de mémoire", "Cards by memory level")}>
                  {tiLe.map(([k, n], j) => <motion.span key={k} initial={{ flexGrow: 0 }} animate={{ flexGrow: n }} transition={{ ...LO_XO, delay: 0.15 + j * 0.08 }} className="h-full" style={{ flexBasis: 0, background: MAU_TT[k].nen }} />)}
                </div>
                <p className="m-0 mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold text-soft">
                  {tiLe.map(([k]) => <span key={k} className="inline-flex items-center gap-1"><span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: MAU_TT[k].nen }} />{TTs[k]}</span>)}
                </p>
              </div>
            )}
          {ds.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={onOn} className={`${denHan ? NUT_CHINH : NUT_PHU} flex-1`}>
                {denHan ? <Play size={14} fill="currentColor" /> : <Layers size={16} />} {denHan ? tr("Ôn ngay", "Réviser", "Review now") : tr("Luyện thêm", "S'entraîner", "Practise")}
              </button>
              {quen && (
                <button type="button" onClick={() => onOnLoc(ds.filter((x) => trangThaiThe(x) === "quen").map((x) => x.id), TTs.quen)} className={`${NUT_PHU} flex-1`}>
                  <Sparkles size={16} /> {tr("Luyện thẻ hay quên", "Cartes difficiles", "Tricky cards")}
                </button>
              )}
            </div>
          )}
        </section>

        <ThemNhanh onThem={onThem} nhom={nhom} />
        </div>

        {ds.length > 0 && (
          <section className="mt-2 grid gap-3">
            <div role="tablist" aria-label={tr("Lọc theo mức nhớ", "Filtrer par mémoire", "Filter by memory")} className="no-scrollbar flex max-w-full gap-1 overflow-x-auto">
              {LOC.map(([k, nhan]) => {
                const chon = loc === k;
                return (
                  <button key={k} type="button" role="tab" aria-selected={chon} onClick={() => { if (!chon) phat("bam"); setLoc(k); }}
                    className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-4 py-2 font-sans text-sm font-bold transition-colors ${chon ? "text-on-primary" : "text-soft hover:text-ink"}`}>
                    {chon && <motion.span layoutId="fc-loc" aria-hidden transition={LO_XO} className="absolute inset-0 rounded-full bg-primary" />}
                    {MAU_TT[k] && <span aria-hidden className="relative h-2.5 w-2.5 rounded-full" style={{ background: MAU_TT[k].nen }} />}
                    <span className="relative">{nhan}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex min-w-[9rem] flex-1 items-center gap-2 rounded-2xl border border-solid border-line bg-surface px-3.5 py-2.5 transition-colors focus-within:border-primary">
                <Search size={15} className="shrink-0 text-soft" />
                <input type="search" value={tim} onChange={(e) => setTim(e.target.value)} placeholder={tr("Tìm trong thẻ của bạn", "Chercher dans vos cartes", "Search your cards")}
                  aria-label={tr("Tìm trong thẻ của bạn", "Chercher dans vos cartes", "Search your cards")} className="min-w-0 flex-1 border-0 bg-transparent font-sans text-sm text-ink outline-none placeholder:text-soft" />
              </label>
              <select value={sap} onChange={(e) => { setSap(e.target.value); nho("mcf-fc-sap", e.target.value); }} aria-label={tr("Sắp xếp", "Trier", "Sort")}
                className={O_CHON}>
                <option value="moi">{tr("Mới thêm trước", "Les plus récentes", "Newest first")}</option>
                <option value="han">{tr("Sắp đến hạn ôn trước", "À réviser d'abord", "Due soonest first")}</option>
                <option value="az">{tr("Theo chữ cái", "Ordre alphabétique", "Alphabetical")}</option>
              </select>
              {nhom.length > 0 && (
                <select value={nhomChon} onChange={(e) => { phat("bam"); setNhomChon(e.target.value); }} aria-label={tr("Nhóm của bạn", "Vos groupes", "Your groups")} className={O_CHON}>
                  <option value="">{tr("Mọi nhóm", "Tous les groupes", "All groups")}</option>
                  {nhom.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              )}
              <button type="button" onClick={() => { const v = !che; setChe(v); nho("mcf-fc-che", v ? "1" : "0"); phat("bam"); }} aria-pressed={che}
                title={tr("Che nghĩa để tự kiểm tra", "Masquer le sens pour se tester", "Hide meanings to test yourself")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-solid px-3.5 py-2.5 font-sans text-sm font-bold transition-colors ${che ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink hover:border-primary"}`}>
                {che ? <EyeOff size={15} /> : <Eye size={15} />} {tr("Che nghĩa", "Masquer le sens", "Hide meanings")}
              </button>
            </div>
            {!hien.length ? (
              <div className="flex items-center gap-3 rounded-2xl border border-solid border-line bg-surface p-4">
                <Leon cam="hum" size={56} className="shrink-0" />
                <p className="m-0 text-sm text-soft">{tr("Không có thẻ nào khớp bộ lọc này. Đổi bộ lọc hoặc xoá chữ đang tìm.", "Aucune carte ne correspond. Changez de filtre.", "No card matches. Change the filter.")}</p>
              </div>
            ) : (
              <>
                {dangLoc && (
                  <button type="button" onClick={() => onOnLoc(hien.map((x) => x.id), nhomChon || LOC.find((l) => l[0] === loc)?.[1] || "")}
                    className={`${NUT_PHU} w-fit`}>
                    <Layers size={15} /> {tr("Luyện riêng các thẻ đang lọc", "S'entraîner sur ces cartes", "Practise just these cards")}
                  </button>
                )}
                <ul key={`${loc}|${nhomChon}|${sap}`} className={LUOI}>
                  {hien.map((x, i) => <MotThe key={x.id} x={x} i={i} che={che} nhom={nhom} onSua={onSua} onXoa={onXoa} />)}
                </ul>
              </>
            )}
          </section>
        )}
      </div>
    </MotionConfig>
  );
}

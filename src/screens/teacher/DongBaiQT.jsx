import React, { useRef, useState } from "react";
import { BookOpen, ChevronDown, FileCheck, Folder, Image as ImageIcon, Lightbulb, List, Pencil, Play } from "lucide-react";
import { FloatingLayer, KebabMenu } from "../../shared/ui.jsx";
import { OCapGon } from "../../shared/TheQuanTri.jsx";
import { giaXp, isPremium } from "../../shared/premium.js";
import { nhanBaiGT } from "../../content/giaoTrinh/mucLucGT.js";
import { tr } from "../../shared/i18n.jsx";

/* Một bài trong thư viện, dạng DÒNG GỌN: CHỈ khu quản trị (28/12, chủ dự án). Học sinh và khách luôn thấy ExerciseCard.
   Cách xem nhớ theo máy; chưa chọn bao giờ thì là danh sách gọn. */
const KHOA = "mcf-qt-dang-xem";
export const docDangXem = () => { try { return localStorage.getItem(KHOA) === "the" ? "the" : "gon"; } catch { return "gon"; } };
export const luuDangXem = (v) => { try { localStorage.setItem(KHOA, v); } catch { /* máy chặn lưu: chỉ giữ trong phiên */ } };

export function NutDangXem({ dang, onDoi }) {
  return (
    <div role="group" aria-label={tr("Cách xem danh sách", "Mode d'affichage", "View mode")} className="inline-flex shrink-0 gap-1 rounded-full bg-surface2 p-1">
      {[["gon", List, tr("Danh sách gọn", "Liste compacte", "Compact list")], ["the", ImageIcon, tr("Thẻ ảnh", "Cartes", "Cards")]].map(([k, Icon, nhan]) => (
        <button key={k} type="button" aria-pressed={dang === k} onClick={() => onDoi(k)}
          className={`inline-flex h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 px-3 font-sans text-xs font-bold ${dang === k ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft hover:text-ink"}`}><Icon size={13} aria-hidden /> {nhan}</button>
      ))}
    </div>
  );
}

const TAI_LIEU = () => [
  ["vocab", BookOpen, tr("Từ vựng", "Vocabulaire", "Vocabulary")],
  ["expl", Lightbulb, tr("Giải thích", "Explications", "Explanations")],
  ["corrige", FileCheck, tr("Đề và đáp án", "Sujet et corrigé", "Task and answer key")],
];

function NutTaiLieu({ onPick }) {
  const ref = useRef(null);
  const [mo, setMo] = useState(false);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={mo} onClick={() => setMo((v) => !v)}
        className="inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-solid border-line bg-surface px-3 font-sans text-xs font-bold text-ink hover:border-primary">
        {tr("Tài liệu", "Ressources", "Resources")} <ChevronDown size={13} aria-hidden />
      </button>
      <FloatingLayer anchorRef={ref} open={mo} onClose={() => setMo(false)} width={200} radius={18} padding={6}>
        {TAI_LIEU().map(([k, Icon, nhan]) => (
          <button key={k} type="button" role="menuitem" onClick={() => { setMo(false); onPick(k); }}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-3 py-2 text-left font-sans text-sm font-semibold text-ink hover:bg-bg"><Icon size={15} aria-hidden /> {nhan}</button>
        ))}
      </FloatingLayer>
    </div>
  );
}

const CHIP = "inline-flex max-w-full items-center gap-1 rounded-full bg-surface2 px-2 py-0.5 text-[11px] font-bold text-soft";

export default function DongBaiQT({ ex, typesLabel = "", folderLabel = null, onStart, onPickMaterial, onSua, teacherActions = [] }) {
  const [anhHong, setAnhHong] = useState(false);
  const gt = ex.giaoTrinh ? nhanBaiGT(ex.giaoTrinh, tr) : "";
  return (
    <article className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-solid border-line bg-surface px-3.5 py-2.5 transition-colors hover:border-primary/40">
      <OCapGon cap={ex.level} />
      {ex.imageUrl && !anhHong && <img src={ex.imageUrl} alt="" loading="lazy" onError={() => setAnhHong(true)} className="h-9 w-14 shrink-0 rounded-lg border-0 object-cover" />}
      <div className="min-w-[200px] flex-1">
        <strong title={ex.title} className="block truncate text-sm font-extrabold text-ink">{ex.title}</strong>
        <div className="mt-1 flex flex-wrap items-center gap-1">
          <span className={`${CHIP} tabular-nums`}>{ex.questions?.length ?? 0} {tr("câu", "questions", "questions")}</span>
          {typesLabel && <span className={CHIP}><span className="truncate">{typesLabel}</span></span>}
          {folderLabel && <span className={CHIP}><Folder size={11} aria-hidden className="shrink-0" /> <span className="truncate">{folderLabel}</span></span>}
          {gt && <span title={gt} className={`${CHIP} !bg-primary-soft !text-primary`}><span className="truncate">{gt}</span></span>}
          {/* Bài trả phí chỉ mở bằng XP, vé hoặc VIP: in giá XP thật, không in `price` cũ còn sót trong meta. */}
          {isPremium(ex) && <span className={`${CHIP} !bg-warn-soft !text-warn`}>{tr("Trả phí", "Payant", "Paid")} · {giaXp(ex)} XP</span>}
          {ex.audioUrl && <span role="img" aria-label={tr("Có âm thanh", "Avec audio", "Has audio")} className="text-xs">🎧</span>}
          {ex.readingText && <span role="img" aria-label={tr("Có bài đọc", "Avec texte", "Has a text")} className="text-xs">📖</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={onStart} className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-primary px-3 font-sans text-xs font-bold text-on-primary hover:opacity-90"><Play size={11} fill="currentColor" aria-hidden /> {tr("Xem bài", "Ouvrir", "Open")}</button>
        <NutTaiLieu onPick={onPickMaterial} />
        <button type="button" onClick={onSua} className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-surface2 px-3 font-sans text-xs font-bold text-ink hover:text-primary"><Pencil size={12} aria-hidden /> {tr("Sửa", "Modifier", "Edit")}</button>
        <KebabMenu nho items={teacherActions} />
      </div>
    </article>
  );
}

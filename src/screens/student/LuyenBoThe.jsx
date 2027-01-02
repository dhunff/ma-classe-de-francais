import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useIsPresent, usePresenceData, useReducedMotion } from "framer-motion";
import {
  ArrowLeft, ChevronLeft, ChevronRight, AlertTriangle, RotateCcw, Frown, ThumbsUp, Zap, Repeat, Layers, CalendarClock, Loader2,
  PartyPopper, SlidersHorizontal, BarChart3, StickyNote, X, Volume2, Shuffle, Palette, Maximize2, Languages, Quote, AudioLines,
  ListChecks, Headphones, TextCursorInput, PenLine, CloudRain, Keyboard, Sparkles, Check,
} from "lucide-react";
import NutTieng from "../../shared/NutTieng.jsx";
import { hocBo } from "../../shared/boThe.js";
import { chamThe } from "../../shared/theGhiNho.js";
import { themTu, suaTu } from "../../shared/soTu.js";
import { MUC, xepLichOn, ngayCong, onLai } from "../../shared/sm2.js";
import { docGiong, dungDoc, coGiong } from "../../shared/docCau.jsx";
import { MAU_BO, TEN_MAU, MUC_BO, tenNgan, hinhBo } from "../../shared/mauBo.js";
import { hopCheDo, TOI_THIEU, CO_LUOT, trangThaiThe, demTrangThai, tron } from "../../shared/hocThe.js";
import { KY_NANG } from "../../shared/kyNang.js";
import TheLat3D from "./TheLat3D.jsx";
import { LuotHoc, ChuRoi, DatCau, To } from "./CheDoHoc.jsx";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Leon } from "../../shared/leon.jsx";

/* Màn học một bộ Flashcard. Làm lại lần hai 23/12 (chủ dự án: « tự nhận xét và làm lại animation, bố cục, thiết kế »):
 * thanh tám chế độ trên cùng, sân khấu nền dịu, tấm thẻ mang màu ở giữa, bốn nút chấm ngay dưới thẻ; tuỳ chỉnh gom
 * vào một bảng bật ra. Cả màn học vừa một màn hình máy tính.
 *
 * CHUYỂN ĐỘNG nói đúng việc vừa xảy ra: « Quên » thì thẻ luồn xuống DƯỚI chồng (nó sẽ quay lại cuối buổi), ba mức
 * nhớ được thì thẻ rời chồng, nhớ càng chắc bay càng cao; mũi tên thì trượt ngang. Mức vừa chấm đóng dấu lên tấm
 * đang bay. Giảm chuyển động thì chỉ mờ dần.
 *
 * GIỮ NGUYÊN từ bản có lịch ôn (21/09, migration 089):
 * · mở bộ là thấy thẻ ĐẾN HẠN hôm nay theo SM-2, không phải cả bộ; hết thì nói ngày ôn tới;
 * · bốn mức chấm (q < 3 mới đặt lại quãng ôn), « Quên » đưa thẻ về cuối buổi;
 * · ghi hỏng thì DỪNG ở thẻ đó và báo đỏ, không lật sang thẻ sau;
 * · « luyện thêm » không ghi lịch.
 *
 * Từ 22/12: bốn nút chấm hiện sẵn, chấm được cả khi chưa lật (nhớ chắc thì khỏi lật). Trước đó nút chỉ hiện
 * sau khi lật để người học cố nhớ trước đã; lời dặn « đoán trước rồi hãy lật » giữ lại ý đó.
 *
 * Chỉ « Lật thẻ » ghi lịch ôn; các chế độ khác (CheDoHoc.jsx) là luyện tập. */

const THU_TU = ["lai", "kho", "tot", "de"];
const HANG_MUC = { lai: 0, kho: 1, tot: 2, de: 3 };
const TIENG_CHAM = { lai: "timMat", kho: "bam", tot: "dung", de: "combo" };
const NHAN_NUT = () => ({
  lai: tr("Quên", "Oublié", "Forgot"),
  kho: tr("Mơ hồ", "Vague", "Vague"),
  tot: tr("Nhớ", "Su", "Knew it"),
  de: tr("Nhớ chắc", "Très bien su", "Knew it well"),
});
const ICON_NUT = { lai: RotateCcw, kho: Frown, tot: ThumbsUp, de: Zap };
const KIEU_NUT = { lai: "bg-danger-soft text-danger", kho: "bg-warn-soft text-warn", tot: "bg-primary-soft text-primary", de: "bg-ok-soft text-ok" };
/* Cảm giác của từng mức: hiện thay ngày hẹn khi cả ba mức nhớ được ra CÙNG một ngày (hai lần ôn đầu của SM-2 là
   hằng số 1 và 6 ngày), nếu không ba nút trông giống hệt nhau. */
const CAM_GIAC = () => ({
  lai: tr("không nhớ ra", "aucun souvenir", "no idea"),
  kho: tr("nhớ lờ mờ", "souvenir flou", "a bit hazy"),
  tot: tr("nghĩ là ra", "après réflexion", "after a think"),
  de: tr("bật ra ngay", "immédiat", "instantly"),
});
const LOI_LEON = () => ({
  lai: tr("Không sao, lát gặp lại!", "Pas grave, on y revient !", "No worries, we'll see it again!"),
  kho: tr("Sắp nhớ rồi đấy!", "Presque !", "Almost there!"),
  tot: tr("Tốt lắm!", "Très bien !", "Nice one!"),
  de: tr("Đỉnh quá!", "Parfait !", "Nailed it!"),
});
const CAM_SAU = { lai: "buon", kho: "hum", tot: "duoc-do", de: "tuyet-voi" };

/* Lần ôn tới nếu bấm nút đó, tính bằng chính onLai của SM-2 trên lịch của thẻ này. */
const soNgayNeu = (the, k) => { try { return onLai(the, MUC[k].q)?.interval_days ?? 0; } catch { return 0; } };
const chuNgay = (n) => (n === 1 ? tr("ngày mai", "demain", "tomorrow") : tr(`sau ${n} ngày`, `dans ${n} jours`, `in ${n} days`));
/* "2026-09-24" → "24/09". Cắt chuỗi, KHÔNG qua `new Date()` (parse theo UTC, lệch ngày). */
const ngayNgan = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : "");
const maThe = (t) => t.card_id ?? t.id;

/* ── Tuỳ chỉnh, nhớ trên máy ── */
const KHOA = "mcf-hoc-the";
const MAC_DINH = { giong: "fr-FR", truoc: "fr", viDu: true, phienAm: true, tuDoc: false, tron: false, mau: null };
const docTuyChinh = () => { try { return { ...MAC_DINH, ...JSON.parse(localStorage.getItem(KHOA) || "{}") }; } catch { return { ...MAC_DINH }; } };

const TRANG_THAI = () => [
  ["thuoc", tr("Đã thuộc", "Acquises", "Mastered"), "bg-ok"],
  ["hoc", tr("Đang học", "En cours", "Learning"), "bg-primary"],
  ["quen", tr("Hay quên", "Souvent oubliées", "Often forgotten"), "bg-warn"],
  ["moi", tr("Chưa học", "Nouvelles", "New"), "bg-line-strong"],
];

const CHE_DO = () => [
  { ma: "lat", Icon: Layers, ten: tr("Lật thẻ", "Cartes", "Flip cards"), mo: tr("Nhìn, đoán, lật, tự chấm", "Devinez, retournez, notez", "Guess, flip, rate"),
    dan: tr("Đoán nghĩa trước, lật để kiểm tra, rồi tự chấm xem mình nhớ tới đâu.", "Devinez, retournez la carte, puis notez votre mémoire.", "Guess first, flip to check, then rate how well you knew it.") },
  { ma: "quiz", Icon: ListChecks, ten: tr("Trắc nghiệm", "Quiz", "Quiz"), mo: tr("4 phương án, phím 1 đến 4", "4 choix, touches 1 à 4", "4 choices, keys 1 to 4"),
    dan: tr("Chọn đáp án đúng trong bốn phương án.", "Choisissez la bonne réponse.", "Pick the right answer out of four.") },
  { ma: "nghe", Icon: Headphones, ten: tr("Nghe", "Écoute", "Listening"), mo: tr("Nghe rồi gõ lại", "Écoutez et écrivez", "Listen and type"),
    dan: tr("Nghe từ tiếng Pháp rồi gõ lại cho đúng, kể cả dấu.", "Écoutez puis écrivez le mot, accents compris.", "Listen, then type the word with its accents.") },
  { ma: "dien", Icon: TextCursorInput, ten: tr("Điền chỗ trống", "Texte à trou", "Fill the gap"), mo: tr("Chọn từ hợp với câu", "Complétez la phrase", "Complete the sentence"),
    dan: tr("Đọc câu ví dụ và chọn từ còn thiếu.", "Lisez l'exemple et choisissez le mot manquant.", "Read the example and pick the missing word.") },
  { ma: "cau", Icon: PenLine, ten: tr("Đặt câu", "Phrases", "Sentences"), mo: tr("Gõ hoặc nói, nhờ Léon chữa", "Écrivez ou dictez, Léon corrige", "Type or speak, Léon corrects"),
    dan: tr("Dùng từ trong câu của chính bạn thì nhớ lâu hơn.", "Un mot employé dans votre phrase se retient mieux.", "You remember a word better once you've used it.") },
  { ma: "roi", Icon: CloudRain, ten: tr("Chữ rơi", "Mots en chute", "Falling words"), mo: tr("Gõ nhanh trước khi chạm đáy", "Écrivez avant la chute", "Type before it lands"),
    dan: tr("Nghĩa tiếng Việt rơi xuống, gõ từ tiếng Pháp để bắn hạ.", "Écrivez le mot français avant que le sens touche le sol.", "Type the French word before its meaning lands.") },
  { ma: "go", Icon: Keyboard, ten: tr("Gõ từ", "Écriture", "Typing"), mo: tr("Đọc nghĩa, gõ tiếng Pháp", "Du sens au mot", "From meaning to word"),
    dan: tr("Đọc nghĩa rồi tự gõ từ tiếng Pháp, không có gợi ý sẵn.", "Lisez le sens et écrivez le mot français.", "Read the meaning and type the French word.") },
  { ma: "tong", Icon: Sparkles, ten: tr("Tổng hợp", "Mélange", "Mixed"), mo: tr("Mỗi thẻ một kiểu câu", "Un exercice différent à chaque fois", "A different exercise each time"),
    dan: tr("Trắc nghiệm, nghe, điền câu và gõ từ xen kẽ nhau.", "Quiz, écoute, texte à trou et écriture mélangés.", "Quiz, listening, gap-fill and typing mixed together.") },
];

function Gat({ bat, onDoi, nhan }) {
  return (
    <button type="button" role="switch" aria-checked={bat} aria-label={nhan} onClick={() => onDoi(!bat)}
      className={"relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-0 p-0 transition-colors " + (bat ? "bg-primary" : "bg-line-strong")}>
      <span className={"absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] " + (bat ? "left-[1.375rem]" : "left-0.5")} />
    </button>
  );
}
function HaiLua({ gt, ds, onDoi, nhan }) {
  return (
    <span role="group" aria-label={nhan} className="inline-flex shrink-0 rounded-xl bg-surface2 p-0.5">
      {ds.map(([ma, ten]) => (
        <button key={ma} type="button" aria-pressed={gt === ma} onClick={() => onDoi(ma)}
          className={"cursor-pointer rounded-[10px] border-0 px-2.5 py-1 font-sans text-xs font-extrabold " + (gt === ma ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft hover:text-ink")}>{ten}</button>
      ))}
    </span>
  );
}
const Dong = ({ Icon, ten, children }) => (
  <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1">
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-bold text-ink"><Icon size={16} className="text-soft" /> {ten}</span>
    {children}
  </div>
);

function BangTuyChinh({ tc, doi, coPhienAm, coViDu, coCA, mauBo }) {
  const mau = tc.mau ?? mauBo;
  return (
    <div className="grid gap-2">
      <p className="m-0 text-base font-extrabold text-ink">{tr("Tuỳ chỉnh", "Réglages", "Settings")}</p>
      {coCA && <Dong Icon={Volume2} ten={tr("Giọng đọc", "Voix", "Voice")}><HaiLua nhan={tr("Giọng đọc", "Voix", "Voice")} gt={tc.giong} onDoi={(v) => doi({ giong: v })} ds={[["fr-FR", "France"], ["fr-CA", "Québec"]]} /></Dong>}
      <Dong Icon={Languages} ten={tr("Mặt trước", "Recto", "Front")}><HaiLua nhan={tr("Mặt trước", "Recto", "Front")} gt={tc.truoc} onDoi={(v) => doi({ truoc: v })} ds={[["fr", tr("Pháp", "FR", "FR")], ["vi", tr("Việt", "VN", "VN")]]} /></Dong>
      {coPhienAm && <Dong Icon={AudioLines} ten={tr("Phiên âm", "Phonétique", "Phonetics")}><Gat nhan={tr("Phiên âm", "Phonétique", "Phonetics")} bat={tc.phienAm} onDoi={(v) => doi({ phienAm: v })} /></Dong>}
      {coViDu && <Dong Icon={Quote} ten={tr("Ví dụ", "Exemple", "Example")}><Gat nhan={tr("Ví dụ", "Exemple", "Example")} bat={tc.viDu} onDoi={(v) => doi({ viDu: v })} /></Dong>}
      <Dong Icon={Volume2} ten={tr("Tự đọc", "Lecture auto", "Auto-read")}><Gat nhan={tr("Tự đọc", "Lecture auto", "Auto-read")} bat={tc.tuDoc} onDoi={(v) => doi({ tuDoc: v })} /></Dong>
      <Dong Icon={Shuffle} ten={tr("Trộn thẻ", "Mélanger", "Shuffle")}><Gat nhan={tr("Trộn thẻ", "Mélanger", "Shuffle")} bat={tc.tron} onDoi={(v) => doi({ tron: v })} /></Dong>
      <div>
        <span className="inline-flex min-h-9 items-center gap-2 text-sm font-bold text-ink"><Palette size={16} className="text-soft" /> {tr("Màu nền", "Couleur", "Colour")}</span>
        <div className="flex flex-wrap gap-2">
          {TEN_MAU.map((m) => (
            <button key={m} type="button" aria-label={tr("Màu", "Couleur", "Colour") + " " + m} aria-pressed={mau === m} onClick={() => doi({ mau: m === mauBo ? null : m })}
              className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border-0 p-0 transition-transform hover:scale-110" style={{ background: MAU_BO[m].nen, color: MUC_BO }}>{mau === m && <Check size={14} strokeWidth={3.5} />}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Thống kê của chính người học trong bộ này, đọc từ lịch ôn. */
function ThongKe({ ds, onDong, onLuyen }) {
  const dem = demTrangThai(ds);
  const kho = [...ds].filter((t) => (t.lapses ?? 0) > 0).sort((a, b) => b.lapses - a.lapses).slice(0, 5);
  const nay = ngayCong(0);
  const ngay = Array.from({ length: 7 }, (_, i) => {
    const d = ngayCong(i);
    return { d, so: ds.filter((t) => (t.reps || t.lapses) && t.due_at && (i === 0 ? String(t.due_at) <= d : String(t.due_at) === d)).length };
  });
  const cao = Math.max(1, ...ngay.map((x) => x.so));
  return (
    <To className="!justify-start overflow-y-auto">
      <div className="flex items-center justify-between">
        <h2 className="m-0 text-xl font-extrabold text-ink">{tr("Thống kê của bạn", "Vos statistiques", "Your stats")}</h2>
        <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink"><X size={17} /></button>
      </div>
      <div>
        <div className="flex h-3 overflow-hidden rounded-full bg-surface2">{TRANG_THAI().map(([k, , m]) => <span key={k} className={m} style={{ width: `${(dem[k] / Math.max(1, ds.length)) * 100}%` }} />)}</div>
        <div className="mt-3 flex flex-wrap gap-2">{TRANG_THAI().map(([k, ten, m]) => <button key={k} type="button" disabled={!dem[k]} onClick={() => onLuyen(ds.filter((t) => trangThaiThe(t) === k))} title={tr("Luyện riêng nhóm này", "S'entraîner sur ce groupe", "Practise this group")}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface2 px-3 py-1.5 font-sans text-sm font-semibold text-ink hover:border-primary disabled:cursor-default disabled:opacity-60 disabled:hover:border-line"><span className={"h-2.5 w-2.5 rounded-full " + m} />{ten} {dem[k]}</button>)}</div>
        <p className="m-0 mt-2 text-sm text-soft">{tr("Bấm một nhóm để luyện riêng nhóm đó.", "Touchez un groupe pour vous entraîner dessus.", "Tap a group to practise just those cards.")}</p>
      </div>
      <div>
        <p className="m-0 text-sm font-extrabold text-ink">{tr("Thẻ cần ôn trong 7 ngày tới", "Révisions des 7 prochains jours", "Reviews in the next 7 days")}</p>
        {ngay.every((x) => !x.so) ? <p className="m-0 mt-1 text-sm text-soft">{tr("Chưa có lịch: tự chấm vài thẻ là lịch ôn hiện ở đây.", "Rien de prévu : notez quelques cartes d'abord.", "Nothing yet: rate a few cards first.")}</p> : (
          <div className="mt-2 flex h-28 items-end gap-2">
            {ngay.map((x) => (
              <span key={x.d} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-[11px] font-bold text-soft">
                <span className="text-ink">{x.so || ""}</span>
                <span className="w-full rounded-t-lg bg-primary" style={{ height: `${(x.so / cao) * 60}%`, minHeight: x.so ? 4 : 0 }} />
                <span>{x.d === nay ? tr("nay", "auj.", "today") : ngayNgan(x.d)}</span>
              </span>
            ))}
          </div>
        )}
      </div>
      <div>
        <p className="m-0 text-sm font-extrabold text-ink">{tr("Từ hay quên nhất", "Mots les plus oubliés", "Most forgotten")}</p>
        {!kho.length ? <p className="m-0 mt-1 text-sm text-soft">{tr("Chưa có từ nào bị quên.", "Aucun mot oublié pour l'instant.", "Nothing forgotten yet.")}</p>
          : <ul className="m-0 mt-2 grid list-none gap-1.5 p-0">{kho.map((t) => <li key={maThe(t)} className="flex justify-between gap-3 text-sm text-ink"><b lang="fr">{t.matTruoc}</b><span className="text-right text-soft">{t.matSau}</span></li>)}</ul>}
      </div>
    </To>
  );
}

/* Ghi chú: thẻ của bộ thì lưu một bản vào « Flashcard của tôi », thẻ của mình thì sửa ghi chú tại chỗ. */
function OGhiChu({ the, rieng, onLuu, onDong }) {
  const [chu, setChu] = useState(rieng ? the.ghiChu ?? "" : "");
  const [tt, setTt] = useState(null);
  const luu = async (e) => { e.preventDefault(); setTt("dang"); setTt((await onLuu(the, chu)) ? "ok" : "loi"); };
  return (
    <form onSubmit={luu} className="mcf-cau-vao mt-3 grid gap-2 rounded-2xl bg-surface p-4">
      <label className="text-sm font-bold text-ink" htmlFor="ghi-chu-the">{rieng ? tr("Ghi chú của thẻ", "Note de la carte", "Card note") : tr("Lưu vào thẻ của bạn, kèm ghi chú", "Ajouter à vos cartes avec une note", "Save to your cards with a note")}</label>
      <textarea id="ghi-chu-the" autoFocus rows={2} maxLength={300} value={chu} onChange={(e) => { setChu(e.target.value); setTt(null); }}
        placeholder={tr("Mẹo nhớ, câu ví dụ của bạn…", "Astuce, exemple…", "Memory tip, example…")}
        className="resize-none rounded-xl border-2 border-solid border-line bg-surface2 px-3 py-2 font-sans text-sm text-ink outline-none focus:border-primary" />
      <span className="flex flex-wrap items-center justify-end gap-2">
        {tt === "loi" && <span className="mr-auto text-sm font-semibold text-danger">{tr("Chưa lưu được, thử lại nhé.", "Échec, réessayez.", "Couldn't save, try again.")}</span>}
        {tt === "ok" && <span className="mr-auto text-sm font-semibold text-ok">{tr("Đã lưu.", "Enregistré.", "Saved.")}</span>}
        <button type="button" onClick={onDong} className="cursor-pointer rounded-xl border-0 bg-surface2 px-4 py-2 font-sans text-sm font-bold text-ink">{tr("Đóng", "Fermer", "Close")}</button>
        {tt !== "ok" && <button type="submit" disabled={tt === "dang"} className="cursor-pointer rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-bold text-on-primary disabled:opacity-60">{tr("Lưu", "Enregistrer", "Save")}</button>}
      </span>
    </form>
  );
}

const NUT_TRON = "grid h-10 w-10 max-sm:h-9 max-sm:w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface/80 p-0 text-ink transition-colors hover:bg-surface hover:text-primary aria-pressed:bg-primary aria-pressed:text-on-primary aria-expanded:bg-primary aria-expanded:text-on-primary";

/* Tấm thẻ vào và rời chồng. `c` = { muc } khi chấm, { chieu } khi bấm mũi tên. */
const LO_XO = { type: "spring", stiffness: 300, damping: 27 };
const DOI_THE = {
  vao: (c) => (c?.chieu ? { x: 140 * c.chieu, rotate: 4 * c.chieu, opacity: 0 } : { y: 8, scale: 0.97, opacity: 1 }),   // chính là tờ thứ hai của chồng, nên đục sẵn
  dung: { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, zIndex: 1, transition: LO_XO },
  ra: (c) => {
    if (c?.chieu) return { x: -140 * c.chieu, rotate: -4 * c.chieu, opacity: 0, zIndex: 2, pointerEvents: "none", transition: { duration: 0.24, ease: "easeIn" } };
    if (c?.muc === "lai") return { x: [0, -190, -6], y: [0, 8, 16], rotate: [0, -9, 0], scale: [1, 0.97, 0.93], opacity: [1, 1, 0], zIndex: [2, 0, 0], pointerEvents: "none", transition: { duration: 0.62, times: [0, 0.48, 1], ease: "easeInOut" } };
    const di = { kho: [260, 60, 10], tot: [340, -50, 14], de: [120, -380, 9] }[c?.muc] ?? [0, 0, 0];
    return { x: di[0], y: di[1], rotate: di[2], opacity: [1, 1, 0], zIndex: 2, pointerEvents: "none", transition: { duration: 0.5, ease: [0.5, 0, 0.75, 0.4] } };
  },
};
const MO_DAN = { vao: { opacity: 0 }, dung: { opacity: 1 }, ra: { opacity: 0, transition: { duration: 0.12 } } };

/* Dấu mức vừa chấm, đóng lên tấm ĐANG BAY (tấm đó giữ props cũ nên phải đọc mức qua usePresenceData). */
function DauCham() {
  const con = useIsPresent(), c = usePresenceData();
  if (con || !c?.muc) return null;
  return (
    <motion.span aria-hidden initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.13 }}
      className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
      <span className={"-rotate-6 rounded-2xl px-6 py-3 text-2xl font-extrabold shadow-lg " + KIEU_NUT[c.muc]}>{NHAN_NUT()[c.muc]}</span>
    </motion.span>
  );
}

/* `theMau`: chỉ /preview.html dùng: thẻ mẫu, KHÔNG gọi máy chủ, không ghi.
   `nguon`: nguồn thẻ khác bộ giáo viên, vd Sổ từ: { doc(): Promise<thẻ[]|null>, cham(the, q): Promise<{ok, moi, loi}> }.
   `dsBo` + `onDoiBo`: đổi sang bộ khác ngay trong màn. */
export default function LuyenBoThe({ bo, onThoat, theMau, nguon, dsBo, onDoiBo }) {
  const [tatCa, setTatCa] = useState(undefined);   // undefined tải · null lỗi · [] rỗng
  const [hang, setHang] = useState([]);
  const [lat, setLat] = useState(false);
  const [xong, setXong] = useState(0);
  const [tongPhien, setTongPhien] = useState(0);
  const [dangGhi, setDangGhi] = useState(false);
  const khoaGhi = useRef(false);                   // phím bấm dồn dập nhanh hơn một lần dựng lại
  const [loi, setLoi] = useState("");
  const [camLeon, setCamLeon] = useState("suy-nghi");
  /* ketQua: card_id → { the, muc } (mức tệ nhất trong vòng này). cheDo "on" = ghi lịch SM-2, "luyen" = không ghi. */
  const [ketQua, setKetQua] = useState(() => new Map());
  const [cheDo, setCheDo] = useState("on");

  const [tc, setTc] = useState(docTuyChinh);
  const [kieu, setKieu] = useState("lat");
  const [luot, setLuot] = useState({ n: 0, ds: [] });
  const [tienDo, setTienDo] = useState([0, 0]);
  const [moTuy, setMoTuy] = useState(false);
  const [moTk, setMoTk] = useState(false);
  const [moGhi, setMoGhi] = useState(false);
  const [ra, setRa] = useState({ n: 0 });          // lần đổi thẻ gần nhất: n làm khoá hoạt cảnh, muc hoặc chieu
  const giam = useReducedMotion();
  const daDung = useRef(new Set());
  const khung = useRef(null);
  const [coCA, setCoCA] = useState(() => coGiong("fr-CA"));

  const doi = (moi) => {
    setTc((cu) => { const v = { ...cu, ...moi }; try { localStorage.setItem(KHOA, JSON.stringify(v)); } catch { /* bỏ qua */ } return v; });
    if (moi.tron) setHang((h) => tron(h));
    if ("truoc" in moi || moi.tron) setLat(false);
  };
  const doc = (chu, bam = false) => docGiong(chu, tc.giong, { bam });

  useEffect(() => {
    const s = window.speechSynthesis; if (!s?.addEventListener) return undefined;
    const k = () => setCoCA(coGiong("fr-CA"));
    s.addEventListener("voiceschanged", k);
    return () => s.removeEventListener("voiceschanged", k);
  }, []);
  useEffect(() => () => dungDoc(), []);

  useEffect(() => {
    let con = true;
    setTatCa(undefined); setHang([]); setLat(false); setXong(0); setLoi(""); setKetQua(new Map()); setCheDo("on"); setKieu("lat"); setCamLeon("suy-nghi"); setRa({ n: 0 });
    (theMau ? Promise.resolve(theMau) : nguon ? nguon.doc() : hocBo(bo?.id)).then((v) => {
      if (!con) return;
      setTatCa(v);
      if (Array.isArray(v)) {
        const denHan = xepLichOn(v, ngayCong(0));
        setHang(tc.tron ? tron(denHan) : denHan);
        setTongPhien(denHan.length);
      }
    });
    return () => { con = false; };
  }, [bo?.id, theMau]); // eslint-disable-line react-hooks/exhaustive-deps

  const the = hang[0] ?? null;
  const idThe = the ? maThe(the) : null;
  /* Lấy thẻ khỏi hàng theo ID chứ không theo vị trí: trong lúc chờ máy chủ, hàng có thể đã xoay. */
  const quaThe = (khoa, moi) => {
    setHang((h) => { const con = h.filter((x) => maThe(x) !== maThe(the)); return khoa === "lai" ? [...con, { ...the, ...moi }] : con; });
    if (khoa !== "lai") setXong((v) => v + 1);
    setRa((r) => ({ n: r.n + 1, muc: khoa }));
    setCamLeon(CAM_SAU[khoa]); setLat(false); setMoGhi(false);
  };

  const cham = async (khoa) => {
    if (!the || khoaGhi.current) return;
    if (cheDo === "on") {
      khoaGhi.current = true; setDangGhi(true); setLoi("");
      let kq;
      try { kq = theMau ? { ok: true, moi: onLai(the, MUC[khoa].q) } : nguon ? await nguon.cham(the, MUC[khoa].q) : await chamThe(the, MUC[khoa].q); }
      catch (e) { kq = { ok: false, loi: e?.message ?? "" }; }
      khoaGhi.current = false; setDangGhi(false);
      /* Ghi hỏng thì DỪNG LẠI ở thẻ này: lật sang thẻ sau là nói rằng lần ôn đã được ghi. */
      if (!kq.ok) { phat("sai"); setLoi(tr("Không lưu được lần ôn này: ", "Révision non enregistrée : ", "Couldn't save this review: ") + kq.loi); return; }
      setTatCa((ds) => ds.map((x) => (maThe(x) === maThe(the) ? { ...x, ...kq.moi } : x)));
      quaThe(khoa, kq.moi);
    } else quaThe(khoa, {});
    setKetQua((m) => { const n = new Map(m), cu = n.get(maThe(the)); if (!cu || HANG_MUC[khoa] < HANG_MUC[cu.muc]) n.set(maThe(the), { the, muc: khoa }); return n; });
    phat(TIENG_CHAM[khoa]);
    if (khoa !== "lai" && hang.length === 1) setTimeout(() => phat("thang"), 350);
  };
  const xoay = (chieu) => {
    if (hang.length < 2 || khoaGhi.current) return;
    phat("tiep"); setRa((r) => ({ n: r.n + 1, chieu })); setLat(false); setMoGhi(false); setLoi("");
    setHang((h) => (chieu > 0 ? [...h.slice(1), h[0]] : [h[h.length - 1], ...h.slice(0, -1)]));
  };
  const latThe = () => { phat("lat"); if (!lat && tc.truoc === "vi" && tc.tuDoc) doc(the.matTruoc); setLat(!lat); };

  /* Tự đọc khi sang thẻ mới. Mặt trước là tiếng Việt thì chờ lật mới đọc: đọc trước là lộ đáp án. */
  useEffect(() => { if (kieu === "lat" && idThe && tc.tuDoc && tc.truoc === "fr") doc(the.matTruoc); }, [idThe, kieu, tc.tuDoc, tc.truoc]); // eslint-disable-line react-hooks/exhaustive-deps

  const refPhim = useRef(null);
  refPhim.current = (e) => {
    const o = e.target?.tagName || "";
    if (e.key === "Escape" && moTuy) { setMoTuy(false); return; }
    if (kieu !== "lat" || !the || moTk || moTuy || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(o)) return;
    if (e.key === " " || (e.key === "Enter" && !/BUTTON|A/.test(o))) { e.preventDefault(); latThe(); }
    else if (/^[1-4]$/.test(e.key) && !e.repeat) cham(THU_TU[Number(e.key) - 1]);
    else if (e.key === "ArrowRight") xoay(1);
    else if (e.key === "ArrowLeft") xoay(-1);
  };
  useEffect(() => { const k = (e) => refPhim.current(e); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);

  const batDauLuyen = (ds) => {
    if (!ds?.length || khoaGhi.current) return;
    phat("batDau");
    setKieu("lat"); setCheDo("luyen"); setHang(tron(ds)); setTongPhien(ds.length); setXong(0); setMoTk(false);
    setKetQua(new Map()); setLat(false); setLoi(""); setCamLeon("suy-nghi"); setRa((r) => ({ n: r.n + 1 }));
  };

  /* Từ trong sổ chưa ghi nghĩa (`nghia` rỗng) không ra được câu hỏi nào có đáp án. */
  const coNghia = Array.isArray(tatCa) ? tatCa.filter((t) => t.nghia !== "" && t.matSau) : [];
  const moLuot = (k, rieng) => {
    let ds = rieng;
    if (!ds) {
      const hop = hopCheDo(k, coNghia), so = k === "roi" ? 15 : CO_LUOT;
      let chua = hop.filter((t) => !daDung.current.has(k + maThe(t)));
      if (!chua.length) { hop.forEach((t) => daDung.current.delete(k + maThe(t))); chua = hop; }
      const cu = hop.filter((t) => !chua.includes(t));
      ds = [...tron(chua), ...tron(cu)].slice(0, so);
      ds.forEach((t) => daDung.current.add(k + maThe(t)));
    }
    setTienDo([0, 0]); setLuot((l) => ({ n: l.n + 1, ds }));
  };
  const chonKieu = (k) => {
    if (khoaGhi.current) return;
    phat("tiep"); setMoTk(false); setMoGhi(false); setKieu(k);
    if (k !== "lat") moLuot(k);
    khung.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const luuGhiChu = async (t, chu) => {
    if (bo?.soTu) {
      const ok = await suaTu(t.id, { tu: t.matTruoc, nghia: t.nghia, ghiChu: chu, nhom: t.nhom });
      if (ok) { const m = (x) => (x.id === t.id ? { ...x, ghiChu: chu, viDu: chu || x.nhom || "" } : x); setTatCa((d) => d.map(m)); setHang((d) => d.map(m)); }
      return ok;
    }
    if (nguon?.ghiChu) {
      const id = await nguon.ghiChu(t, chu);
      if (id) { const m = (x) => (maThe(x) === maThe(t) ? { ...x, id } : x); setTatCa((d) => d.map(m)); setHang((d) => d.map(m)); }
      return !!id;
    }
    return !!(await themTu({ tu: t.matTruoc, nghia: t.matSau, ghiChu: chu, tenBai: bo?.ten }));
  };

  const mauBo = bo?.mau ?? TEN_MAU[0];
  const { nen, dam } = MAU_BO[tc.mau] ?? MAU_BO[mauBo] ?? MAU_BO.xanh;
  const CD = CHE_DO(), hienTai = CD.find((x) => x.ma === kieu);
  const duThe = kieu === "lat" || hopCheDo(kieu, coNghia).length >= TOI_THIEU[kieu];
  const dsKetQua = [...ketQua.values()];
  const dsSai = dsKetQua.filter((x) => x.muc === "lai" || x.muc === "kho");
  const lanToi = Array.isArray(tatCa) && tatCa.length ? tatCa.map((x) => x.due_at).filter(Boolean).sort()[0] : null;
  const phongTo = document.fullscreenEnabled ? () => (document.fullscreenElement ? document.exitFullscreen() : khung.current?.requestFullscreen?.()) : null;
  const [td, tongTd] = kieu === "lat" ? [xong, tongPhien] : tienDo;

  const viMat = (t, tieng, sau) => (tieng === "fr"
    ? { nhan: tr("Tiếng Pháp", "Français", "French"), chu: t.matTruoc, lang: "fr", phu: tc.phienAm ? t.phienAm : null }
    : { nhan: tr("Nghĩa tiếng Việt", "Sens en vietnamien", "Vietnamese meaning"), chu: t.matSau, lang: "vi", phu: sau ? t.matTruoc : null, langPhu: "fr" });

  /* Ba mức nhớ được có ra cùng một ngày không: cùng thì nói ngày MỘT lần dưới hàng nút, nút ghi cảm giác. */
  const ngayNeu = the && cheDo === "on" ? Object.fromEntries(THU_TU.map((k) => [k, soNgayNeu(the, k)])) : null;
  const cungNgay = !!ngayNeu && ngayNeu.kho === ngayNeu.tot && ngayNeu.tot === ngayNeu.de;
  const phuNut = (k) => (!ngayNeu || (cungNgay && k !== "lai") ? CAM_GIAC()[k] : k === "lai" ? tr("gặp lại ngay", "tout de suite", "right away") : chuNgay(ngayNeu[k]));
  const nutPhongTo = phongTo && <button type="button" onClick={phongTo} aria-label={tr("Toàn màn hình", "Plein écran", "Full screen")} title={tr("Toàn màn hình", "Plein écran", "Full screen")} className={NUT_TRON + " max-sm:hidden"}><Maximize2 size={17} /></button>;
  const muiTen = (chieu, lop) => (
    <button type="button" onClick={() => xoay(chieu)} disabled={hang.length < 2} aria-label={chieu < 0 ? tr("Thẻ trước", "Carte précédente", "Previous card") : tr("Thẻ sau", "Carte suivante", "Next card")}
      className={NUT_TRON + " disabled:cursor-default disabled:opacity-40 disabled:hover:text-ink " + lop}>{chieu < 0 ? <ChevronLeft size={21} /> : <ChevronRight size={21} />}</button>
  );

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto max-w-6xl px-4 py-4">
      <div className="mcf-cau-vao relative z-30 flex items-center gap-3">
        <button type="button" onClick={onThoat} aria-label={bo?.nhanVe ?? tr("Về Flashcard", "Retour aux flashcards", "Back to flashcards")}
          className="group grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-solid border-line bg-surface text-ink shadow-sm transition-colors hover:border-primary hover:text-primary">
          <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-0.5" />
        </button>
        <div className="min-w-0 flex-1">
          {dsBo?.length > 1 && dsBo.some((b) => b.id === bo?.id) ? (
            <select value={bo.id} onChange={(e) => onDoiBo(dsBo.find((b) => b.id === e.target.value))} aria-label={tr("Đổi bộ thẻ", "Changer de paquet", "Change deck")}
              className="max-w-full cursor-pointer truncate rounded-xl border border-solid border-line bg-surface py-2 pl-3 pr-8 font-sans text-base font-extrabold text-ink outline-none focus:border-primary">
              {KY_NANG.map((k) => { const c = dsBo.filter((b) => b.kyNang === k.ma && (!b.khoa || b.id === bo.id)); return c.length ? <optgroup key={k.ma} label={k.ten}>{c.map((b) => <option key={b.id} value={b.id}>{tenNgan(b.ten)}</option>)}</optgroup> : null; })}
            </select>
          ) : <h1 className="m-0 truncate text-lg font-extrabold leading-tight text-ink">{tenNgan(bo?.ten)}</h1>}
        </div>
        <NutTieng />
        <button type="button" onClick={() => setMoTuy(!moTuy)} aria-expanded={moTuy} disabled={!tatCa?.length}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-solid border-line bg-surface px-3.5 font-sans text-sm font-bold text-ink shadow-sm transition-colors hover:border-primary hover:text-primary disabled:opacity-50"><SlidersHorizontal size={16} /> <span className="max-sm:hidden">{tr("Tuỳ chỉnh", "Réglages", "Settings")}</span></button>
        {moTuy && tatCa?.length > 0 && (
          <>
            <button type="button" tabIndex={-1} aria-hidden onClick={() => setMoTuy(false)} className="fixed inset-0 z-0 cursor-default border-0 bg-transparent p-0" />
            <motion.div initial={{ opacity: 0, scale: 0.94, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="absolute right-0 top-full z-10 mt-2 max-h-[70vh] w-[min(21rem,100%)] origin-top-right overflow-y-auto rounded-3xl border border-solid border-line bg-surface p-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
              <BangTuyChinh tc={tc} doi={doi} mauBo={mauBo} coCA={coCA} coPhienAm={tatCa.some((t) => t.phienAm)} coViDu={tatCa.some((t) => t.viDu)} />
            </motion.div>
          </>
        )}
      </div>

      {tatCa === undefined ? (
        <p className="m-0 flex items-center justify-center gap-2 py-16 text-sm text-soft"><Loader2 size={16} className="animate-spin" /> {tr("Đang tải thẻ…", "Chargement des cartes…", "Loading cards…")}</p>
      ) : tatCa === null ? (
        <div className="mt-8 rounded-2xl bg-danger-soft p-6 text-center">
          <AlertTriangle size={20} className="mx-auto text-danger" />
          <p className="m-0 mt-2 font-bold text-ink">{tr("Không mở được bộ thẻ này", "Impossible d'ouvrir ce paquet", "Couldn't open this deck")}</p>
          <p className="m-0 mt-1 text-sm text-ink">{tr("Kiểm tra kết nối rồi thử lại.", "Vérifiez la connexion et réessayez.", "Check your connection and try again.")}</p>
        </div>
      ) : tatCa.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-solid border-line bg-surface p-8 text-center shadow-sm">
          <p className="m-0 font-bold text-ink">{tr("Bộ này chưa có thẻ nào", "Ce paquet est vide", "This deck has no cards yet")}</p>
          <p className="m-0 mt-1 text-sm text-soft">{bo?.soTu ? tr("Thêm từ đầu tiên của bạn ở trang Flashcard nhé.", "Ajoutez votre premier mot depuis la page Flashcards.", "Add your first word from the Flashcards page.") : tr("Giáo viên chưa thêm thẻ vào đây.", "L'enseignant n'a pas encore ajouté de cartes.", "The teacher hasn't added cards yet.")}</p>
        </div>
      ) : (
        <>
          {/* ── Tám chế độ: luôn thấy đủ, không phải cuộn xuống mới biết là có ── */}
          <LayoutGroup id="che-do-hoc">
            <div role="group" aria-label={tr("Chế độ học", "Modes d'étude", "Study modes")} className="mt-3 grid grid-cols-4 gap-1 rounded-2xl border border-solid border-line bg-surface p-1 shadow-sm md:grid-cols-8">
              {CD.map(({ ma, Icon, ten, mo }) => {
                const chon = ma === kieu;
                return (
                  <button key={ma} type="button" aria-pressed={chon} title={mo} onClick={() => chonKieu(ma)}
                    className={"group relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-0 bg-transparent px-1 py-2 text-center font-sans text-[13px] font-bold leading-tight outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary max-sm:text-xs " + (chon ? "" : "text-soft hover:bg-surface2 hover:text-ink")} style={chon ? { color: MUC_BO } : undefined}>
                    {chon && <motion.span layoutId="o-chon" aria-hidden className="absolute inset-0 rounded-xl" style={{ background: nen }} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <Icon size={18} className="relative transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                    <span className="relative">{ten}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {/* ── Sân khấu: nền pha nhạt màu của bộ để tấm thẻ là thứ đậm nhất ── */}
          <div ref={khung} style={{ "--nen": nen }}
            className="mt-3 flex flex-col overflow-hidden rounded-[1.75rem] [--tru:36rem] max-sm:[--tru:32rem] bg-[color-mix(in_srgb,var(--nen)_26%,rgb(var(--mcf-surface-rgb)))] p-5 text-ink transition-colors duration-300 dark:bg-[color-mix(in_srgb,var(--nen)_13%,rgb(var(--mcf-surface-rgb)))] max-sm:p-3.5 [&:fullscreen]:[--tru:20rem] [&:fullscreen]:justify-center [&:fullscreen]:overflow-y-auto [&:fullscreen]:rounded-none [&:fullscreen]:p-10">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 max-sm:gap-x-2">
              <p className="m-0 text-sm font-bold">
                {moTk ? tr("Tính từ lịch ôn của chính bạn", "D'après vos propres révisions", "Based on your own reviews")
                  : kieu !== "lat" ? tr("Luyện thêm", "Entraînement", "Practice") : cheDo === "on" ? tr("Ôn theo lịch", "Révision du jour", "Today's review") : tr("Luyện thêm", "Entraînement", "Practice")}
                {tongTd > 0 && !moTk && <span className="ml-2 tabular-nums opacity-80">{Math.min(td, tongTd)}/{tongTd}</span>}
              </p>
              {tongTd > 0 && !moTk && (
                <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-ink/10 max-sm:order-last max-sm:basis-full">
                  <motion.div className="h-full rounded-full" style={{ background: nen }} initial={false} animate={{ width: `${(Math.min(td, tongTd) / tongTd) * 100}%` }} transition={{ type: "spring", stiffness: 130, damping: 18 }} />
                </div>
              )}
              <div className="ml-auto flex gap-1.5 max-sm:gap-1">
                {kieu === "lat" && the && !moTk && <>{muiTen(-1, "sm:hidden")}{muiTen(1, "sm:hidden")}
                  <button type="button" onClick={() => setMoGhi(!moGhi)} aria-expanded={moGhi} aria-label={tr("Ghi chú", "Note", "Note")} title={tr("Ghi chú", "Note", "Note")} className={NUT_TRON}><StickyNote size={17} /></button></>}
                <button type="button" onClick={() => setMoTk(!moTk)} aria-pressed={moTk} aria-label={tr("Thống kê", "Statistiques", "Stats")} title={tr("Thống kê", "Statistiques", "Stats")} className={NUT_TRON}><BarChart3 size={17} /></button>
                {nutPhongTo}
              </div>
            </div>

            <div className="relative mx-auto mt-4 w-full max-w-[44rem]">
              {moTk && <div data-thong-ke><ThongKe ds={tatCa} onDong={() => setMoTk(false)} onLuyen={batDauLuyen} /></div>}
              {/* Ẩn chứ không gỡ: mở thống kê giữa chừng không được làm mất lượt đang làm. */}
              <div className={moTk ? "hidden" : ""}>
                {kieu !== "lat" ? (
                  <motion.div key={kieu + luot.n} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={LO_XO}>
                    {!duThe ? (
                      <To className="items-center text-center">
                        <Leon cam="hum" size={96} />
                        <p className="m-0 text-lg font-extrabold text-ink">{kieu === "dien" ? tr("Bộ này chưa có đủ câu ví dụ", "Pas assez d'exemples dans ce paquet", "Not enough example sentences here") : tr("Bộ này chưa đủ từ cho chế độ này", "Pas assez de mots pour ce mode", "Not enough words for this mode")}</p>
                        <p className="m-0 text-sm text-soft">{tr("Bạn thử một chế độ khác nhé.", "Essayez un autre mode.", "Try another mode.")}</p>
                        <button type="button" onClick={() => chonKieu("quiz")} className="cursor-pointer rounded-2xl border-0 px-5 py-3 font-sans text-sm font-extrabold text-white" style={{ background: dam }}>{tr("Làm trắc nghiệm", "Faire le quiz", "Take the quiz")}</button>
                      </To>
                    ) : kieu === "roi" ? <ChuRoi tamDung={moTk} ds={luot.ds} dam={dam} doc={doc} onTienDo={(a, b) => setTienDo([a, b])} onLai={(s) => moLuot(kieu, s)} onTiep={() => moLuot(kieu)} />
                    : kieu === "cau" ? <DatCau ds={luot.ds} dam={dam} doc={doc} onTienDo={(a, b) => setTienDo([a, b])} onTiep={() => moLuot(kieu)} onLuu={luuGhiChu} />
                    : <LuotHoc kieu={kieu} ds={luot.ds} tatCa={coNghia} chieu={tc.truoc} doc={doc} dam={dam} onTienDo={(a, b) => setTienDo([a, b])} onLai={(s) => moLuot(kieu, s)} onTiep={() => moLuot(kieu)} />}
                    <p className="m-0 mt-4 text-center text-sm">{hienTai.dan} {tr("Không làm đổi lịch ôn.", "Votre planning ne change pas.", "Your schedule stays the same.")}</p>
                  </motion.div>
                ) : the ? (
                  <>
                    <div className="relative" style={{ height: "clamp(17rem, calc(100dvh - var(--tru)), 30rem)" }}>
                      {/* Chồng thẻ đứng yên, tấm trên cùng đến rồi đi. */}
                      {hang.length > 2 && <span aria-hidden className="absolute inset-0 translate-y-4 scale-[0.94] rounded-[1.75rem] opacity-40" style={{ background: nen }} />}
                      {hang.length > 1 && <span aria-hidden className="absolute inset-0 translate-y-2 scale-[0.97] rounded-[1.75rem] opacity-70" style={{ background: nen }} />}
                      <AnimatePresence custom={ra} initial={false}>
                        <motion.div key={ra.n + ":" + idThe} custom={ra} variants={giam ? MO_DAN : DOI_THE} initial="vao" animate="dung" exit="ra" className="absolute inset-0">
                          <TheLat3D nen={nen} hinh={bo?.soTu ? null : hinhBo(bo ?? {})} daLat={lat} onLat={latThe}
                            truoc={viMat(the, tc.truoc)} sau={viMat(the, tc.truoc === "fr" ? "vi" : "fr", true)} viDu={tc.viDu ? the.viDu : null}
                            onNghe={tc.truoc === "fr" || lat ? () => doc(the.matTruoc, true) : undefined} />
                          <DauCham />
                        </motion.div>
                      </AnimatePresence>
                      {muiTen(-1, "absolute -left-16 top-1/3 -mt-5 max-lg:hidden")}
                      {muiTen(1, "absolute -right-16 top-1/3 -mt-5 max-lg:hidden")}
                      {/* Léon đứng cạnh thẻ, chỉ nói khi vừa có người chấm. */}
                      <div className="pointer-events-none absolute -left-[8.75rem] bottom-0 hidden w-[7.5rem] flex-col items-center gap-2 xl:flex">
                        {ra.muc && <motion.span key={ra.n} role="status" initial={{ opacity: 0, scale: 0.7, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}
                          className="origin-bottom rounded-2xl bg-surface px-3 py-2 text-center text-sm font-bold leading-snug text-ink shadow-md">{LOI_LEON()[ra.muc]}</motion.span>}
                        <Leon key={"leon" + ra.n} cam={camLeon} size={104} className={ra.muc ? "mcf-nay" : ""} />
                      </div>
                    </div>

                    {/* ── Tự chấm ── */}
                    <div className="mt-8 grid grid-cols-4 gap-2.5 max-sm:mt-7 max-sm:gap-1.5" role="group" aria-label={tr("Bạn nhớ tới đâu?", "Vous vous en souvenez ?", "How well did you know it?")}>
                      {THU_TU.map((k, j) => (
                        /* Lật xong thì bốn nút nhún lần lượt: đến lượt bạn chấm. */
                        <motion.div key={k} animate={lat ? { y: [0, -7, 0] } : { y: 0 }} transition={{ duration: 0.34, delay: lat ? 0.28 + j * 0.05 : 0 }}>
                          <button type="button" onClick={() => cham(k)} disabled={dangGhi}
                            className={"group flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-0 px-2 py-2.5 text-center font-sans shadow-sm outline-none transition-transform hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-primary/50 active:translate-y-0 active:scale-[0.98] disabled:opacity-60 motion-reduce:transition-none max-sm:px-1 " + KIEU_NUT[k]}>
                            <span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold leading-tight max-sm:flex-col max-sm:text-[13px]">{React.createElement(ICON_NUT[k], { size: 17 })} {NHAN_NUT()[k]}</span>
                            <span className="text-[13px] font-semibold leading-tight text-ink max-sm:text-[11px]">{phuNut(k)}</span>
                          </button>
                        </motion.div>
                      ))}
                    </div>
                    {loi && <p role="alert" className="mcf-rung m-0 mt-3 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">{loi}</p>}
                    {moGhi && <OGhiChu key={idThe} the={the} rieng={!!bo?.soTu} onLuu={luuGhiChu} onDong={() => setMoGhi(false)} />}
                    <p className="m-0 mt-3 text-center text-[13px] leading-snug">
                      {!ngayNeu ? tr("Luyện thêm không làm đổi lịch ôn.", "L'entraînement ne modifie pas votre planning.", "Extra practice doesn't change your schedule.")
                        : cungNgay ? tr(`Nhớ được thì hẹn lại ${chuNgay(ngayNeu.tot)}. Nhớ càng chắc, các lần sau càng cách xa.`, `Si vous le savez, prochaine révision ${chuNgay(ngayNeu.tot)}. Plus c'est solide, plus les suivantes s'espacent.`, `If you knew it, next review is ${chuNgay(ngayNeu.tot)}. The surer you are, the wider later gaps get.`)
                          : tr("Ngày dưới mỗi nút là lần ôn tới của thẻ này.", "Sous chaque bouton : la prochaine révision de cette carte.", "Each button shows when this card comes back.")}
                      <span className="max-sm:hidden"> {tr("Phím cách để lật, 1 đến 4 để chấm.", "Espace pour retourner, 1 à 4 pour noter.", "Space to flip, 1 to 4 to rate.")}</span>
                    </p>
                  </>
                ) : (
                  /* Hết thẻ đến hạn: nói NGÀY quay lại. */
                  <motion.div key="het" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={LO_XO}>
                    <To className="items-center text-center">
                      <Leon cam={tongPhien > 0 ? (dsSai.length ? "hum" : "yeah") : "buon-ngu"} size={104} className="mcf-nay" />
                      <p className="m-0 text-2xl font-extrabold text-ink">
                        {tongPhien === 0 ? tr("Hôm nay không có thẻ nào đến hạn", "Aucune carte à réviser aujourd'hui", "No cards due today")
                          : cheDo === "luyen" ? tr("Xong vòng luyện thêm", "Entraînement terminé", "Practice round done")
                            : tr("Xong phần hôm nay", "Terminé pour aujourd'hui", "Done for today")}
                      </p>
                      {cheDo === "on" && lanToi && <p className="m-0 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-extrabold text-primary"><CalendarClock size={15} /> {tr("Lần ôn tới:", "Prochaine révision :", "Next review:")} {ngayNgan(lanToi)}</p>}
                      {dsSai.length > 0 ? (
                        <ul className="m-0 grid max-h-52 w-full list-none gap-2 overflow-y-auto p-0 text-left">
                          {dsSai.map(({ the: t, muc }) => (
                            <li key={maThe(t)} className="flex items-center gap-3 rounded-2xl bg-surface2 px-3 py-2">
                              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${KIEU_NUT[muc]}`}>{NHAN_NUT()[muc]}</span>
                              <span className="min-w-0"><b lang="fr" className="block text-sm text-ink">{t.matTruoc}</b><span className="block text-sm text-soft">{t.matSau}</span></span>
                            </li>
                          ))}
                        </ul>
                      ) : dsKetQua.length > 0 && <p className="m-0 flex items-center gap-2 rounded-2xl bg-ok-soft px-4 py-3 text-sm font-bold text-ok"><PartyPopper size={16} />{tr("Không thẻ nào bị quên. Tuyệt vời!", "Aucune carte oubliée. Bravo !", "No forgotten cards. Great job!")}</p>}
                      <div className="flex flex-wrap justify-center gap-2">
                        {dsSai.length > 0 && <button type="button" onClick={() => batDauLuyen(dsSai.map((x) => x.the))} className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-0 px-5 py-3 font-sans text-sm font-extrabold text-white" style={{ background: dam }}><Repeat size={15} /> {tr("Làm lại thẻ chưa nhớ", "Refaire les cartes ratées", "Redo missed cards")}</button>}
                        <button type="button" onClick={() => batDauLuyen(tatCa)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-solid border-line bg-surface px-5 py-3 font-sans text-sm font-bold text-ink hover:border-primary hover:text-primary"><Layers size={15} /> {tr("Luyện lại cả bộ", "Revoir tout le paquet", "Practise the whole deck")}</button>
                      </div>
                      <p className="m-0 text-sm text-soft">{tr("Luyện thêm không làm thay đổi lịch ôn tập.", "L'entraînement libre ne modifie pas le planning.", "Extra practice doesn't change your schedule.")}</p>
                    </To>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
    </MotionConfig>
  );
}

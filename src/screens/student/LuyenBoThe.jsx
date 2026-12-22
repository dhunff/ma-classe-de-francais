import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ChevronLeft, ChevronRight, AlertTriangle, RotateCcw, Frown, ThumbsUp, Zap, Repeat, Layers, CalendarClock, Loader2,
  PartyPopper, SlidersHorizontal, BarChart3, StickyNote, X, Volume2, Shuffle, Palette, Maximize2, Languages, Quote, AudioLines,
  ListChecks, Headphones, TextCursorInput, PenLine, CloudRain, Keyboard, Sparkles, Lightbulb, Check, RotateCw,
} from "lucide-react";
import NutTieng from "../../shared/NutTieng.jsx";
import { hocBo } from "../../shared/boThe.js";
import { chamThe } from "../../shared/theGhiNho.js";
import { themTu, suaTu } from "../../shared/soTu.js";
import { MUC, xepLichOn, ngayCong, onLai } from "../../shared/sm2.js";
import { docGiong, dungDoc, coGiong } from "../../shared/docCau.jsx";
import { MAU_BO, TEN_MAU, MUC_BO, tenNgan } from "../../shared/mauBo.js";
import { hopCheDo, TOI_THIEU, CO_LUOT, trangThaiThe, demTrangThai, tron } from "../../shared/hocThe.js";
import { KY_NANG } from "../../shared/kyNang.js";
import TheLat3D from "./TheLat3D.jsx";
import { LuotHoc, ChuRoi, DatCau, To } from "./CheDoHoc.jsx";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Leon } from "../../shared/leon.jsx";

/* Màn học một bộ Flashcard. Làm lại 22/12 theo mẫu chủ dự án gửi: tấm nền màu của bộ, tờ thẻ bên trái, bảng điều
 * khiển bên phải, cột « Tuỳ chỉnh » và hàng « Chế độ học ».
 *
 * GIỮ NGUYÊN từ bản có lịch ôn (21/09, migration 089):
 * · mở bộ là thấy thẻ ĐẾN HẠN hôm nay theo SM-2, không phải cả bộ; hết thì nói ngày ôn tới;
 * · bốn mức chấm (q < 3 mới đặt lại quãng ôn), « Quên » đưa thẻ về cuối buổi;
 * · ghi hỏng thì DỪNG ở thẻ đó và báo đỏ, không lật sang thẻ sau;
 * · « luyện thêm » không ghi lịch.
 *
 * ĐỔI theo mẫu: bốn nút chấm hiện sẵn, chấm được cả khi chưa lật (nhớ chắc thì khỏi lật). Trước đó nút chỉ hiện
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
const CHAM_MAU = { lai: "bg-danger", kho: "bg-warn", tot: "bg-primary", de: "bg-ok" };
const CAM_SAU = { lai: "buon", kho: "hum", tot: "duoc-do", de: "tuyet-voi" };

/* Lần ôn tới nếu bấm nút đó, tính bằng chính onLai của SM-2 trên lịch của thẻ này. */
const lanToiNeu = (the, k) => {
  try {
    const n = onLai(the, MUC[k].q)?.interval_days;
    if (!(n >= 1)) return "";
    return k === "lai" ? tr("gặp lại ngay", "tout de suite", "right away")
      : n === 1 ? tr("ôn lại mai", "demain", "tomorrow") : tr(`sau ${n} ngày`, `dans ${n} jours`, `in ${n} days`);
  } catch { return ""; }
};
/* "2026-09-24" → "24/09". Cắt chuỗi, KHÔNG qua `new Date()` (parse theo UTC, lệch ngày). */
const ngayNgan = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : "");
const maThe = (t) => t.card_id ?? t.id;

/* ── Tuỳ chỉnh, nhớ trên máy ── */
const KHOA = "mcf-hoc-the";
const MAC_DINH = { giong: "fr-FR", truoc: "fr", viDu: true, phienAm: true, tuDoc: false, tron: false, mau: null, anMeo: false };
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
  <div className="flex min-h-9 items-center justify-between gap-2">
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-bold text-ink"><Icon size={16} className="text-soft" /> {ten}</span>
    {children}
  </div>
);

function BangTuyChinh({ tc, doi, coPhienAm, coViDu, coCA, mauBo, onPhongTo }) {
  const mau = tc.mau ?? mauBo;
  return (
    <div className="grid gap-2.5">
      <p className="m-0 text-xs font-extrabold uppercase tracking-[0.12em] text-soft">{tr("Tuỳ chỉnh", "Réglages", "Settings")}</p>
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
      {onPhongTo && <button type="button" onClick={onPhongTo} className="mt-1 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-surface2 px-3 py-2.5 font-sans text-sm font-bold text-ink hover:text-primary"><Maximize2 size={15} /> {tr("Toàn màn hình", "Plein écran", "Full screen")}</button>}
    </div>
  );
}

/* Thống kê của chính người học trong bộ này, đọc từ lịch ôn. */
function ThongKe({ ds, onDong }) {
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
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{TRANG_THAI().map(([k, ten, m]) => <span key={k} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink"><span className={"h-2.5 w-2.5 rounded-full " + m} />{ten} {dem[k]}</span>)}</div>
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

/* Nút trên nền màu của bộ: nền trắng mờ, chữ mực cố định (nền không đảo theo sáng tối). */
const NUT_NEN = "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-white/60 px-3.5 py-2 font-sans text-sm font-bold transition-colors hover:bg-white/90";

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
  const daDung = useRef(new Set());
  const khung = useRef(null);
  const [coCA, setCoCA] = useState(() => coGiong("fr-CA"));

  const doi = (moi) => {
    setTc((cu) => { const v = { ...cu, ...moi }; try { localStorage.setItem(KHOA, JSON.stringify(v)); } catch { /* bỏ qua */ } return v; });
    if (moi.tron) setHang((h) => tron(h));
    if ("truoc" in moi || moi.tron) setLat(false);
  };
  const doc = (chu) => docGiong(chu, tc.giong);

  useEffect(() => {
    const s = window.speechSynthesis; if (!s?.addEventListener) return undefined;
    const k = () => setCoCA(coGiong("fr-CA"));
    s.addEventListener("voiceschanged", k);
    return () => s.removeEventListener("voiceschanged", k);
  }, []);
  useEffect(() => () => dungDoc(), []);

  useEffect(() => {
    let con = true;
    setTatCa(undefined); setHang([]); setLat(false); setXong(0); setLoi(""); setKetQua(new Map()); setCheDo("on"); setKieu("lat");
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
    phat("tiep"); setLat(false); setMoGhi(false); setLoi("");
    setHang((h) => (chieu > 0 ? [...h.slice(1), h[0]] : [h[h.length - 1], ...h.slice(0, -1)]));
  };
  const latThe = () => { phat("lat"); if (!lat && tc.truoc === "vi" && tc.tuDoc) doc(the.matTruoc); setLat(!lat); };

  /* Tự đọc khi sang thẻ mới. Mặt trước là tiếng Việt thì chờ lật mới đọc: đọc trước là lộ đáp án. */
  useEffect(() => { if (kieu === "lat" && idThe && tc.tuDoc && tc.truoc === "fr") doc(the.matTruoc); }, [idThe, kieu, tc.tuDoc, tc.truoc]); // eslint-disable-line react-hooks/exhaustive-deps

  const refPhim = useRef(null);
  refPhim.current = (e) => {
    const o = e.target?.tagName || "";
    if (kieu !== "lat" || !the || moTk || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(o)) return;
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
    setKetQua(new Map()); setLat(false); setLoi(""); setCamLeon("suy-nghi");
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
    return !!(await themTu({ tu: t.matTruoc, nghia: t.matSau, ghiChu: chu, tenBai: bo?.ten }));
  };

  const mauBo = bo?.mau ?? TEN_MAU[0];
  const { nen, dam } = MAU_BO[tc.mau] ?? MAU_BO[mauBo] ?? MAU_BO.xanh;
  const CD = CHE_DO(), hienTai = CD.find((x) => x.ma === kieu);
  const duThe = kieu === "lat" || hopCheDo(kieu, coNghia).length >= TOI_THIEU[kieu];
  const dem = demTrangThai(tatCa);
  const dsKetQua = [...ketQua.values()];
  const dsSai = dsKetQua.filter((x) => x.muc === "lai" || x.muc === "kho");
  const lanToi = Array.isArray(tatCa) && tatCa.length ? tatCa.map((x) => x.due_at).filter(Boolean).sort()[0] : null;
  const phongTo = document.fullscreenEnabled ? () => (document.fullscreenElement ? document.exitFullscreen() : khung.current?.requestFullscreen?.()) : null;
  const [td, tongTd] = kieu === "lat" ? [xong, tongPhien] : tienDo;

  const viMat = (t, tieng, sau) => (tieng === "fr"
    ? { nhan: tr("Tiếng Pháp", "Français", "French"), chu: t.matTruoc, lang: "fr", phu: tc.phienAm ? t.phienAm : null }
    : { nhan: tr("Nghĩa tiếng Việt", "Sens en vietnamien", "Vietnamese meaning"), chu: t.matSau, lang: "vi", phu: sau ? t.matTruoc : null, langPhu: "fr" });

  const tieuDe = (
    <>
      <h2 className="m-0 text-3xl font-extrabold leading-tight tracking-tight max-sm:text-2xl" style={{ color: MUC_BO }}>{moTk ? tr("Thống kê", "Statistiques", "Stats") : hienTai.ten}.</h2>
      <p className="m-0 mt-1.5 text-[15px] leading-relaxed" style={{ color: MUC_BO }}>{moTk ? tr("Tính từ lịch ôn của chính bạn trong bộ này.", "D'après vos propres révisions dans ce paquet.", "Based on your own reviews in this deck.") : hienTai.dan}</p>
    </>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <div className="mcf-cau-vao flex items-center gap-3">
        <button type="button" onClick={onThoat} aria-label={tr("Về Flashcard", "Retour aux flashcards", "Back to flashcards")}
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
        <button type="button" onClick={() => setMoTuy(!moTuy)} aria-expanded={moTuy} aria-label={tr("Tuỳ chỉnh", "Réglages", "Settings")}
          className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-solid border-line bg-surface text-ink lg:hidden"><SlidersHorizontal size={17} /></button>
        <NutTieng />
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
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_15.5rem]">
            <aside className={"rounded-3xl border border-solid border-line bg-surface p-4 shadow-sm lg:order-2 lg:block " + (moTuy ? "" : "hidden")}>
              <BangTuyChinh tc={tc} doi={doi} mauBo={mauBo} coCA={coCA} onPhongTo={phongTo}
                coPhienAm={tatCa.some((t) => t.phienAm)} coViDu={tatCa.some((t) => t.viDu)} />
            </aside>

            {/* ── Tấm nền màu ── */}
            <div ref={khung} className="grid grid-cols-[minmax(0,1fr)] gap-6 rounded-[2rem] p-6 transition-colors duration-300 max-sm:p-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] [&:fullscreen]:content-center [&:fullscreen]:overflow-y-auto [&:fullscreen]:rounded-none [&:fullscreen]:p-12"
              style={{ background: nen, color: MUC_BO }}>
              <div className="min-w-0">
                {moTk && <div data-thong-ke className="h-full"><ThongKe ds={tatCa} onDong={() => setMoTk(false)} /></div>}
                {/* Ẩn chứ không gỡ: mở thống kê giữa chừng không được làm mất lượt đang làm. */}
                <div className={moTk ? "hidden" : "h-full"}>{!duThe ? (
                    <To className="items-center text-center">
                      <Leon cam="hum" size={96} />
                      <p className="m-0 text-lg font-extrabold text-ink">{kieu === "dien" ? tr("Bộ này chưa có đủ câu ví dụ", "Pas assez d'exemples dans ce paquet", "Not enough example sentences here") : tr("Bộ này chưa đủ từ cho chế độ này", "Pas assez de mots pour ce mode", "Not enough words for this mode")}</p>
                      <p className="m-0 text-sm text-soft">{tr("Bạn thử một chế độ khác nhé.", "Essayez un autre mode.", "Try another mode.")}</p>
                      <button type="button" onClick={() => chonKieu("quiz")} className="cursor-pointer rounded-2xl border-0 px-5 py-3 font-sans text-sm font-extrabold text-white" style={{ background: dam }}>{tr("Làm trắc nghiệm", "Faire le quiz", "Take the quiz")}</button>
                    </To>
                  ) : kieu === "roi" ? <ChuRoi key={luot.n} tamDung={moTk} ds={luot.ds} dam={dam} doc={doc} onTienDo={(a, b) => setTienDo([a, b])} onLai={(s) => moLuot(kieu, s)} onTiep={() => moLuot(kieu)} />
                  : kieu === "cau" ? <DatCau key={luot.n} ds={luot.ds} dam={dam} doc={doc} onTienDo={(a, b) => setTienDo([a, b])} onTiep={() => moLuot(kieu)} onLuu={luuGhiChu} />
                  : kieu !== "lat" ? <LuotHoc key={luot.n} kieu={kieu} ds={luot.ds} tatCa={coNghia} chieu={tc.truoc} doc={doc} dam={dam} onTienDo={(a, b) => setTienDo([a, b])} onLai={(s) => moLuot(kieu, s)} onTiep={() => moLuot(kieu)} />
                  : the ? (
                    <div key={idThe} className="mcf-cau-vao h-full">
                      <TheLat3D dam={dam} daLat={lat} onLat={latThe} conLai={hang.length - 1}
                        truoc={viMat(the, tc.truoc)} sau={viMat(the, tc.truoc === "fr" ? "vi" : "fr", true)} viDu={tc.viDu ? the.viDu : null}
                        onNghe={tc.truoc === "fr" || lat ? () => doc(the.matTruoc) : undefined} />
                    </div>
                  ) : (
                    /* Hết thẻ đến hạn: nói NGÀY quay lại. */
                    <To className="items-center text-center">
                      <Leon cam={tongPhien > 0 ? (dsSai.length ? "hum" : "yeah") : "buon-ngu"} size={100} className="mcf-nay" />
                      <p className="m-0 text-xl font-extrabold text-ink">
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
                      <p className="m-0 text-xs text-soft">{tr("Luyện thêm không làm thay đổi lịch ôn tập.", "L'entraînement libre ne modifie pas le planning.", "Extra practice doesn't change your schedule.")}</p>
                    </To>
                  )}</div>
              </div>

              {/* ── Bảng điều khiển ── */}
              <div className="flex min-w-0 flex-col gap-4">
                <div>
                  {tongTd > 0 && !moTk && <p className="m-0 mb-1 text-xs font-extrabold uppercase tracking-[0.12em]">{kieu === "lat" ? (cheDo === "on" ? tr("Ôn theo lịch", "Révision programmée", "Scheduled review") : tr("Luyện thêm", "Entraînement libre", "Extra practice")) : tr("Luyện tập", "Entraînement", "Practice")} · {Math.min(td, tongTd)}/{tongTd}</p>}
                  {tieuDe}
                </div>
                {tongTd > 0 && !moTk && <div className="h-2 overflow-hidden rounded-full bg-white/50"><div className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(td / tongTd) * 100}%`, background: dam }} /></div>}

                <div className="flex flex-wrap gap-1.5">
                  {TRANG_THAI().map(([k, ten, m]) => dem[k] > 0 && (
                    <button key={k} type="button" onClick={() => batDauLuyen(tatCa.filter((t) => trangThaiThe(t) === k))} title={tr("Luyện riêng nhóm này", "S'entraîner sur ce groupe", "Practise this group")} className={NUT_NEN + " !px-3 !py-1.5 !text-xs"} style={{ color: MUC_BO }}>
                      <span className={"h-2 w-2 rounded-full " + m} /> {ten} {dem[k]}
                    </button>
                  ))}
                  <button type="button" onClick={() => setMoTk(!moTk)} aria-pressed={moTk} className={NUT_NEN + " !px-3 !py-1.5 !text-xs"} style={{ color: MUC_BO }}><BarChart3 size={13} /> {tr("Thống kê", "Statistiques", "Stats")}</button>
                </div>

                {kieu === "lat" && the && !moTk && (
                  <>
                    {!tc.anMeo && (
                      <p className="m-0 flex items-start gap-2 rounded-2xl bg-white/50 px-3.5 py-2.5 text-sm leading-snug">
                        <Lightbulb size={16} className="mt-0.5 shrink-0" />
                        <span className="flex-1">{tr("Tự chấm bốn mức (phím 1 đến 4) để máy hẹn đúng ngày ôn lại. Nhớ chắc thì chấm luôn, khỏi lật.", "Notez de 1 à 4 : la prochaine révision est programmée. Sûr de vous ? Notez sans retourner.", "Rate from 1 to 4 to schedule the next review. Sure of it? Rate without flipping.")}</span>
                        <button type="button" onClick={() => doi({ anMeo: true })} aria-label={tr("Ẩn mẹo", "Masquer", "Hide tip")} className="cursor-pointer border-0 bg-transparent p-0.5" style={{ color: MUC_BO }}><X size={15} /></button>
                      </p>
                    )}
                    <div className="relative grid grid-cols-2 gap-2 md:grid-cols-1 md:pl-6">
                      <span aria-hidden className="absolute inset-y-5 left-1.5 w-1.5 rounded-full bg-gradient-to-b from-danger via-warn to-ok max-md:hidden" />
                      {THU_TU.map((k, j) => {
                        const hen = cheDo === "on" ? lanToiNeu(the, k) : "";
                        return (
                          <button key={k} type="button" onClick={() => cham(k)} disabled={dangGhi}
                            className="group relative flex cursor-pointer items-center gap-2.5 rounded-2xl border-0 bg-surface px-3.5 py-2 text-left font-sans text-ink shadow-sm transition-transform hover:translate-x-1 active:scale-[0.98] disabled:opacity-60 motion-reduce:transition-none">
                            <span aria-hidden className={"absolute -left-[1.45rem] h-4 w-4 rounded-full border-2 border-solid border-white max-md:hidden " + CHAM_MAU[k]} />
                            <span className={"grid h-8 w-8 shrink-0 place-items-center rounded-xl " + KIEU_NUT[k]}>{React.createElement(ICON_NUT[k], { size: 16 })}</span>
                            <span className="min-w-0 flex-1"><span className="block text-sm font-extrabold leading-tight">{NHAN_NUT()[k]}</span>{hen && <span className="block text-xs text-soft">{hen}</span>}</span>
                            <kbd className="rounded-md bg-surface2 px-1.5 py-0.5 font-sans text-[11px] font-extrabold text-soft max-sm:hidden">{j + 1}</kbd>
                          </button>
                        );
                      })}
                    </div>
                    {loi && <p role="alert" className="mcf-rung m-0 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">{loi}</p>}
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => xoay(-1)} aria-label={tr("Thẻ trước", "Carte précédente", "Previous card")} className={NUT_NEN + " h-11 w-11 !p-0"} style={{ color: MUC_BO }}><ChevronLeft size={20} /></button>
                      <button type="button" onClick={latThe} className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-0 font-sans text-sm font-extrabold text-white transition-transform active:scale-[0.98]" style={{ background: dam }}><RotateCw size={16} /> {lat ? tr("Lật lại", "Revenir", "Flip back") : tr("Lật thẻ", "Retourner", "Flip")}<kbd className="rounded-md bg-white/20 px-1.5 py-0.5 font-sans text-[11px] max-sm:hidden">{tr("Phím cách", "Espace", "Space")}</kbd></button>
                      <button type="button" onClick={() => xoay(1)} aria-label={tr("Thẻ sau", "Carte suivante", "Next card")} className={NUT_NEN + " h-11 w-11 !p-0"} style={{ color: MUC_BO }}><ChevronRight size={20} /></button>
                      <button type="button" onClick={() => setMoGhi(!moGhi)} aria-expanded={moGhi} aria-label={tr("Ghi chú", "Note", "Note")} title={tr("Ghi chú", "Note", "Note")} className={NUT_NEN + " h-11 w-11 !p-0"} style={{ color: MUC_BO }}><StickyNote size={18} /></button>
                    </div>
                    {moGhi && <OGhiChu key={idThe} the={the} rieng={!!bo?.soTu} onLuu={luuGhiChu} onDong={() => setMoGhi(false)} />}
                  </>
                )}
                {kieu !== "lat" && !moTk && <p className="m-0 rounded-2xl bg-white/50 px-3.5 py-2.5 text-sm leading-snug">{tr("Chế độ này để luyện thêm, không làm đổi lịch ôn. Muốn được hẹn ngày ôn lại thì dùng Lật thẻ.", "Ce mode est un entraînement : il ne change pas votre planning de révision.", "This mode is extra practice and doesn't change your review schedule.")}</p>}

                <div className="mt-auto flex items-end gap-2 max-md:hidden">
                  <Leon key={camLeon + xong} cam={kieu === "lat" ? (the ? camLeon : "yeah") : "co-len"} size={76} className="mcf-nay shrink-0" />
                  <span className="mb-4 rounded-2xl rounded-bl-md bg-surface px-3.5 py-2 text-sm font-bold text-ink shadow-sm">
                    {kieu !== "lat" ? tr("Cố lên nào!", "Allez, courage !", "You've got this!") : !the ? tr("Nghỉ một chút nhé!", "Une petite pause !", "Take a break!") : hang.length === 1 ? tr("Thẻ cuối rồi!", "Dernière carte !", "Last card!") : tr(`Còn ${hang.length} thẻ nữa nè!`, `Encore ${hang.length} cartes !`, `${hang.length} cards to go!`)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Chế độ học ── */}
          <p className="m-0 mt-6 text-xs font-extrabold uppercase tracking-[0.12em] text-soft">{tr("Chế độ học", "Modes d'étude", "Study modes")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {CD.map(({ ma, Icon, ten, mo }) => {
              const chon = ma === kieu;
              return (
                <button key={ma} type="button" aria-pressed={chon} onClick={() => chonKieu(ma)}
                  className={"flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-solid bg-surface p-3 text-left font-sans transition-[transform,border-color] hover:-translate-y-0.5 motion-reduce:transition-none " + (chon ? "border-primary" : "border-line hover:border-line-strong")}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: chon ? dam : nen, color: chon ? "#FFFFFF" : MUC_BO }}><Icon size={19} /></span>
                  <span className="min-w-0"><span className="block text-sm font-extrabold leading-tight text-ink">{ten}</span><span className="mt-0.5 block text-xs leading-snug text-soft max-sm:hidden">{mo}</span></span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

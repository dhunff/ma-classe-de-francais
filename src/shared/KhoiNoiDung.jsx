import React, { useEffect, useState } from "react";
import { Volume2, AlertTriangle, Lightbulb, Mic, Play, Square, EyeOff, Eye, ArrowRight, Check } from "lucide-react";
import { PhatAm } from "../screens/student/NgheNoi.jsx";
import { supabase } from "../storageShim.js";
import { tr } from "./i18n.jsx";
import { phat } from "./amThanh.js";
import { baoXpDoi } from "./xp.js";
import { CHU_CAI, DAU, IPA } from "../content/nguPhap/nhapMon.js";
import AM from "../content/nguPhap/amThanh.json";
import AM_VD from "../content/nguPhap/amThanhViDu.json";

/* Khối nội dung đọc dùng chung (tách khỏi NguPhap.jsx 08/12/2026): « Học ngữ pháp » và
 * « Giáo trình » (screens/giaoTrinh) dựng cùng một kiểu khối, nên chỉ có MỘT chỗ để sửa.
 * Khối riêng của giáo trình (hội thoại, audio, hình, mẫu câu) nằm ở screens/giaoTrinh/KhoiGiaoTrinh.jsx. */

let amDangPhat = null;
const phatAm = (khoa) => phatUrl(AM[khoa]);
/* Âm thanh câu ví dụ / câu đúng A1–A2 (17/10, scripts/ngu-phap/tao-am-vidu.mjs):
   tra theo chính câu tiếng Pháp. Câu chưa có file (28/11, chủ dự án: « có loa mà không
   bấm được ») thì đọc bằng giọng fr-FR của trình duyệt; trình duyệt không có thì bấm không ra tiếng. */
function docBangTrinhDuyet(cau) {
  try {
    const s = window.speechSynthesis; if (!s) return;
    amDangPhat?.pause(); s.cancel();
    const u = new window.SpeechSynthesisUtterance(cau); u.lang = "fr-FR"; u.rate = 0.9;
    const giong = s.getVoices().find((v) => /^fr/i.test(v.lang)); if (giong) u.voice = giong;
    s.speak(u);
  } catch { /* không hỗ trợ */ }
}
export function NutNghe({ cau }) {
  const url = AM_VD[cau];
  if (!cau) return null;
  return (
    <button type="button" onClick={() => (url ? phatUrl(url) : docBangTrinhDuyet(cau))} aria-label={tr("Nghe câu này", "Écouter", "Listen")} title={tr("Nghe câu này", "Écouter", "Listen")}
      className="ml-1.5 inline-grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-primary-soft align-middle text-primary hover:bg-primary hover:text-on-primary">
      <Volume2 size={13} />
    </button>
  );
}
export function phatUrl(url) {
  if (!url) return;
  try { window.speechSynthesis?.cancel(); amDangPhat?.pause(); amDangPhat = new Audio(url); amDangPhat.play().catch(() => {}); } catch { /* bỏ qua */ }
};
/* Đọc một câu và chờ đọc xong (dùng cho « Nghe lần lượt »). Không đọc được thì trả về ngay. */
function docVaCho(cau) {
  return new Promise((xongThat) => {
    // Có trình duyệt không bắn onend (không có giọng fr, tab nền): hết hạn thì tự đi tiếp.
    let da = false;
    const han = setTimeout(() => xong(), 2500 + cau.length * 110);
    function xong() { if (da) return; da = true; clearTimeout(han); xongThat(); }
    const url = AM_VD[cau];
    try {
      if (url) {
        window.speechSynthesis?.cancel(); amDangPhat?.pause();
        amDangPhat = new Audio(url); amDangPhat.onended = xong; amDangPhat.onerror = xong;
        amDangPhat.play().catch(xong); return;
      }
      const s = window.speechSynthesis; if (!s) { xong(); return; }
      amDangPhat?.pause(); s.cancel();
      const u = new window.SpeechSynthesisUtterance(cau); u.lang = "fr-FR"; u.rate = 0.9;
      const giong = s.getVoices().find((v) => /^fr/i.test(v.lang)); if (giong) u.voice = giong;
      u.onend = xong; u.onerror = xong; s.speak(u);
    } catch { xong(); }
  });
}
const dungDoc = () => { try { window.speechSynthesis?.cancel(); amDangPhat?.pause(); } catch { /* bỏ qua */ } };

/* Ô bảng nào là tiếng Pháp (09/12, bảng giáo trình bấm nghe được). Chữ riêng của tiếng Việt
 * (ă đ ơ ư, dấu thanh) thì không phải; ô trộn « Thân mật: Salut, Léo ! » thì lấy vế sau dấu « : ». */
const VIET = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáíóúýãõìòĩũ]/i;
const CO_CHU = /[a-zàâçéèêëîïôûùüÿœæ]{2,}/i;
export function cauPhap(o) {
  if (typeof o !== "string") return null;
  const t = o.trim();
  if (!t || !CO_CHU.test(t)) return null;
  if (!VIET.test(t)) return t;
  const i = t.lastIndexOf(": ");
  const sau = i >= 0 ? t.slice(i + 2).trim() : "";
  return sau && CO_CHU.test(sau) && !VIET.test(sau) ? sau : null;
}


/* ─────────── Các khối lý thuyết ─────────── */
export function KhoiBang({ k, tuongTac = false }) {
  if (tuongTac) return <BangTuongTac k={k} />;
  return (
    <div className="my-4">
      {k.tieuDe && <p className="m-0 mb-2 text-sm font-extrabold text-ink">{k.tieuDe}</p>}
      <div className="overflow-x-auto rounded-2xl border border-solid border-line">
        <table className="w-full border-collapse text-sm">
          {k.cot?.some(Boolean) && (
            <thead><tr>{k.cot.map((c, i) => <th key={i} className="border-0 border-b border-solid border-line bg-surface2 px-3 py-2 text-left font-bold text-ink">{c}</th>)}</tr></thead>
          )}
          <tbody>
            {k.hang.map((h, i) => (
              <tr key={i} className="align-top">
                {h.map((o, j) => <td key={j} className="border-0 border-b border-solid border-line px-3 py-2 text-ink last:border-b-0">{o}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* Bảng giáo trình có tương tác (09/12, chủ dự án: « cần các bạn học tương tác được »):
 * ô tiếng Pháp bấm là nghe; « Nghe lần lượt » đọc cột tiếng Pháp từ trên xuống, tô dòng đang đọc;
 * « Che nghĩa » làm mờ cột nghĩa, bấm từng ô để lật xem (tự kiểm tra).
 *
 * 10/12 (chủ dự án: « dàn trải như này thì học sinh sao nhớ hết được, phải chia dần dần ra »): bảng từ từ
 * NHOM_TU_MIN dòng có tiếng Pháp trở lên chia thành nhóm khoảng NHOM_TU dòng (chia đều). Mỗi lần chỉ hiện
 * một nhóm; nghe, che nghĩa áp cho nhóm đang học; « Nhóm tiếp » sang nhóm sau, học hết thì « Ôn cả bảng ».
 * Nhãn nhóm chỉ là « Nhóm 1, 2… », không hiện số từ (luật không tự thêm số đếm). */
const NHOM_TU = 6;
const NHOM_TU_MIN = 9;

/* Bài nhỏ sau mỗi nhóm từ (10/12, chủ dự án: « thêm bài tập nhỏ sau mỗi nhóm từ »). Tự sinh từ chính các
 * dòng của nhóm: mỗi từ một câu, xen kẽ « nghe/đọc tiếng Pháp → chọn nghĩa » và « nghĩa → chọn tiếng Pháp »,
 * bốn phương án (nhiễu lấy trong nhóm trước, thiếu thì lấy cả bảng). Chọn là chấm ngay, sai thì hiện đáp án.
 * Cuối bài KHÔNG hiện điểm số (luật không tự thêm số đếm): đúng hết thì khen, sai thì liệt kê từ cần ôn
 * kèm « Làm lại ». Câu đọc tiếng Pháp tự phát âm. */
const tron = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function dungBaiNho(nhom, tatCa) {
  return tron(nhom).map((t, k) => {
    const xuoi = k % 2 === 0;   // true: Pháp → nghĩa
    const khac = (ds) => ds.filter((x) => x !== t && (xuoi ? x.nghia !== t.nghia : x.phap !== t.phap));
    const nhieu = tron(khac(nhom)).slice(0, 3);
    if (nhieu.length < 3) nhieu.push(...tron(khac(tatCa).filter((x) => !nhieu.includes(x))).slice(0, 3 - nhieu.length));
    return { t, xuoi, pa: tron([t, ...nhieu]) };
  });
}
/* Mã nhóm cho XP (migration 277): băm nội dung tiếng Pháp của nhóm, nên cùng một nhóm ở đâu cũng một mã. */
const maNhom = (nhom) => {
  let h = 5381;
  for (const ch of nhom.map((t) => t.phap).join("|")) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return `g-${h.toString(36)}-${nhom.length}`;
};
async function ghiBaiNho(nhom, dung) {
  try {
    const { data, error } = await supabase.rpc("ghi_bai_nho", { p_ma: maNhom(nhom), p_dung: dung, p_tong: nhom.length });
    if (error || !data?.ok) return 0;
    if (data.xp > 0) baoXpDoi();
    return data.xp;
  } catch { return 0; }
}
function BaiNhoNhom({ nhom, tatCa, onXong, laCuoi, nhanCot = { laNghia: true } }) {
  const [lan, setLan] = useState(0);
  const [xp, setXp] = useState(0);
  const ds = React.useMemo(() => dungBaiNho(nhom, tatCa), [lan]); // eslint-disable-line react-hooks/exhaustive-deps
  const [k, setK] = useState(0);
  const [chon, setChon] = useState(null);
  const [sai, setSai] = useState([]);
  const c = ds[k];
  useEffect(() => { if (c?.xuoi) docVaCho(c.t.am); }, [k, lan]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Làm xong một lượt: ghi lên máy chủ (cộng XP lần đầu mỗi nhóm; khách hay lỗi mạng thì thôi, không báo). */
  useEffect(() => {
    if (c || !ds.length) return undefined;
    let con = true;
    ghiBaiNho(nhom, ds.length - sai.length).then((n) => { if (con) setXp(n); });
    return () => { con = false; };
  }, [!c, lan]); // eslint-disable-line react-hooks/exhaustive-deps
  const lamLai = () => { setLan((x) => x + 1); setK(0); setChon(null); setSai([]); setXp(0); };
  if (!c) {
    return (
      <div className="rounded-2xl border border-solid border-line bg-surface2 p-4 text-center">
        <p className="m-0 text-base font-extrabold text-ink">{sai.length ? tr("Gần được rồi! Ôn thêm mấy từ này nhé:", "Presque ! Révisez encore ces mots :", "Almost! Review these words:") : tr("Tuyệt vời, nhóm này bạn nhớ hết rồi!", "Bravo, vous connaissez tout ce groupe !", "Great, you know this whole group!")}</p>
        {xp > 0 && <p className="m-0 mt-2 inline-flex items-center gap-1 rounded-full bg-warn-soft px-3 py-1 text-sm font-extrabold text-warn">+{xp} XP</p>}
        {sai.length > 0 && (
          <ul className="m-0 mx-auto mt-3 grid max-w-md list-none gap-1.5 p-0 text-left">
            {sai.map((t) => (
              <li key={t.phap} className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2 text-sm">
                <NutNghe cau={t.am} /><span lang="fr" className="font-bold text-ink">{t.phap}</span><span className="text-soft">: {t.nghia}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {sai.length > 0 && <button type="button" onClick={lamLai} className="cursor-pointer rounded-xl border border-solid border-line bg-surface px-4 py-2 font-sans text-sm font-extrabold text-ink hover:border-primary">{tr("Làm lại", "Recommencer", "Try again")}</button>}
          <button type="button" onClick={onXong} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-extrabold text-on-primary hover:opacity-90">
            {laCuoi ? tr("Ôn cả bảng", "Tout réviser", "Review all") : tr("Nhóm tiếp", "Groupe suivant", "Next group")} <ArrowRight size={15} />
          </button>
        </div>
      </div>
    );
  }
  const traLoi = (x) => {
    if (chon) return;
    setChon(x);
    const dung = x === c.t;
    phat(dung ? "dung" : "sai");
    if (!dung) setSai((s) => [...s, c.t]);
  };
  return (
    <div className="rounded-2xl border border-solid border-line bg-surface2 p-4">
      <p className="m-0 text-xs font-extrabold uppercase tracking-wide text-soft">{tr("Bài nhỏ", "Mini-exercice", "Quick check")}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {c.xuoi ? (
          <>
            <NutNghe cau={c.t.am} />
            <span lang="fr" className="text-lg font-extrabold text-ink">{c.t.phap}</span>
            <span className="text-sm text-soft">{nhanCot.laNghia || !nhanCot.doi ? tr("nghĩa là gì?", "veut dire… ?", "means…?") : `→ ${nhanCot.doi}?`}</span>
          </>
        ) : (
          <>
            <span className="text-sm text-soft">{nhanCot.laNghia || !nhanCot.phap ? tr("Tiếng Pháp của", "En français :", "In French:") : `${nhanCot.phap}:`}</span>
            <span className="text-lg font-extrabold text-ink">« {c.t.nghia} »</span>
          </>
        )}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {c.pa.map((x) => {
          const laDung = x === c.t;
          const mau = !chon ? "border-line bg-surface text-ink hover:border-primary" : laDung ? "border-ok bg-ok-soft text-ok" : x === chon ? "border-danger bg-danger-soft text-danger" : "border-line bg-surface text-soft";
          return (
            <button key={x.phap + x.nghia} type="button" onClick={() => traLoi(x)} disabled={!!chon && !laDung && x !== chon}
              lang={c.xuoi ? undefined : "fr"}
              className={"flex cursor-pointer items-center gap-2 rounded-xl border border-solid px-3 py-2.5 text-left font-sans text-sm font-bold disabled:cursor-default " + mau}>
              {chon && laDung && <Check size={15} strokeWidth={3} className="shrink-0" />}
              <span>{c.xuoi ? x.nghia : x.phap}</span>
            </button>
          );
        })}
      </div>
      {chon && (
        <div className="mt-3 flex justify-end">
          <button type="button" autoFocus onClick={() => { if (!c.xuoi) docVaCho(c.t.am); setChon(null); setK((x) => x + 1); }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-extrabold text-on-primary hover:opacity-90">
            {tr("Tiếp", "Suivant", "Next")} <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
function BangTuongTac({ k }) {
  const [dang, setDang] = useState(null);   // "i:j" ô đang đọc
  const [chay, setChay] = useState(false);
  const [che, setChe] = useState(false);
  const [mo, setMo] = useState(() => new Set());
  const luot = React.useRef(0);
  useEffect(() => () => { luot.current++; dungDoc(); }, []);
  const hang = k.hang || [];
  const cot = k.cot || [];
  // Ô lẻ có thể nhận nhầm (« Xin chào (ban ngày) » không có chữ riêng tiếng Việt), nên xét theo CỘT:
  // cột có từ 60 % ô là tiếng Pháp thì mọi ô Pháp trong đó nghe được; cột khác chỉ nhận vế sau « : ».
  const tho = hang.map((h) => h.map(cauPhap));
  const soO = (j) => hang.filter((h) => typeof h[j] === "string" && h[j].trim()).length;
  const cotPhap = (j) => { const n = soO(j); return n > 0 && tho.filter((h) => h[j]).length / n >= 0.6; };
  const phap = tho.map((h, i) => h.map((c, j) => (!c ? null : cotPhap(j) ? c : (c !== String(hang[i][j]).trim() ? c : null))));
  // Cột tiếng Pháp chính: cột có nhiều ô tiếng Pháp nhất; « Nghe lần lượt » đọc cột này.
  const soCot = Math.max(0, ...hang.map((h) => h.length));
  const demCot = Array.from({ length: soCot }, (_, j) => phap.filter((h) => h[j]).length);
  const cotChinh = demCot.indexOf(Math.max(0, ...demCot));
  const dsTatCa = cotChinh >= 0 ? phap.map((h, i) => (h[cotChinh] ? [i, cotChinh, h[cotChinh]] : null)).filter(Boolean) : [];
  const cotNghia = new Set(cot.map((c, j) => (typeof c === "string" && /nghĩa|tiếng việt/i.test(c) ? j : -1)).filter((j) => j >= 0));

  /* Chia nhóm: MỌI bảng từ NHOM_TU_MIN dòng (10/12 chiều, chủ dự án: « chia ra thành các phần với tất cả
     bài tập còn lại, chưa thấy chia hết »; trước chỉ bảng có cột nghĩa). `doan` = [đầu, cuối) theo dòng gốc. */
  const chiaNhom = hang.length >= NHOM_TU_MIN;
  const soNhom = chiaNhom ? Math.ceil(hang.length / NHOM_TU) : 1;
  const doan = Array.from({ length: soNhom }, (_, g) => [Math.round((g * hang.length) / soNhom), Math.round(((g + 1) * hang.length) / soNhom)]);
  const [nhom, setNhom] = useState(0);
  const [caBang, setCaBang] = useState(false);
  const [daHoc, setDaHoc] = useState(() => new Set([0]));
  const [lamBai, setLamBai] = useState(false);   // đang làm bài nhỏ của nhóm hiện tại
  const [dau, cuoi] = !chiaNhom || caBang ? [0, hang.length] : doan[nhom];
  const trongNhom = (i) => i >= dau && i < cuoi;
  const dsDoc = dsTatCa.filter(([i]) => trongNhom(i));
  const coChe = cotNghia.size > 0 && dsDoc.length >= 3;
  /* Từ cho bài nhỏ: ô tiếng Pháp (cột chính) ghép với cột nghĩa; bảng không có cột nghĩa thì ghép với cột
     khác đầu tiên có chữ ở phần lớn dòng (quốc gia → quốc tịch, chức năng ↔ mẫu câu…). Không có thì không có bài. */
  const coChu = (j) => hang.filter((h) => String(h[j] ?? "").trim()).length >= hang.length * 0.6;
  const jNghia = [...cotNghia].find((j) => j !== cotChinh)
    ?? Array.from({ length: soCot }, (_, j) => j).find((j) => j !== cotChinh && coChu(j));
  const nhanCot = { phap: String(cot[cotChinh] ?? "").trim(), doi: String(cot[jNghia] ?? "").trim(), laNghia: cotNghia.has(jNghia) };
  const tuCua = (a, b) => (jNghia == null ? [] : dsTatCa.filter(([i]) => i >= a && i < b)
    .map(([i, , am]) => ({ phap: String(hang[i][cotChinh]).trim(), am, nghia: String(hang[i][jNghia] ?? "").trim() }))
    .filter((t) => t.phap && t.nghia));
  const tuTatCa = chiaNhom ? tuCua(0, hang.length) : [];
  const tuNhom = chiaNhom && !caBang ? tuCua(dau, cuoi) : [];
  const sangNhom = (g) => {
    luot.current++; dungDoc(); setChay(false); setDang(null); setLamBai(false);
    setChe(false); setMo(new Set()); setCaBang(false); setNhom(g);
    setDaHoc((s) => new Set(s).add(g));
  };

  const ngheLanLuot = async () => {
    if (chay) { luot.current++; dungDoc(); setChay(false); setDang(null); return; }
    const toi = ++luot.current;
    setChay(true);
    for (const [i, j, cau] of dsDoc) {
      if (luot.current !== toi) return;
      setDang(`${i}:${j}`);
      await docVaCho(cau);
      await new Promise((r) => setTimeout(r, 450));
    }
    if (luot.current === toi) { setChay(false); setDang(null); }
  };
  const nghe1 = (i, j, cau) => {
    luot.current++; setChay(false);
    setDang(`${i}:${j}`);
    const toi = luot.current;
    docVaCho(cau).then(() => { if (luot.current === toi) setDang(null); });
  };

  return (
    <div className="my-4">
      {k.tieuDe && <p className="m-0 mb-2 text-sm font-extrabold text-ink">{k.tieuDe}</p>}
      {chiaNhom && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5" role="tablist" aria-label={tr("Các nhóm từ", "Groupes de mots", "Word groups")}>
          {doan.map((_, g) => {
            const bat = !caBang && g === nhom;
            const xong = daHoc.has(g) && g !== nhom;
            return (
              <button key={g} type="button" role="tab" aria-selected={bat} onClick={() => sangNhom(g)}
                className={"inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid px-3 py-1.5 font-sans text-xs font-extrabold " + (bat ? "border-primary bg-primary text-on-primary" : xong ? "border-ok bg-ok-soft text-ok" : "border-line bg-surface text-soft hover:border-primary hover:text-primary")}>
                {xong && <Check size={12} strokeWidth={3} />}{tr(`Nhóm ${g + 1}`, `Groupe ${g + 1}`, `Group ${g + 1}`)}
              </button>
            );
          })}
          <button type="button" role="tab" aria-selected={caBang} onClick={() => { luot.current++; dungDoc(); setChay(false); setDang(null); setChe(false); setMo(new Set()); setLamBai(false); setCaBang(true); }}
            className={"inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid px-3 py-1.5 font-sans text-xs font-extrabold " + (caBang ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-soft hover:border-primary hover:text-primary")}>
            {tr("Ôn cả bảng", "Tout réviser", "Review all")}
          </button>
        </div>
      )}
      {lamBai && tuNhom.length >= 2 ? (
        <BaiNhoNhom key={`${nhom}`} nhom={tuNhom} tatCa={tuTatCa} nhanCot={nhanCot} laCuoi={nhom >= soNhom - 1}
          onXong={() => (nhom < soNhom - 1 ? sangNhom(nhom + 1) : (sangNhom(nhom), setCaBang(true)))} />
      ) : <>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        {dsDoc.length >= 2 && (
          <button type="button" onClick={ngheLanLuot} aria-pressed={chay}
            className={"inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 py-1.5 font-sans text-xs font-bold " + (chay ? "bg-primary text-on-primary" : "bg-primary-soft text-primary hover:bg-primary hover:text-on-primary")}>
            {chay ? <Square size={12} /> : <Play size={12} />} {chay ? tr("Dừng", "Arrêter", "Stop") : tr("Nghe lần lượt", "Tout écouter", "Play all")}
          </button>
        )}
        {coChe && (
          <button type="button" onClick={() => { setChe((v) => !v); setMo(new Set()); }} aria-pressed={che}
            className={"inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3 py-1.5 font-sans text-xs font-bold " + (che ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-ink hover:border-primary")}>
            {che ? <Eye size={13} /> : <EyeOff size={13} />} {che ? tr("Hiện nghĩa", "Afficher le sens", "Show meaning") : tr("Che nghĩa để tự kiểm tra", "Masquer le sens", "Hide meaning")}
          </button>
        )}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-solid border-line">
        <table className="w-full border-collapse text-sm">
          {cot.some(Boolean) && (
            <thead><tr>{cot.map((c, i) => <th key={i} className="border-0 border-b border-solid border-line bg-surface2 px-3 py-2 text-left font-bold text-ink">{c}</th>)}</tr></thead>
          )}
          <tbody>
            {hang.map((h, i) => {
              if (!trongNhom(i)) return null;
              const dongDang = dang?.startsWith(`${i}:`);
              return (
                <tr key={i} className={"align-top transition-colors duration-200 " + (dongDang ? "bg-primary-soft/60" : "")}>
                  {h.map((o, j) => {
                    const cau = phap[i][j];
                    const khoa = `${i}:${j}`;
                    const bi = che && cotNghia.has(j) && !mo.has(khoa);
                    const td = "border-0 border-b border-solid border-line px-3 py-2 text-ink last:border-b-0";
                    if (bi) return (
                      <td key={j} className={td}>
                        <button type="button" onClick={() => setMo((s) => new Set(s).add(khoa))} aria-label={tr("Lật xem nghĩa", "Voir le sens", "Reveal meaning")}
                          className="w-full cursor-pointer rounded-lg border border-dashed border-line bg-surface2 px-2 py-1 text-left font-sans text-xs font-bold text-soft hover:border-primary hover:text-primary">
                          {tr("Bấm để xem", "Toucher pour voir", "Tap to reveal")}
                        </button>
                      </td>
                    );
                    if (!cau) return <td key={j} className={td}>{o}</td>;
                    const laCaO = cau === String(o).trim();
                    return (
                      <td key={j} className={td}>
                        {laCaO ? (
                          <button type="button" onClick={() => nghe1(i, j, cau)} title={tr("Nghe", "Écouter", "Listen")}
                            className={"group inline-flex cursor-pointer items-start gap-1.5 rounded-lg border-0 bg-transparent p-0 text-left font-sans text-sm " + (dang === khoa ? "font-bold text-primary" : "text-ink hover:text-primary")}>
                            <span className={"mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded-full " + (dang === khoa ? "bg-primary text-on-primary" : "bg-primary-soft text-primary group-hover:bg-primary group-hover:text-on-primary")}><Volume2 size={11} /></span>
                            <span lang="fr">{o}</span>
                          </button>
                        ) : (
                          <>{o}<NutNghe cau={cau} /></>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {chiaNhom && !caBang && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <p className="m-0 mr-auto text-xs font-semibold text-soft">{tuNhom.length >= 2 ? tr("Nghe, đọc theo, rồi làm bài nhỏ để nhớ nhóm này.", "Écoutez, répétez, puis faites le mini-exercice.", "Listen, repeat, then do the quick check.") : tr("Đọc kỹ nhóm này rồi sang nhóm sau.", "Lisez bien ce groupe avant de continuer.", "Read this group carefully before moving on.")}</p>
          {tuNhom.length >= 2 ? (
            <button type="button" onClick={() => { luot.current++; dungDoc(); setChay(false); setDang(null); setLamBai(true); }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-extrabold text-on-primary hover:opacity-90">
              {tr("Làm bài nhỏ", "Mini-exercice", "Quick check")} <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" onClick={() => (nhom < soNhom - 1 ? sangNhom(nhom + 1) : (sangNhom(nhom), setCaBang(true)))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-extrabold text-on-primary hover:opacity-90">
              {nhom < soNhom - 1 ? tr("Nhóm tiếp", "Groupe suivant", "Next group") : tr("Ôn cả bảng", "Tout réviser", "Review all")} <ArrowRight size={15} />
            </button>
          )}
        </div>
      )}
      </>}
    </div>
  );
}

function KhoiChuCai() {
  return (
    <div className="my-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
      {CHU_CAI.map(([chu, ten, ipa, vd]) => (
        <button key={chu} type="button" onClick={() => { phat("bam"); phatAm(`chu-${chu}`); }}
          className="group flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl border border-solid border-line bg-surface p-2.5 font-sans transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md">
          <span className="text-2xl font-extrabold text-ink">{chu}<span className="text-lg text-soft">{chu.toLowerCase()}</span></span>
          <span lang="fr" className="text-xs font-bold text-primary">{ten}</span>
          <span className="text-[11px] text-soft">{ipa}</span>
          <span lang="fr" className="inline-flex items-center gap-1 text-[11px] italic text-soft"><Volume2 size={11} className="opacity-60 group-hover:opacity-100" />{vd}</span>
        </button>
      ))}
    </div>
  );
}

function KhoiDau() {
  return <KhoiBang k={{ tieuDe: tr("5 loại dấu", "Les 5 accents", "The 5 accents"), cot: [tr("Dấu", "Accent", "Accent"), tr("Tên", "Nom", "Name"), tr("Cách dùng", "Usage", "Use"), tr("Ví dụ", "Exemples", "Examples")], hang: DAU.map(([a, b, c, d]) => [<strong key="a" className="text-lg">{a}</strong>, b, c, <em key="d" lang="fr">{d}</em>]) }} />;
}

function KhoiIpa() {
  return (
    <div className="my-4 grid gap-4">
      {IPA.map((n, i) => (
        <div key={n.nhom}>
          <p className="m-0 mb-2 text-sm font-extrabold text-ink">{n.nhom}</p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {n.ds.map(([ky, vd, meo], j) => (
              <button key={ky} type="button" onClick={() => { phat("bam"); phatAm(`ipa-${i}-${j}`); }}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-solid border-line bg-surface px-3 py-2 text-left font-sans transition-colors hover:border-primary">
                <span className="w-12 shrink-0 text-lg font-extrabold text-primary">{ky}</span>
                <span className="min-w-0 flex-1">
                  <span lang="fr" className="inline-flex items-center gap-1 text-sm font-bold text-ink"><Volume2 size={12} className="text-soft" />{vd}</span>
                  <span className="block text-xs text-soft">{meo}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* Luyện nói trong bài phát âm A0 (25/10). Câu và audio mẫu ở bảng cau_luyen (161, nạp bởi
   scripts/nghe-noi/nap-a0.mjs); chấm bằng cham-phat-am qua đúng component PhatAm của
   « Nghe & Nói » (máy chép lại, tô từ nghe sai, mẹo chữa). Cần đăng nhập để chấm. */
function KhoiLuyenNoi({ k }) {
  const [ds, setDs] = useState(null);
  const [chon, setChon] = useState(0);
  const [dangNhap, setDangNhap] = useState(null);
  const [xong, setXong] = useState({});
  useEffect(() => {
    let con = true;
    supabase.from("cau_luyen").select("id, ma, cau, nghia, meo, audio_url").in("ma", k.ds.map((x) => x.ma))
      .then(({ data }) => { if (con) setDs(Array.isArray(data) ? k.ds.map((x) => data.find((d) => d.ma === x.ma)).filter(Boolean) : []); });
    supabase.auth.getSession().then(({ data }) => { if (con) setDangNhap(!!data?.session); });
    return () => { con = false; };
  }, [k]);
  const cau = ds?.[chon];
  return (
    <div className="mt-5 rounded-2xl border-2 border-solid border-rose-200 bg-rose-50/60 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
      <p className="m-0 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-300"><Mic size={14} /> {tr("Luyện nói", "À vous de parler", "Speaking practice")}</p>
      <p className="m-0 mt-1 text-sm text-soft">{tr("Nghe mẫu, bấm ghi âm và đọc. Máy chép lại những gì nó nghe được, từ đỏ là chỗ cần sửa.", "Écoutez, enregistrez-vous : la machine transcrit, les mots en rouge sont à corriger.", "Listen, record yourself: red words need fixing.")}</p>
      {ds === null ? <p className="m-0 mt-3 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p> : !ds.length ? null : (
        <>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ds.map((c, i) => (
              <button key={c.id} type="button" onClick={() => setChon(i)}
                className={"cursor-pointer rounded-xl border-2 border-solid px-3 py-1.5 font-sans text-sm font-bold transition-colors " + (i === chon ? "border-rose-500 bg-rose-500 text-white" : "border-line bg-surface text-ink hover:border-rose-300")}>
                <span lang="fr">{c.cau}</span>{xong[c.id] != null && <span className="ml-1">{xong[c.id] >= 0.9 ? "✓" : "·"}</span>}
              </button>
            ))}
          </div>
          {cau && (
            <div className="mt-4 rounded-2xl bg-surface p-4">
              <p lang="fr" className="m-0 text-2xl font-extrabold text-ink">{cau.cau}</p>
              <p className="m-0 mt-0.5 text-sm text-soft">{cau.nghia}</p>
              <div className="mt-3">
                {dangNhap === false ? (
                  <>
                    {cau.audio_url && <audio controls src={cau.audio_url} className="w-full" />}
                    <p className="m-0 mt-2 text-sm font-semibold text-primary">{tr("Đăng nhập để ghi âm và được chữa phát âm.", "Connectez-vous pour être corrigé.", "Sign in to record and get feedback.")}</p>
                  </>
                ) : <PhatAm key={cau.id} cau={cau} onXong={(d) => setXong((x) => ({ ...x, [cau.id]: d }))} />}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function Khoi({ k }) {
  if (k.loai === "doan") return <div className="mcf-bai-hoc text-[15px] leading-relaxed text-ink [&_h3]:m-0 [&_h3]:mb-1 [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-extrabold [&_p]:m-0 [&_p]:mb-2" dangerouslySetInnerHTML={{ __html: k.html }} />;
  if (k.loai === "bang") return <KhoiBang k={k} />;
  if (k.loai === "luyenNoi") return <KhoiLuyenNoi k={k} />;
  if (k.loai === "chuCai") return <KhoiChuCai />;
  if (k.loai === "dau") return <KhoiDau />;
  if (k.loai === "ipa") return <KhoiIpa />;
  if (k.loai === "vidu") return (
    <>
    {k.nhan && <p className="m-0 mt-5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ok"><Volume2 size={14} /> {tr("Ví dụ", "Exemples", "Examples")}</p>}
    <ul className={"grid list-none gap-1.5 p-0 " + (k.nhan ? "mb-2 mt-2" : "my-4")}>
      {k.ds.map(([fr, vi], i) => (
        <li key={i} className={"rounded-xl px-4 py-2.5 text-sm " + (k.nhan ? "border-0 border-l-4 border-solid border-ok bg-ok-soft/60" : "bg-surface2")}><span lang="fr" className="font-bold text-ink">{fr}</span><NutNghe cau={fr} /> <span className="text-soft">· {vi}</span></li>
      ))}
    </ul>
    </>
  );
  if (k.loai === "luuY") return (
    <div className="my-4 rounded-2xl bg-primary-soft p-4">
      <p className="m-0 mb-1.5 flex items-center gap-1.5 text-sm font-extrabold text-primary"><Lightbulb size={15} /> {tr("Ghi nhớ", "À retenir", "Remember")}</p>
      <ul className="m-0 grid gap-1 pl-5 text-sm text-ink">{k.ds.map((x, i) => <li key={i} dangerouslySetInnerHTML={{ __html: x }} />)}</ul>
    </div>
  );
  if (k.loai === "loi") return (
    <div className="my-4 rounded-2xl border border-solid border-danger/30 bg-danger-soft p-4">
      <p className="m-0 mb-2 flex items-center gap-1.5 text-sm font-extrabold text-danger"><AlertTriangle size={15} /> {tr("Lỗi người Việt hay mắc", "Erreurs fréquentes", "Common mistakes")}</p>
      <ul className="m-0 grid list-none gap-2 p-0">
        {k.ds.map(([sai, dung, vi], i) => (
          <li key={i} className="text-sm">
            <span lang="fr" className="text-danger line-through">{sai}</span> → <span lang="fr" className="font-bold text-ok">{dung}</span><NutNghe cau={dung} />
            <span className="block text-xs text-soft">{vi}</span>
          </li>
        ))}
      </ul>
    </div>
  );
  return null;
}

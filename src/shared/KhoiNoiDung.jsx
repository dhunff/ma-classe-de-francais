import React, { useEffect, useState } from "react";
import { Volume2, AlertTriangle, Lightbulb, Mic } from "lucide-react";
import { PhatAm } from "../screens/student/NgheNoi.jsx";
import { supabase } from "../storageShim.js";
import { tr } from "./i18n.jsx";
import { phat } from "./amThanh.js";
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


/* ─────────── Các khối lý thuyết ─────────── */
export function KhoiBang({ k }) {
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

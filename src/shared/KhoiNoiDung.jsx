import React, { useEffect, useState } from "react";
import { Volume2, AlertTriangle, Lightbulb, Mic, Play, Square, EyeOff, Eye, ArrowRight, Check } from "lucide-react";
import { PhatAm } from "../screens/student/NgheNoi.jsx";
import { supabase } from "../storageShim.js";
import { tr } from "./i18n.jsx";
import { phat } from "./amThanh.js";
import { CHU_CAI, DAU, IPA } from "../content/nguPhap/nhapMon.js";
import AM from "../content/nguPhap/amThanh.json";
import { NutNghe, phatUrl, docVaCho, dungDoc } from "./docCau.jsx";
import { cauPhap, chiaDoan, phanTichBang, tachGop } from "./baiNho/phanTichBang.js";
import BaiNho from "./baiNho/BaiNho.jsx";

export { NutNghe, phatUrl, cauPhap };

/* Khối nội dung đọc dùng chung (tách khỏi NguPhap.jsx 08/12/2026): « Học ngữ pháp » và
 * « Giáo trình » (screens/giaoTrinh) dựng cùng một kiểu khối, nên chỉ có MỘT chỗ để sửa.
 * Khối riêng của giáo trình (hội thoại, audio, hình, mẫu câu) nằm ở screens/giaoTrinh/KhoiGiaoTrinh.jsx. */

const phatAm = (khoa) => phatUrl(AM[khoa]);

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
 * NHOM_TU_MIN dòng có tiếng Pháp trở lên chia thành nhóm khoảng NHOM_TU dòng, mỗi nhóm tối đa TU_TOI_DA từ
 * (`chiaDoan` ở baiNho/phanTichBang.js; bảng ô gộp, chia động từ có nhiều từ mỗi dòng). Mỗi lần chỉ hiện
 * một nhóm; nghe, che nghĩa áp cho nhóm đang học; « Nhóm tiếp » sang nhóm sau, học hết thì « Ôn cả bảng ».
 * Nhãn nhóm chỉ là « Nhóm 1, 2… », không hiện số từ (luật không tự thêm số đếm). */

/* Bài nhỏ (10/12): từ một dạng trắc nghiệm thành chuỗi nhiều hoạt động khác dạng, ở shared/baiNho/
 * (BaiNho.jsx chạy lượt, chonDang.js chọn dạng, phanTichBang.js rút từ khỏi bảng). Áp cho MỌI bảng có
 * cột tiếng Pháp ghép được với cột nghĩa/cột đối: bảng chia nhóm có bài sau mỗi nhóm + « Ôn tập tổng hợp »
 * ở « Ôn cả bảng »; bảng 3 đến 8 dòng (không chia nhóm) có nút « Làm bài nhỏ » dưới bảng. */
const TU_TOI_THIEU_BANG_NGAN = 3;

/* Màu nhãn ngữ cảnh theo nghĩa của chữ (quét mắt nhanh): lịch sự / mọi tình huống xanh dương, thân mật xanh lá,
   buổi tối / ban đêm cam; còn lại trung tính. Chỉ đổi MÀU, chữ trong nhãn là nguyên văn của bảng. */
function mauNhan(t) {
  const s = String(t).toLowerCase();
  if (/thân|bạn bè|gia đình|tin nhắn|suồng/.test(s)) return "bg-ok-soft text-ok";
  if (/tối|đêm|ngủ|\d+\s*giờ/.test(s)) return "bg-warn-soft text-ink";
  if (/lịch sự|trang trọng|mọi tình huống|ban ngày|vous/.test(s)) return "bg-primary-soft text-primary";
  return "bg-surface2 text-ink";
}

function TheTu({ h, i, pt, dang, nghe1, che, onLat }) {
  const { cotChinh, jNghia, phap } = pt;
  const goc = String(h[cotChinh] ?? "").trim();
  const cau = phap[i][cotChinh];
  const gop = cau && cau !== goc ? tachGop(goc) : null;
  const tu = gop && gop.phap === cau ? gop.phap : goc;
  const nghia = [String(h[jNghia] ?? "").trim(), gop && gop.phap === cau ? gop.nghia : ""].filter(Boolean).join(" · ");
  const dongDang = dang?.startsWith(`${i}:`);
  const phu = h.map((o, j) => [o, j]).filter(([o, j]) => j !== cotChinh && j !== jNghia && String(o ?? "").trim());
  return (
    <li className={"flex flex-col gap-2 rounded-2xl border border-solid p-3.5 transition-colors duration-200 " + (dongDang ? "border-primary bg-primary-soft/40" : "border-line bg-surface")}>
      <div className="flex items-start gap-2.5">
        {cau ? (
          <button type="button" onClick={() => nghe1(i, cotChinh, cau)} title={tr("Nghe", "Écouter", "Listen")} aria-label={tr("Nghe", "Écouter", "Listen")}
            className={"grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 transition-colors " + (dang === `${i}:${cotChinh}` ? "bg-primary text-on-primary" : "bg-primary-soft text-primary hover:bg-primary hover:text-on-primary")}>
            <Volume2 size={16} />
          </button>
        ) : <span className="h-9 w-9 shrink-0" />}
        <div className="min-w-0 flex-1">
          <p lang="fr" className="m-0 text-base font-extrabold leading-snug text-ink">{tu}</p>
          {nghia && (che ? (
            <button type="button" onClick={onLat} aria-label={tr("Lật xem nghĩa", "Voir le sens", "Reveal meaning")}
              className="relative mt-1 block cursor-pointer overflow-hidden rounded-lg border border-dashed border-line bg-surface2 px-2 py-0.5 text-left font-sans text-sm hover:border-primary">
              <span aria-hidden className="select-none text-soft blur-sm">{nghia}</span>
              <span className="absolute inset-0 grid place-items-center text-xs font-bold text-soft">{tr("Bấm để xem", "Toucher pour voir", "Tap to reveal")}</span>
            </button>
          ) : <p className="m-0 mt-0.5 text-sm text-soft">{nghia}</p>)}
        </div>
      </div>
      {phu.map(([o, j]) => {
        const t = String(o).trim();
        const vd = phap[i][j];
        const m = t.match(/^(.+?):\s+(.+)$/);
        if (vd) {
          const nhan = m && t.endsWith(vd) ? m[1] : null;
          return (
            <div key={j} className="flex flex-wrap items-center gap-2">
              {nhan && <span className={"rounded-full px-2.5 py-0.5 text-xs font-bold " + mauNhan(nhan)}>{nhan}</span>}
              <button type="button" onClick={() => nghe1(i, j, vd)} title={tr("Nghe câu", "Écouter la phrase", "Play sentence")}
                className={"group inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-xl border-0 px-3 py-1.5 text-left font-sans text-sm " + (dang === `${i}:${j}` ? "bg-primary-soft text-primary" : "bg-surface2 text-ink hover:text-primary")}>
                <Volume2 size={13} className="shrink-0 text-primary" /><span lang="fr" className="italic">{vd}</span>
              </button>
            </div>
          );
        }
        return t.length <= 48
          ? <span key={j} className={"self-start rounded-full px-2.5 py-0.5 text-xs font-bold " + mauNhan(t)}>{t}</span>
          : <p key={j} className="m-0 text-xs text-soft">{t}</p>;
      })}
    </li>
  );
}
function BangTuongTac({ k }) {
  const [dang, setDang] = useState(null);   // "i:j" ô đang đọc
  const [chay, setChay] = useState(false);
  const [che, setChe] = useState(false);
  const [mo, setMo] = useState(() => new Set());
  const luot = React.useRef(0);
  useEffect(() => () => { luot.current++; dungDoc(); }, []);
  const pt = React.useMemo(() => phanTichBang(k), [k]);
  const { hang, cot, phap, dsTatCa, cotNghia, nhanCot, tuGoc, xep } = pt;
  /* Bảng TỪ (cột đầu tiếng Pháp + một cột nghĩa, tối đa 4 cột) dựng thành THẺ (11/12, chủ dự án: « nâng cấp từ bảng
     thô sang thẻ từ vựng trực quan »): từ to đậm kèm loa, nghĩa nhạt bên dưới (che nghĩa = khung mờ bấm để lật),
     cột phụ thành nhãn màu, câu ví dụ tiếng Pháp trong cột phụ thành hộp ví dụ có loa riêng. Bảng chia động từ,
     bảng lịch, bảng nhiều cột vẫn là bảng. */
  const dangThe = !pt.chiaDongTu && !pt.lich && pt.cotChinh === 0 && pt.jNghia != null && nhanCot.laNghia && cot.length >= 2 && cot.length <= 4;

  /* Chia nhóm: MỌI bảng từ NHOM_TU_MIN dòng (10/12 chiều, chủ dự án: « chia ra thành các phần với tất cả
     bài tập còn lại, chưa thấy chia hết »; trước chỉ bảng có cột nghĩa). `doan` = [đầu, cuối) theo dòng gốc. */
  // `chiaDoan` chia theo dòng, và thêm nhóm khi một dòng có nhiều từ (ô gộp, chia động từ…): mỗi nhóm ≤ TU_TOI_DA từ.
  const doanChia = React.useMemo(() => chiaDoan(hang.length, tuGoc), [hang.length, tuGoc]);
  const chiaNhom = !!doanChia;
  const doan = doanChia || [[0, hang.length]];
  const soNhom = doan.length;
  const [nhom, setNhom] = useState(0);
  const [caBang, setCaBang] = useState(false);
  const [daHoc, setDaHoc] = useState(() => new Set([0]));
  const [lamBai, setLamBai] = useState(false);   // false | "nhom" | "tongHop" | "bang"
  const [dau, cuoi] = !chiaNhom || caBang ? [0, hang.length] : doan[nhom];
  const trongNhom = (i) => i >= dau && i < cuoi;
  const dsDoc = dsTatCa.filter(([i]) => trongNhom(i));
  const coChe = cotNghia.size > 0 && dsDoc.length >= 3;
  const tuCua = (a, b) => tuGoc.filter((t) => t.dong >= a && t.dong < b);
  const tuTatCa = tuGoc;
  const tuNhom = chiaNhom && !caBang ? tuCua(dau, cuoi) : [];
  /* Bài đang làm: "nhom" (sau mỗi nhóm), "tongHop" (Ôn cả bảng của bảng chia nhóm), "bang" (bảng ngắn). */
  const tuBai = lamBai === "nhom" ? tuNhom : lamBai ? tuTatCa : [];
  const coBaiNgan = !chiaNhom && tuTatCa.length >= TU_TOI_THIEU_BANG_NGAN;
  const moBai = (loai) => { luot.current++; dungDoc(); setChay(false); setDang(null); setLamBai(loai); };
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
      {lamBai && tuBai.length >= 2 ? (
        <BaiNho key={`${lamBai}-${nhom}`} nhom={tuBai} tatCa={tuTatCa} nhanCot={nhanCot} xep={xep} onThoat={() => setLamBai(false)}
          nhanTiep={lamBai !== "nhom" ? tr("Về bảng", "Retour au tableau", "Back to the table") : nhom >= soNhom - 1 ? tr("Ôn cả bảng", "Tout réviser", "Review all") : tr("Nhóm tiếp", "Groupe suivant", "Next group")}
          onXong={() => (lamBai !== "nhom" ? setLamBai(false) : nhom < soNhom - 1 ? sangNhom(nhom + 1) : (sangNhom(nhom), setCaBang(true)))} />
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
      {dangThe ? (
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {hang.map((h, i) => trongNhom(i) && (
            <TheTu key={i} h={h} i={i} pt={pt} dang={dang} nghe1={nghe1}
              che={che && !mo.has(`${i}:${pt.jNghia}`)} onLat={() => setMo((s) => new Set(s).add(`${i}:${pt.jNghia}`))} />
          ))}
        </ul>
      ) : (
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
                    const chuO = String(o).trim();
                    // Nút nghe dùng chung: cả ô tiếng Pháp, hoặc vế tiếng Pháp của ô gộp.
                    const nutNghe = (chu) => (
                      <button type="button" onClick={() => nghe1(i, j, cau)} title={tr("Nghe", "Écouter", "Listen")}
                        className={"group inline-flex cursor-pointer items-start gap-1.5 rounded-lg border-0 bg-transparent p-0 text-left font-sans text-sm " + (dang === khoa ? "font-bold text-primary" : "text-ink hover:text-primary")}>
                        <span className={"mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded-full " + (dang === khoa ? "bg-primary text-on-primary" : "bg-primary-soft text-primary group-hover:bg-primary group-hover:text-on-primary")}><Volume2 size={11} /></span>
                        <span lang="fr">{chu}</span>
                      </button>
                    );
                    if (cau === chuO) return <td key={j} className={td}>{nutNghe(o)}</td>;
                    // Ô gộp « se réveiller: thức giấc », « vent (gió) »: nút nghe ở NGAY vế tiếng Pháp,
                    // nghĩa chữ nhạt phía sau (trước đây nút nằm sau cả ô, sau phần tiếng Việt).
                    const gop = tachGop(chuO);
                    if (gop && gop.phap === cau) {
                      const haiCham = /^(.+?):\s+(.+)$/.test(chuO);
                      return (
                        <td key={j} className={td}>
                          {nutNghe(gop.phap)}
                          <span className="text-soft">{haiCham ? `: ${gop.nghia}` : ` (${gop.nghia})`}</span>
                        </td>
                      );
                    }
                    return <td key={j} className={td}>{o}<NutNghe cau={cau} /></td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      )}
      {chiaNhom && !caBang && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <p className="m-0 mr-auto text-xs font-semibold text-soft">{tuNhom.length >= 2 ? tr("Nghe, đọc theo, rồi làm bài nhỏ để nhớ nhóm này.", "Écoutez, répétez, puis faites le mini-exercice.", "Listen, repeat, then do the quick check.") : tr("Đọc kỹ nhóm này rồi sang nhóm sau.", "Lisez bien ce groupe avant de continuer.", "Read this group carefully before moving on.")}</p>
          {tuNhom.length >= 2 ? (
            <button type="button" onClick={() => moBai("nhom")}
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
      {((chiaNhom && caBang && tuTatCa.length >= 2) || coBaiNgan) && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <p className="m-0 mr-auto text-xs font-semibold text-soft">{chiaNhom
            ? tr("Ôn lại từ của mọi nhóm trong một lượt bài nhỏ.", "Révisez les mots de tous les groupes en un mini-exercice.", "Review the words of every group in one quick check.")
            : tr("Nghe, đọc theo, rồi làm bài nhỏ để nhớ bảng này.", "Écoutez, répétez, puis faites le mini-exercice.", "Listen, repeat, then do the quick check.")}</p>
          <button type="button" onClick={() => moBai(chiaNhom ? "tongHop" : "bang")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-extrabold text-on-primary hover:opacity-90">
            {chiaNhom ? tr("Ôn tập tổng hợp", "Révision générale", "Mixed review") : tr("Làm bài nhỏ", "Mini-exercice", "Quick check")} <ArrowRight size={15} />
          </button>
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

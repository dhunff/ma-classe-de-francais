import React, { useEffect, useState } from "react";
import { Volume2, AlertTriangle, Lightbulb, Mic, Play, Square, EyeOff, Eye, ArrowRight, Check } from "lucide-react";
import { PhatAm } from "../screens/student/NgheNoi.jsx";
import { supabase } from "../storageShim.js";
import { tr } from "./i18n.jsx";
import { phat } from "./amThanh.js";
import { CHU_CAI, DAU, IPA } from "../content/nguPhap/nhapMon.js";
import AM from "../content/nguPhap/amThanh.json";
import { NutNghe, phatUrl, docVaCho, dungDoc } from "./docCau.jsx";
import { moiDongMotThe } from "./baiNho/ghepAnh.js";
import { cauPhap, chiaDoan, phanTichBang, tachGop } from "./baiNho/phanTichBang.js";
import { laBangChuCai, PHIEN_AM_CHU } from "./baiNho/chuCai.js";
import BaiNho from "./baiNho/BaiNho.jsx";
import { mauNhan } from "./baiNho/chung.jsx";
import { NutLoa, ThanhNhom, TheSo, lopThe, treThe } from "./hocBang.jsx";

export { NutNghe, phatUrl, cauPhap };

/* Khối nội dung đọc dùng chung (tách khỏi NguPhap.jsx 08/12/2026): « Học ngữ pháp » và
 * « Giáo trình » (screens/giaoTrinh) dựng cùng một kiểu khối, nên chỉ có MỘT chỗ để sửa.
 * Khối riêng của giáo trình (hội thoại, audio, hình, mẫu câu) nằm ở screens/giaoTrinh/KhoiGiaoTrinh.jsx. */

const phatAm = (khoa) => phatUrl(AM[khoa]);

/* ─────────── Các khối lý thuyết ─────────── */
export function KhoiBang({ k, tuongTac = false, tuVung = false, anh }) {
  if (tuongTac) return <BangTuongTac k={k} tuVung={tuVung} anh={anh} />;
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

/* Ảnh thật nằm trên đầu thẻ từ (01/01/2027); thẻ có ảnh cao hai hàng để thẻ chữ xếp khít bên cạnh. Hai ảnh thì đứng cạnh nhau; ảnh chỉ đúng một phần của thẻ thì ghi từ của nó. */
function AnhTrenThe({ ds }) {
  if (!ds?.length) return null;
  return (
    <div className={"-mx-3.5 -mt-3.5 mb-1 grid gap-0.5 overflow-hidden rounded-t-2xl " + (ds.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
      {ds.map((a) => (
        <div key={a.src} className="relative min-w-0 bg-surface2">
          <img src={a.src} alt={a.tu} width={a.rong} height={a.cao} loading="lazy" className={"block h-auto w-full object-cover " + (ds.length > 1 ? "aspect-[3/4]" : "aspect-[3/2]")} />
          {a.ghiTu && <span lang="fr" className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-0.75rem)] rounded-lg bg-black/70 px-2 py-0.5 text-xs font-bold text-white">{a.tu}</span>}
        </div>
      ))}
    </div>
  );
}

function TheTu({ h, i, x = 0, pt, dang, nghe1, che, onLat, anh }) {
  const { cotChinh, jNghia, phap } = pt;
  const goc = String(h[cotChinh] ?? "").trim();
  const cau = phap[i][cotChinh];
  const gop = cau && cau !== goc ? tachGop(goc) : null;
  const tu = gop && gop.phap === cau ? gop.phap : goc;
  const nghia = [String(h[jNghia] ?? "").trim(), gop && gop.phap === cau ? gop.nghia : ""].filter(Boolean).join(" · ");
  const dongDang = dang?.startsWith(`${i}:`);
  const phu = h.map((o, j) => [o, j]).filter(([o, j]) => j !== cotChinh && j !== jNghia && String(o ?? "").trim());
  /* Bảng không theo khuôn « Từ | Nghĩa | Ví dụ » (12/12: quốc gia, giờ, cửa hàng, dấu…): mỗi ô phụ và ô đối
     mang tên cột làm nhãn nhỏ, vì không có tên cột thì « le vietnamien » hay « 7 h 00 » không biết là gì. */
  const coNhanCot = cotChinh !== 0 || !pt.nhanCot.laNghia;
  const tenCot = (j) => String(pt.cot[j] ?? "").trim();
  const nghiaPhap = coNhanCot && jNghia != null ? phap[i][jNghia] : null;
  return (
    <li className={lopThe(dongDang) + " flex flex-col gap-2 p-3.5" + (anh ? " row-span-2" : "")} style={treThe(x)}>
      <AnhTrenThe ds={anh} />
      <div className="flex items-start gap-2.5">
        {cau ? <NutLoa dang={dang === `${i}:${cotChinh}`} onClick={() => nghe1(i, cotChinh, cau)} />
          : <span className="h-9 w-9 shrink-0" />}
        <div className="min-w-0 flex-1">
          <p lang="fr" className="m-0 text-base font-extrabold leading-snug text-ink">{tu}</p>
          {nghia && (che ? (
            <button type="button" onClick={onLat} aria-label={tr("Lật xem nghĩa", "Voir le sens", "Reveal meaning")}
              className="relative mt-1 block cursor-pointer overflow-hidden rounded-lg border border-dashed border-line bg-surface2 px-2 py-0.5 text-left font-sans text-sm hover:border-primary">
              <span aria-hidden className="select-none text-soft blur-sm">{nghia}</span>
              <span className="absolute inset-0 grid place-items-center text-xs font-bold text-soft">{tr("Bấm để xem", "Toucher pour voir", "Tap to reveal")}</span>
            </button>
          ) : coNhanCot ? (
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-soft">{tenCot(jNghia)}</span>
              {nghiaPhap ? (
                <button type="button" onClick={() => nghe1(i, jNghia, nghiaPhap)}
                  className={"inline-flex cursor-pointer items-start gap-1 rounded-lg border-0 px-2 py-0.5 text-left font-sans text-sm font-semibold " + (dang === `${i}:${jNghia}` ? "bg-primary-soft text-primary" : "bg-surface2 text-ink hover:text-primary")}>
                  <Volume2 size={12} className="text-primary" /><span lang="fr">{nghia}</span>
                </button>
              ) : <span className="text-sm text-ink">{nghia}</span>}
            </div>
          ) : <p className="m-0 mt-0.5 text-sm text-soft">{nghia}</p>)}
        </div>
      </div>
      {phu.map(([o, j]) => {
        const t = String(o).trim();
        const vd = phap[i][j];
        const m = t.match(/^(.+?):\s+(.+)$/);
        if (vd) {
          const nhan = m && t.endsWith(vd) ? m[1] : coNhanCot ? tenCot(j) : null;
          return (
            <div key={j} className="flex flex-wrap items-center gap-2">
              {nhan && <span className={coNhanCot ? "text-[11px] font-bold uppercase tracking-wide text-soft" : "rounded-full px-2.5 py-0.5 text-xs font-bold " + mauNhan(nhan)}>{nhan}</span>}
              <button type="button" onClick={() => nghe1(i, j, vd)} title={tr("Nghe câu", "Écouter la phrase", "Play sentence")}
                className={"group inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-xl border-0 px-3 py-1.5 text-left font-sans text-sm " + (dang === `${i}:${j}` ? "bg-primary-soft text-primary" : "bg-surface2 text-ink hover:text-primary")}>
                <Volume2 size={13} className="shrink-0 text-primary" /><span lang="fr" className="italic">{vd}</span>
              </button>
            </div>
          );
        }
        // Ô liệt kê « grand(e) cao • petit(e) thấp • … »: mỗi mục một nhãn, khỏi thành một khối chữ dày.
        if (/\s•\s/.test(t)) return (
          <div key={j}>
            {coNhanCot && <p className="m-0 mb-1 text-[11px] font-bold uppercase tracking-wide text-soft">{tenCot(j)}</p>}
            <div className="flex flex-wrap gap-1">
              {t.split(/\s*•\s*/).filter(Boolean).map((m2, z) => <span key={z} className="rounded-lg bg-surface2 px-2 py-0.5 text-[13px] text-ink">{m2}</span>)}
            </div>
          </div>
        );
        if (coNhanCot) return (
          <p key={j} className="m-0 text-sm text-ink"><span className="mr-1.5 text-[11px] font-bold uppercase tracking-wide text-soft">{tenCot(j)}</span>{t}</p>
        );
        return t.length <= 48
          ? <span key={j} className={"self-start rounded-full px-2.5 py-0.5 text-xs font-bold " + mauNhan(t)}>{t}</span>
          : <p key={j} className="m-0 text-xs text-soft">{t}</p>;
      })}
    </li>
  );
}
/* Thẻ MỘT NHÓM TỪ (23/12, chủ dự án: « nghĩa tiếng Việt cứ nối liền »): bảng có ô danh mục (tachDanhMuc).
   Tên nhóm là tiêu đề, mỗi từ một dòng bấm nghe được, chữ Pháp và nghĩa ở HAI CỘT thẳng hàng, câu mẫu
   nằm cuối thẻ. « Che nghĩa » che từng từ, bấm là mở. */
function TheNhomTu({ h, i, x, rong = false, jTu, muc, pt, dang, nghe1, che, mo, onLat }) {
  const { cotChinh, jNghia, phap } = pt;
  const cau = cotChinh !== jTu ? phap[i][cotChinh] : null;
  return (
    <li className={lopThe(dang?.startsWith(`${i}:`)) + " mb-3 break-inside-avoid overflow-hidden"} style={treThe(x)}>
      <h4 className="m-0 px-4 pb-1.5 pt-3.5 text-base font-extrabold leading-snug text-ink">{String(h[jNghia] ?? "")}</h4>
      <ul className={"m-0 list-none px-2 pb-2 " + (rong ? "gap-6 sm:columns-2" : "")}>
        {muc.map((m, z) => {
          const khoa = `${i}:w${z}`, doc = dang === khoa, bi = che && !mo.has(khoa);
          return (
            <li key={z} className={"grid break-inside-avoid grid-cols-[1.2fr_1fr] items-center gap-x-2 rounded-xl transition-colors duration-200 " + (doc ? "bg-primary-soft" : "hover:bg-surface2")}>
              <button type="button" onClick={() => nghe1(i, `w${z}`, m.am)} title={tr("Nghe", "Écouter", "Listen")}
                className={"flex min-h-[2.5rem] min-w-0 sm:min-h-[2rem] cursor-pointer items-center gap-2 rounded-xl border-0 bg-transparent px-2 py-1 text-left font-sans text-[15px] font-bold leading-snug " + (doc ? "text-primary" : "text-ink hover:text-primary")}>
                <Volume2 size={14} className="shrink-0 text-primary" /><span lang="fr" className="min-w-0">{m.phap}</span>
              </button>
              {bi ? (
                <button type="button" onClick={() => onLat(khoa)} aria-label={tr("Lật xem nghĩa", "Voir le sens", "Reveal meaning")}
                  className="mr-2 cursor-pointer rounded-lg border border-dashed border-line bg-surface2 px-2 py-1 text-left font-sans text-xs font-bold text-soft hover:border-primary hover:text-primary">
                  {tr("Bấm để xem", "Toucher pour voir", "Tap to reveal")}
                </button>
              ) : (
                <span className="min-w-0 py-1 pr-2 text-sm leading-snug text-soft">{m.nghia}{m.chuThich && <span className="block text-xs italic">{m.chuThich}</span>}</span>
              )}
            </li>
          );
        })}
      </ul>
      {cau && (
        <div className="flex items-center gap-2.5 border-0 border-t border-solid border-line bg-surface2 px-4 py-3">
          <NutLoa nho dang={dang === `${i}:${cotChinh}`} onClick={() => nghe1(i, cotChinh, cau)} nhan={tr("Nghe câu mẫu", "Écouter l'exemple", "Play the example")} />
          <p lang="fr" className="m-0 min-w-0 text-sm font-semibold leading-snug text-ink">{cau}</p>
        </div>
      )}
    </li>
  );
}
/* Thẻ một từ (bảng hai nửa, bảng ô gộp): loa + từ + nghĩa (che được) + nhãn nhóm nếu có. */
function TheMuc({ t, x, dang, onNghe, che, onLat, anh }) {
  return (
    <li className={lopThe(dang) + " flex flex-col gap-2 p-3.5" + (anh ? " row-span-2" : "")} style={treThe(x)}>
      <AnhTrenThe ds={anh} />
      <div className="flex items-start gap-2.5">
      <NutLoa dang={dang} onClick={onNghe} />
      <div className="min-w-0 flex-1">
        <p lang="fr" className="m-0 text-base font-extrabold leading-snug text-ink">{t.phap}{t.ipa && !che && <span lang="fr-fonipa" className="ml-2 text-sm font-semibold text-primary">{t.ipa}</span>}</p>
        {t.nghia && (che ? (
          <button type="button" onClick={onLat} aria-label={tr("Lật xem nghĩa", "Voir le sens", "Reveal meaning")}
            className="relative mt-1 block cursor-pointer overflow-hidden rounded-lg border border-dashed border-line bg-surface2 px-2 py-0.5 text-left font-sans text-sm hover:border-primary">
            <span aria-hidden className="select-none text-soft blur-sm">{t.nghia}</span>
            <span className="absolute inset-0 grid place-items-center text-xs font-bold text-soft">{tr("Bấm để xem", "Toucher pour voir", "Tap to reveal")}</span>
          </button>
        ) : <p className="m-0 mt-0.5 text-sm text-soft">{t.nghia}</p>)}
        {t.loai && <span className={"mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold " + mauNhan(t.loai)}>{t.loai}</span>}
      </div>
      </div>
    </li>
  );
}
function BangTuongTac({ k, tuVung = false, anh = {} }) {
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
  /* 12/12 (chủ dự án: « áp dụng giao diện này cho các bài từ vựng khác »): mọi bảng từ 2 đến 4 cột có cột tiếng
     Pháp và cột đối đều thành thẻ, không riêng khuôn « Từ | Nghĩa ». Bảng hai nửa (« Tiếng Pháp | Nghĩa | Tiếng
     Pháp | Nghĩa ») và bảng ô gộp (« từ: nghĩa » theo cột buổi sáng / trong ngày…) dựng mỗi TỪ một thẻ
     (`mucTu`, từ tuGoc), nếu không nửa phải chỉ thành nhãn phụ của thẻ trái. Bảng chia động từ, bảng lịch vẫn là bảng. */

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
  /* Bảng số viết gộp (« 0 zéro • 1 un • 2 deux »): mỗi số một thẻ riêng có loa riêng (12/12), nên danh sách
     đọc là từng số (chữ tiếng Pháp, không kèm chữ số), không phải từng ô. */
  const mucSo = pt.bangSo ? tuGoc.map((t, x) => ({ ...t, x })).filter((t) => trongNhom(t.dong))
    .sort((a, b) => (parseInt(a.nghia.replace(/\s/g, ""), 10) || 0) - (parseInt(b.nghia.replace(/\s/g, ""), 10) || 0)) : null;
  // Bảng hai nửa không rút được từ (bảng chữ cái « Chữ | Đọc gần đúng | Chữ | Đọc gần đúng »): mỗi cặp ô một thẻ,
  // chữ cái vẫn bấm nghe được (giọng fr-FR đọc đúng tên chữ cái).
  const tuHaiNua = React.useMemo(() => {
    if (!pt.haiNua || tuGoc.length) return [];
    const b = cot.findIndex((c, j) => j > 0 && c === cot[0]);
    if (b < 2) return [];
    const ds = [], chuCai = laBangChuCai(k);
    for (let x = 0; x < cot.length; x += b) hang.forEach((h, i) => { const p0 = String(h[x] ?? "").trim(); if (p0) ds.push({ phap: p0, am: p0, nghia: String(h[x + 1] ?? "").trim(), dong: i, ipa: chuCai ? PHIEN_AM_CHU[p0] : null }); });
    return ds;
  }, [pt.haiNua, tuGoc.length, cot, hang, k]);
  const nguonMuc = tuGoc.length ? tuGoc : tuHaiNua;
  // Từ có ảnh đứng trước trong nhóm, và đọc lần lượt cũng theo thứ tự đó (`anh`: khoá thẻ → ảnh, từ ghepAnh).
  const anhTruoc = (ds, khoa) => [...ds.filter((t) => anh[khoa(t)]), ...ds.filter((t) => !anh[khoa(t)])];
  const mucTu = tuVung && (pt.haiNua || pt.gop) && nguonMuc.length ? anhTruoc(nguonMuc.map((t, x) => ({ ...t, x })).filter((t) => trongNhom(t.dong)), (t) => `m${t.x}`) : null;
  const dangThe = !mucTu && moiDongMotThe(pt)
    && (tuVung ? pt.cotChinh >= 0 : pt.cotChinh === 0 && nhanCot.laNghia);   // bài ngữ pháp, khởi động: giữ khuôn cũ
  const danhMuc = pt.danhMuc || null;
  const docDanhMuc = () => danhMuc.muc.flatMap((ds, i) => (!trongNhom(i) ? [] : [...ds.map((m, z) => [i, `w${z}`, m.am]), ...dsTatCa.filter(([d, j]) => d === i && j !== danhMuc.j)]));
  const dsDoc = danhMuc ? docDanhMuc() : mucSo ? mucSo.map((t) => [t.dong, `s${t.x}`, t.am]) : mucTu ? mucTu.map((t) => [t.dong, `m${t.x}`, t.am]) : anhTruoc(dsTatCa.filter(([i]) => trongNhom(i)), ([i]) => `d${i}`);
  const coChe = (cotNghia.size > 0 || !!mucTu || !!danhMuc) && dsDoc.length >= 3;
  const tuCua = (a, b) => tuGoc.filter((t) => t.dong >= a && t.dong < b);
  // Cùng từ cùng nghĩa ở hai nhóm (« noirs » của tóc và của mắt): ôn cả bảng chỉ hỏi một lần.
  const tuTatCa = React.useMemo(() => { const co = new Set(); return tuGoc.filter((t) => { const k0 = `${t.phap}|${t.nghia}`; return !co.has(k0) && co.add(k0); }); }, [tuGoc]);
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
      if (!await docVaCho(cau, 0.9, { bam: true })) continue;   // máy không có giọng Pháp: chỉ đọc câu có tệp
      await new Promise((r) => setTimeout(r, 450));
    }
    if (luot.current === toi) { setChay(false); setDang(null); }
  };
  const nghe1 = (i, j, cau) => {
    luot.current++; setChay(false);
    setDang(`${i}:${j}`);
    const toi = luot.current;
    docVaCho(cau, 0.9, { bam: true }).then(() => { if (luot.current === toi) setDang(null); });
  };

  return (
    <div className="my-4">
      {k.tieuDe && <p className="m-0 mb-2 text-sm font-extrabold text-ink">{k.tieuDe}</p>}
      {chiaNhom && (
        <ThanhNhom soNhom={soNhom} nhom={nhom} caBang={caBang}
          daXong={new Set([...daHoc].filter((g) => caBang || g !== nhom))}
          onNhom={sangNhom}
          onCaBang={() => { luot.current++; dungDoc(); setChay(false); setDang(null); setChe(false); setMo(new Set()); setLamBai(false); setCaBang(true); }} />
      )}
      {/* Bài nhỏ phủ TOÀN MÀN HÌNH (23/12): bảng vẫn dựng bên dưới để đóng lại là về đúng chỗ đang cuộn. */}
      {lamBai && tuBai.length >= 2 && (
        <BaiNho key={`${lamBai}-${nhom}`} nhom={tuBai} tatCa={tuTatCa} nhanCot={nhanCot} xep={xep} onThoat={() => setLamBai(false)}
          nhanTiep={lamBai !== "nhom" ? tr("Về bảng", "Retour au tableau", "Back to the table") : nhom >= soNhom - 1 ? tr("Ôn cả bảng", "Tout réviser", "Review all") : tr("Nhóm tiếp", "Groupe suivant", "Next group")}
          onXong={() => (lamBai !== "nhom" ? setLamBai(false) : nhom < soNhom - 1 ? sangNhom(nhom + 1) : (sangNhom(nhom), setCaBang(true)))} />
      )}
      <div key={caBang ? "ca" : `n${nhom}`} className="mcf-nhom-vao">
      <div className="mb-2.5 flex flex-wrap items-center justify-end gap-2">
        {dsDoc.length >= 2 && (
          <button type="button" onClick={ngheLanLuot} aria-pressed={chay}
            className={"inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 py-1.5 font-sans text-xs font-bold " + (chay ? "bg-primary text-on-primary" : "bg-primary-soft text-primary hover:bg-primary hover:text-on-primary")}>
            {chay ? <Square size={12} /> : <Play size={12} />} {chay ? tr("Dừng", "Arrêter", "Stop") : chiaNhom && !caBang ? tr("Nghe cả nhóm", "Écouter le groupe", "Play the group") : tr("Nghe lần lượt", "Tout écouter", "Play all")}
          </button>
        )}
        {coChe && (
          <button type="button" onClick={() => { setChe((v) => !v); setMo(new Set()); }} aria-pressed={che}
            className={"inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3 py-1.5 font-sans text-xs font-bold " + (che ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-ink hover:border-primary")}>
            {che ? <Eye size={13} /> : <EyeOff size={13} />} {che ? tr("Hiện nghĩa", "Afficher le sens", "Show meaning") : tr("Che nghĩa để tự kiểm tra", "Masquer le sens", "Hide meaning")}
          </button>
        )}
      </div>
      {danhMuc ? (
        /* Cột báo: thẻ dài ngắn khác nhau xếp khít, không để khoảng trống dưới thẻ ngắn. */
        <ul key={`${nhom}-${caBang}`} className="-mb-3 m-0 list-none gap-3 p-0" style={cuoi - dau > 1 ? { columns: "19rem" } : undefined}>
          {hang.map((h, i) => trongNhom(i) && (
            <TheNhomTu key={i} h={h} i={i} x={i - dau} rong={cuoi - dau === 1} jTu={danhMuc.j} muc={danhMuc.muc[i]} pt={pt} dang={dang} nghe1={nghe1}
              che={che} mo={mo} onLat={(khoa) => setMo((s) => new Set(s).add(khoa))} />
          ))}
        </ul>
      ) : mucSo ? (
        <ul key={`${nhom}-${caBang}`} className="m-0 grid list-none gap-2.5 p-0" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 12.5rem), 1fr))" }}>
          {mucSo.map((t, x) => (
            <TheSo key={t.x} so={t.nghia} chu={t.phap} x={x} dang={dang === `${t.dong}:s${t.x}`} onNghe={() => nghe1(t.dong, `s${t.x}`, t.am)} />
          ))}
        </ul>
      ) : mucTu ? (
        <ul key={`${nhom}-${caBang}`} className="m-0 grid list-none gap-2.5 p-0" style={{ gridAutoFlow: "dense", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 13rem), 1fr))" }}>
          {mucTu.map((t, x) => (
            <TheMuc key={t.x} t={t} x={x} dang={dang === `${t.dong}:m${t.x}`} onNghe={() => nghe1(t.dong, `m${t.x}`, t.am)} anh={anh[`m${t.x}`]}
              che={che && !mo.has(`m${t.x}`)} onLat={() => setMo((s) => new Set(s).add(`m${t.x}`))} />
          ))}
        </ul>
      ) : dangThe ? (
        <ul key={`${nhom}-${caBang}`} className="m-0 grid list-none gap-2.5 p-0" style={{ gridAutoFlow: "dense", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 14rem), 1fr))" }}>
          {anhTruoc(hang.map((_, i) => i).filter(trongNhom), (i) => `d${i}`).map((i, x) => (
            <TheTu key={i} h={hang[i]} i={i} x={x} pt={pt} dang={dang} nghe1={nghe1} anh={anh[`d${i}`]}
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
                    // Ô pha « Chú ý từ chỉ sự thay đổi: changer, annuler… » (19/12): phần tiếng Việt để chữ thường,
                    // loa đặt ngay ở vế tiếng Pháp cuối ô, không đứng sau cả ô như thể đọc chữ Việt.
                    if (chuO.endsWith(cau)) return <td key={j} className={td}>{chuO.slice(0, chuO.length - cau.length)}{nutNghe(cau)}</td>;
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
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-0 border-t border-solid border-line pt-3">
          <p className="m-0 mr-auto min-w-0 text-xs font-semibold text-soft"><span className="mr-1.5 rounded-full bg-primary-soft px-2 py-0.5 font-extrabold text-primary">{tr(`Nhóm ${nhom + 1}`, `Groupe ${nhom + 1}`, `Group ${nhom + 1}`)}</span>{tuNhom.length >= 2 ? tr("Nghe, đọc theo, rồi luyện tập để nhớ nhóm này.", "Écoutez, répétez, puis entraînez-vous.", "Listen, repeat, then practise.") : tr("Đọc kỹ nhóm này rồi sang nhóm sau.", "Lisez bien ce groupe avant de continuer.", "Read this group carefully before moving on.")}</p>
          {tuNhom.length >= 2 ? (
            <button type="button" onClick={() => moBai("nhom")}
              className="group inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary shadow-sm transition-[box-shadow,transform] duration-200 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98]">
              {tr("Luyện tập", "S'entraîner", "Practise")} <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          ) : (
            <button type="button" onClick={() => (nhom < soNhom - 1 ? sangNhom(nhom + 1) : (sangNhom(nhom), setCaBang(true)))}
              className="group inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary shadow-sm transition-[box-shadow,transform] duration-200 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98]">
              {nhom < soNhom - 1 ? tr("Nhóm tiếp", "Groupe suivant", "Next group") : tr("Ôn cả bảng", "Tout réviser", "Review all")} <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          )}
        </div>
      )}
      {((chiaNhom && caBang && tuTatCa.length >= 2) || coBaiNgan) && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-0 border-t border-solid border-line pt-3">
          <p className="m-0 mr-auto min-w-0 text-xs font-semibold text-soft">{chiaNhom
            ? tr("Ôn lại từ của mọi nhóm trong một lượt luyện tập.", "Révisez les mots de tous les groupes en un seul entraînement.", "Review the words of every group in one practice round.")
            : tr("Nghe, đọc theo, rồi luyện tập để nhớ bảng này.", "Écoutez, répétez, puis entraînez-vous.", "Listen, repeat, then practise.")}</p>
          <button type="button" onClick={() => moBai(chiaNhom ? "tongHop" : "bang")}
            className="group inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary shadow-sm transition-[box-shadow,transform] duration-200 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98]">
            {chiaNhom ? tr("Ôn tập tổng hợp", "Révision générale", "Mixed review") : tr("Luyện tập", "S'entraîner", "Practise")} <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      )}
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

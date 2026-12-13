import React, { useId, useMemo } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Volume2, Check, Lightbulb, Zap } from "lucide-react";
import { tr } from "./i18n.jsx";
import { docCau } from "./docCau.jsx";

/* Mảnh giao diện dùng chung cho bảng giáo trình có tương tác (12/12, chủ dự án: làm lại khu kiến thức
 * bài « Số từ 0 đến 69 » và mọi bài cùng khuôn): thanh nhóm có viên trượt, nút loa có sóng âm khi đang đọc,
 * thẻ số, tô cấu trúc cần nhớ, khung « Ghi nhớ nhanh ». BangTuongTac (KhoiNoiDung.jsx) và KhoiGiaoTrinh dùng.
 * Chuyển động: framer-motion (bọc MotionConfig reducedMotion="user") và lớp CSS `.mcf-rise` / `.mcf-eq`
 * (base.css), cả hai tự tắt khi người dùng bật giảm chuyển động. */

/* Nút loa: đang đọc thì thay biểu tượng bằng ba vạch sóng âm. Không lồng trong phần tử bấm được khác. */
export function NutLoa({ dang, onClick, nho = false, nhan }) {
  const co = nho ? "h-7 w-7" : "h-9 w-9";
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); onClick(); }} aria-pressed={dang}
      title={nhan || tr("Nghe", "Écouter", "Listen")} aria-label={nhan || tr("Nghe", "Écouter", "Listen")}
      className={`grid ${co} shrink-0 cursor-pointer place-items-center rounded-full border-0 transition-colors duration-200 ` + (dang ? "bg-primary text-on-primary" : "bg-primary-soft text-primary hover:bg-primary hover:text-on-primary")}>
      {dang ? <SongAm /> : <Volume2 size={nho ? 13 : 16} />}
    </button>
  );
}
export function SongAm() {
  return <span aria-hidden className="mcf-eq"><span /><span /><span /></span>;
}

/* Tô phần cấu trúc cần nhớ trong số viết bằng chữ: gạch nối (dix-sept) và « et » (quarante et un). */
export function CauTruc({ chu }) {
  const manh = String(chu).split(/(-|\set\s)/);
  return manh.map((m, i) => (
    m === "-" ? <span key={i} className="font-black text-primary">-</span>
      : /^\set\s$/.test(m) ? <span key={i}> <span className="rounded-md bg-primary-soft px-1 text-primary underline decoration-primary/40 decoration-2 underline-offset-4">et</span> </span>
        : <React.Fragment key={i}>{m}</React.Fragment>
  ));
}

/* `contain: inline-size` ở dải nút: dải cuộn ngang không được đẩy chiều rộng tối thiểu của cột cha (ô lưới
   trang bài không có min-w-0, từng làm cả cột phình ra 500 px trên điện thoại). */
/* Thanh nhóm: Nhóm 1…n + « Ôn cả bảng », viên trượt theo nhóm đang học, nhóm đã qua có dấu tích.
   Bên phải: tiến độ « x/n nhóm đã xong » + thanh mảnh (chủ dự án yêu cầu 12/12). */
export function ThanhNhom({ soNhom, nhom, caBang, daXong, onNhom, onCaBang }) {
  const id = useId();
  const xongN = daXong.size, het = xongN >= soNhom, pt = Math.round((xongN / soNhom) * 100);
  const nhacNhe = "transition-[transform,box-shadow,border-color,background-color,color] duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none";
  const theNhom = (g) => {
    const bat = !caBang && g === nhom, xong = daXong.has(g);
    return (
      <button key={g} type="button" role="tab" aria-selected={bat} onClick={() => onNhom(g)}
        className={`relative flex min-w-[104px] shrink-0 cursor-pointer flex-col items-start gap-0.5 rounded-2xl border border-solid px-3.5 py-2 text-left font-sans ${nhacNhe} ` +
          (bat ? "border-transparent text-on-primary shadow-md" : xong ? "border-ok/30 bg-ok-soft text-ok hover:border-ok/60" : "border-line bg-surface text-ink hover:border-primary/50")}>
        {bat && <motion.span layoutId={`vien-${id}`} className="absolute inset-0 rounded-2xl bg-primary shadow-[0_8px_20px_-8px_rgba(37,99,235,0.7)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
        <span className="relative text-sm font-extrabold leading-tight">{tr(`Nhóm ${g + 1}`, `Groupe ${g + 1}`, `Group ${g + 1}`)}</span>
        <span className={"relative inline-flex items-center gap-1 text-[11px] font-bold " + (bat ? "text-on-primary/90" : xong ? "text-ok" : "text-soft")}>
          {xong ? <><Check size={11} strokeWidth={3.5} />{tr("Đã xong", "Terminé", "Done")}</> : bat ? tr("Đang học", "En cours", "Studying") : tr("Chưa học", "À faire", "To do")}
        </span>
      </button>
    );
  };
  return (
    <MotionConfig reducedMotion="user">
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <div className="no-scrollbar -mx-1 flex min-w-0 flex-1 basis-64 snap-x items-stretch gap-2 overflow-x-auto scroll-smooth px-1 py-1.5 [contain:inline-size]" role="tablist" aria-label={tr("Các nhóm", "Groupes", "Groups")}>
          {Array.from({ length: soNhom }, (_, g) => theNhom(g))}
        </div>
        <div className="flex shrink-0 items-center gap-2.5 py-1.5" role="tablist" aria-label={tr("Ôn tập", "Révision", "Review")}>
          <button type="button" role="tab" aria-selected={caBang} onClick={onCaBang}
            className={`relative flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl border-0 px-3.5 py-2 text-left font-sans ${nhacNhe} ` +
              (caBang ? "bg-gradient-to-br from-primary to-primary/80 text-on-primary shadow-md ring-4 ring-primary/20" : "bg-primary-soft text-primary hover:bg-gradient-to-br hover:from-primary hover:to-primary/80 hover:text-on-primary")}>
            <span className={"grid h-7 w-7 place-items-center rounded-xl " + (caBang ? "bg-white/20" : "bg-surface/70")}><Zap size={14} className="fill-current" /></span>
            <span className="flex flex-col">
              <span className="text-sm font-extrabold leading-tight">{tr("Ôn cả bảng", "Tout réviser", "Review all")}</span>
              <span className="text-[11px] font-bold opacity-85">{tr("Ôn tập tổng hợp", "Révision", "Review")}</span>
            </span>
          </button>
        <div className="flex shrink-0 items-center gap-2.5 rounded-2xl bg-surface2 px-3 py-2" aria-live="polite">
          {het
            ? <span className="inline-flex items-center gap-1 rounded-full bg-ok px-2.5 py-1 text-[11px] font-extrabold text-white"><Check size={11} strokeWidth={3.5} />{tr(`Hoàn thành ${xongN}/${soNhom}`, `Terminé ${xongN}/${soNhom}`, `Completed ${xongN}/${soNhom}`)}</span>
            : <span className="text-[11px] font-extrabold text-ink">{tr(`${xongN}/${soNhom} nhóm đã xong`, `${xongN}/${soNhom} groupes faits`, `${xongN}/${soNhom} groups done`)}</span>}
          <span className="flex flex-col items-end gap-1">
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
              <span className="block h-full rounded-full bg-ok transition-[width] duration-500" style={{ width: `${pt}%` }} />
            </span>
            <span className="text-[10px] font-bold text-soft">{tr(`${pt}% hoàn thành`, `${pt} % terminé`, `${pt}% complete`)}</span>
          </span>
        </div>
        </div>
      </div>
    </MotionConfig>
  );
}

/* Lớp chung cho một thẻ trong lưới: hiện dần theo thứ tự, nhấc nhẹ khi rê, nhấn lún, sáng viền khi đang đọc. */
export const lopThe = (dang) => "mcf-rise group relative rounded-2xl border border-solid transition-[transform,box-shadow,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md " +
  (dang ? "border-primary bg-primary-soft/40 shadow-md ring-2 ring-primary/20" : "border-line bg-surface");
export const treThe = (x) => ({ "--mcf-delay": `${Math.min(x, 14) * 50}ms` });

/* Thẻ một số: chữ số lớn + cách viết tiếng Pháp (tô cấu trúc), bấm cả thẻ là nghe. */
export function TheSo({ so, chu, dang, x, onNghe }) {
  return (
    <li className="list-none">
      <button type="button" onClick={onNghe} aria-pressed={dang} aria-label={`${so} ${chu}`}
        className={lopThe(dang) + " flex w-full cursor-pointer items-center gap-3 p-3 text-left font-sans active:scale-[0.98]"} style={treThe(x)}>
        <span className="min-w-[2.6rem] text-center text-2xl font-black tabular-nums leading-none text-ink">{so}</span>
        <span lang="fr" className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-ink">
          <CauTruc chu={chu} />
        </span>
        <span className={"grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors " + (dang ? "bg-primary text-on-primary" : "bg-primary-soft text-primary group-hover:bg-primary group-hover:text-on-primary")}>
          {dang ? <SongAm /> : <Volume2 size={15} />}
        </span>
      </button>
    </li>
  );
}

/* ─── « Ghi nhớ nhanh » ───
   Khối đoạn văn CHỈ gồm một danh sách (<ul><li>…) ở giáo trình dựng thành khung thẻ quy tắc:
   · nhãn ngắn = phần trước dấu « : » đầu tiên nếu ngắn (≤ 60 ký tự, không chứa thẻ <em>);
   · ví dụ tiếng Pháp trong ngoặc « (dix-sept, vingt-deux) » thành nhãn bấm nghe;
   · dãy số điện thoại « 06 12 45 33 21 → zéro six, douze… » thành 5 khối cặp số kèm cách đọc.
   Không đúng dạng (không phải chỉ một <ul>) thì trả null để nơi gọi dựng đoạn văn như cũ. */
const VIET = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáíóúýãõìòĩũ]/i;
const laUlDon = (html) => /^\s*<ul>(?:(?!<\/?ul>)[\s\S])*<\/ul>\s*$/.test(html || "");

export const coGhiNhoNhanh = (html) => laUlDon(html) && (String(html).match(/<li>/g) || []).length >= 2;

function tachQuyTac(li) {
  const i = li.indexOf(": ");
  const truoc = i > 0 ? li.slice(0, i) : "";
  const tho = truoc.replace(/<[^>]+>/g, "").trim();
  if (truoc && tho.length <= 60 && !/<em|\(/.test(truoc) && !/\d{2} \d{2}/.test(tho)) return { nhan: tho, than: li.slice(i + 2) };
  return { nhan: null, than: li };
}

function ViDuNghe({ cau }) {
  return (
    <button type="button" onClick={() => docCau(cau)} lang="fr"
      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-primary/25 bg-surface px-2.5 py-0.5 align-middle font-sans text-xs font-bold text-primary transition-colors hover:border-primary hover:bg-primary-soft">
      <Volume2 size={11} /> {cau}
    </button>
  );
}

/* Dựng thân một quy tắc: HTML gốc, thay ngoặc ví dụ tiếng Pháp bằng nhãn nghe, và dãy số điện thoại bằng khối. */
function ThanQuyTac({ html }) {
  const dt = /(\d{2}(?: \d{2}){3,4})\s*→\s*([^<]+?)\.?\s*$/.exec(html);
  const conLai = dt ? html.slice(0, dt.index) : html;
  const manh = [];
  let viTri = 0;
  const re = /\(([^()<]+)\)/g;
  let m;
  while ((m = re.exec(conLai))) {
    const ben = m[1].trim();
    if (VIET.test(ben) || !/[a-zàâçéèêëîïôûù]{2,}/i.test(ben)) continue;
    manh.push({ html: conLai.slice(viTri, m.index) });
    manh.push({ vd: ben.split(/\s*,\s*/).filter(Boolean) });
    viTri = m.index + m[0].length;
  }
  manh.push({ html: conLai.slice(viTri) });
  // Dấu chấm cuối câu đứng lẻ sau nhãn ví dụ thì bỏ (không còn câu chữ nào đi kèm nó).
  for (const p of manh) if (p.html != null && /^[\s.;,]*$/.test(p.html.replace(/<[^>]+>/g, ""))) p.html = "";
  return (
    <>
      <span className="text-sm leading-relaxed text-ink [&_strong]:font-extrabold">
        {manh.map((p, k) => (p.vd
          ? <span key={k} className="mx-0.5 inline-flex flex-wrap gap-1 align-middle">{p.vd.map((c) => <ViDuNghe key={c} cau={c} />)}</span>
          : <span key={k} dangerouslySetInnerHTML={{ __html: p.html }} />))}
      </span>
      {dt && <SoDienThoai so={dt[1]} doc={dt[2]} />}
    </>
  );
}

function SoDienThoai({ so, doc }) {
  const cap = so.split(" ");
  const loi = doc.split(/\s*,\s*/);
  const khop = loi.length === cap.length;
  return (
    <div className="mt-2.5">
      <div className="flex flex-wrap items-stretch gap-1.5">
        {cap.map((c, k) => (
          <button key={k} type="button" onClick={() => docCau(khop ? loi[k] : c)}
            className="flex min-w-[4.2rem] cursor-pointer flex-col items-center gap-0.5 rounded-xl border border-solid border-line bg-surface px-2 py-1.5 font-sans transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary active:scale-[0.97]">
            <span className="text-lg font-black tabular-nums leading-none text-ink">{c}</span>
            {khop && <span lang="fr" className="text-[11px] font-bold leading-tight text-primary">{loi[k]}</span>}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => docCau(doc)}
        className="mt-1.5 inline-flex cursor-pointer items-center gap-1 rounded-full border-0 bg-transparent p-0 font-sans text-xs font-bold text-primary hover:underline">
        <Volume2 size={12} /> {tr("Nghe cả số", "Écouter le numéro", "Play the number")}
      </button>
    </div>
  );
}

export function GhiNhoNhanh({ html }) {
  const ds = useMemo(() => {
    if (!laUlDon(html)) return null;
    const li = [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    return li.length >= 2 ? li.map(tachQuyTac) : null;
  }, [html]);
  if (!ds) return null;
  return (
    <section className="my-4 rounded-2xl border border-solid border-primary/20 bg-primary-soft/50 p-4">
      <p className="m-0 mb-3 flex items-center gap-2 text-sm font-extrabold text-primary">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-surface text-primary shadow-sm"><Lightbulb size={15} /></span>
        {tr("Ghi nhớ nhanh", "À retenir", "Quick recap")}
      </p>
      <ul className="m-0 grid list-none gap-2.5 p-0" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 15rem), 1fr))" }}>
        {ds.map((q, k) => (
          <li key={k} className="mcf-rise flex gap-2.5 rounded-xl border border-solid border-line bg-surface p-3" style={treThe(k)}>
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-black text-on-primary">{k + 1}</span>
            <div className="min-w-0 flex-1">
              {q.nhan && <p className="m-0 mb-1 text-[13px] font-extrabold text-ink">{q.nhan}</p>}
              <ThanQuyTac html={q.than} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

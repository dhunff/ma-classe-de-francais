import React, { useEffect, useState } from "react";
import { Target, Languages, Clock, BookOpen, ChevronDown, Volume2, Check, Highlighter, Globe2 } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { docCau } from "../../shared/docCau.jsx";
import { laTiengViet } from "../../shared/baiNho/phanTichBang.js";

/* Tổng quan chủ đề (15/12/2026, theo chủ dự án): bảng « Mục | Nội dung » ở đầu bài khởi động
 * thành thẻ: hai thẻ mục tiêu (mục « • » thành chip), thẻ kỹ năng DELF có nhãn Trọng tâm / Phụ,
 * thanh thông tin thời lượng + « Nguồn giáo trình tham khảo » thu gọn. Chế độ « Tự kiểm »: bấm một
 * mục để đánh dấu đã nắm, lưu localStorage theo bài, KHÔNG hiện số đếm. */

export const laTongQuan = (k) => k?.loai === "bang" && k.cot?.[0] === "Mục" && k.cot?.[1] === "Nội dung";

const tho = (s) => String(s ?? "").replace(/<[^>]+>/g, "").trim();
const tach = (s) => tho(s).split(/\s*•\s*/).map((x) => x.trim()).filter(Boolean);
/* 19/12 (chủ dự án): chữ riêng của tiếng Việt (ă đ ơ ư, dấu thanh) thì không bao giờ đọc bằng giọng Pháp,
   kể cả nhãn pha « Production orale phần 1 (entretien dirigé) ». Cùng luật với cauPhap (phanTichBang.js). */
const coTiengViet = laTiengViet;
/* Chip mục tiêu viết hoa chữ đầu cho đồng nhất; chip thuần tiếng Pháp (« être, avoir, s'appeler ») giữ nguyên. */
const hoaDau = (m) => (coTiengViet(m) ? m.charAt(0).toLocaleUpperCase("vi") + m.slice(1) : m);

function phanLoai(hang) {
  const o = { giaoTiep: [], ngonNgu: [], kyNang: [], thoiLuong: "", nguon: [], khac: [] };
  for (const [nhan, gt] of hang) {
    const n = tho(nhan).toLowerCase();
    if (n.includes("giao tiếp")) o.giaoTiep = tach(gt).map(hoaDau);
    else if (n.includes("ngôn ngữ")) o.ngonNgu = tach(gt).map(hoaDau);
    else if (n.includes("kỹ năng")) {
      const chinh = n.includes("trọng tâm");
      for (const m of tach(gt)) {
        const i = m.indexOf(":");
        o.kyNang.push({ chinh, ten: i > 0 ? m.slice(0, i).trim() : m, moTa: i > 0 ? m.slice(i + 1).trim() : "" });
      }
    } else if (n.includes("thời lượng")) o.thoiLuong = tho(gt);
    else if (n.includes("nguồn")) o.nguon = tach(gt);
    else o.khac.push([tho(nhan), tho(gt)]);
  }
  return o;
}

function useDaNam(ma) {
  const khoa = `mcf-gt-nam:${ma || "?"}`;
  const [nam, setNam] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(khoa) || "[]")); } catch { return new Set(); }
  });
  useEffect(() => { try { localStorage.setItem(khoa, JSON.stringify([...nam])); } catch { /* bỏ qua */ } }, [khoa, nam]);
  const lat = (id) => setNam((s) => { const t = new Set(s); t.has(id) ? t.delete(id) : t.add(id); return t; });
  return [nam, lat];
}

function TheMucTieu({ icon: Icon, tieuDe, muc, tien, kiem, nam, onLat, tre }) {
  return (
    <section className="mcf-rise rounded-2xl border border-solid border-line bg-surface p-4" style={{ "--mcf-delay": `${tre}ms` }}>
      <h4 className="m-0 mb-3 flex items-center gap-2 text-sm font-extrabold text-ink">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary-soft text-primary"><Icon size={15} /></span>
        {tieuDe}
      </h4>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {muc.map((m, i) => {
          const id = `${tien}${i}`;
          const da = nam.has(id);
          const lop = "inline-flex items-start gap-1.5 rounded-xl border border-solid px-3 py-1.5 text-left font-sans text-[13px] leading-snug transition-all duration-200 motion-reduce:transition-none ";
          return (
            <li key={id}>
              {kiem ? (
                <button type="button" onClick={() => onLat(id)} aria-pressed={da}
                  className={lop + "cursor-pointer hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 " + (da ? "border-ok bg-ok-soft text-ink" : "border-line bg-surface text-ink hover:border-primary")}>
                  <span className={"mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-solid " + (da ? "border-ok bg-ok text-on-primary" : "border-line")}>{da && <Check size={10} />}</span>
                  {m}
                </button>
              ) : (
                <span className={lop + "border-line bg-bg text-ink hover:-translate-y-0.5 hover:border-primary/40 motion-reduce:hover:translate-y-0 " + (da ? "border-ok" : "")}>
                  <span aria-hidden className={"mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full " + (da ? "bg-ok" : "bg-primary")} />
                  {m}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function NutDocFr({ chu }) {
  if (coTiengViet(chu)) return <span className="inline-flex items-center rounded-full border border-solid border-line bg-surface px-2.5 py-1 font-sans text-xs font-bold text-ink">{chu}</span>;
  return (
    <button type="button" onClick={() => docCau(chu, { bam: true })} lang="fr" title={tr("Nghe", "Écouter", "Listen")}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-primary/25 bg-surface px-2.5 py-1 font-sans text-xs font-bold text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary-soft motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Volume2 size={12} /> {chu}
    </button>
  );
}

export function TongQuanChuDe({ k, ma }) {
  const o = phanLoai(k.hang || []);
  const [kiem, setKiem] = useState(false);
  const [nam, lat] = useDaNam(ma);
  const coMucTieu = o.giaoTiep.length || o.ngonNgu.length;
  return (
    <div className="my-4 grid gap-3">
      {coMucTieu > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-xs font-bold uppercase tracking-wide text-soft">{tr("Bài này bạn sẽ học", "Dans cette leçon", "In this lesson")}</p>
          <button type="button" onClick={() => setKiem((v) => !v)} aria-pressed={kiem}
            className={"inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3 py-1 font-sans text-xs font-bold transition-colors duration-200 " + (kiem ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink hover:border-primary")}>
            <Highlighter size={13} /> {kiem ? tr("Xong tự kiểm", "Terminer", "Done") : tr("Tự kiểm: đánh dấu điều đã nắm", "Auto-évaluation : cocher ce que je maîtrise", "Self-check: mark what you know")}
          </button>
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        {o.giaoTiep.length > 0 && <TheMucTieu icon={Target} tieuDe={tr("Mục tiêu giao tiếp", "Objectifs de communication", "Communication goals")} muc={o.giaoTiep} tien="g" kiem={kiem} nam={nam} onLat={lat} tre={0} />}
        {o.ngonNgu.length > 0 && <TheMucTieu icon={Languages} tieuDe={tr("Mục tiêu ngôn ngữ", "Objectifs linguistiques", "Language goals")} muc={o.ngonNgu} tien="n" kiem={kiem} nam={nam} onLat={lat} tre={60} />}
      </div>
      {o.kyNang.length > 0 && (
        <section className="mcf-rise rounded-2xl border border-solid border-line bg-surface p-4" style={{ "--mcf-delay": "120ms" }}>
          <h4 className="m-0 mb-3 text-sm font-extrabold text-ink">{tr("Kỹ năng DELF", "Compétences DELF", "DELF skills")}</h4>
          <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
            {o.kyNang.map((s, i) => (
              <li key={i} className={"rounded-xl border border-solid p-3 " + (s.chinh ? "border-primary/40 bg-primary-soft" : "border-line bg-bg")}>
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className={"rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide " + (s.chinh ? "bg-primary text-on-primary" : "bg-surface text-soft")}>
                    {s.chinh ? tr("Trọng tâm", "Principale", "Main") : tr("Phụ", "Secondaire", "Secondary")}
                  </span>
                  <NutDocFr chu={s.ten} />
                </div>
                {s.moTa && <p className="m-0 text-[13px] leading-relaxed text-ink">{s.moTa}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {o.khac.map(([n, v], i) => (
        <p key={i} className="m-0 rounded-xl bg-bg px-3 py-2 text-[13px] text-ink"><strong>{n}:</strong> {v}</p>
      ))}
      {(o.thoiLuong || o.nguon.length > 0) && (
        <div className="mcf-rise rounded-2xl border border-solid border-line bg-bg px-4 py-2.5" style={{ "--mcf-delay": "180ms" }}>
          {o.thoiLuong && (
            <p className="m-0 flex items-center gap-2 text-[13px] text-ink">
              <Clock size={14} className="text-primary" />
              <span className="font-bold">{tr("Thời lượng gợi ý", "Durée conseillée", "Suggested time")}:</span> {o.thoiLuong}
            </p>
          )}
          {o.nguon.length > 0 && (
            <details className="group mt-1.5">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-[13px] font-bold text-soft hover:text-ink">
                <BookOpen size={14} /> {tr("Nguồn giáo trình tham khảo", "Manuels de référence", "Reference textbooks")}
                <ChevronDown size={14} className="transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <ul className="m-0 mt-2 grid list-none gap-1 p-0 pl-6">
                {o.nguon.map((x, i) => <li key={i} className="text-[13px] text-ink">{x}</li>)}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}

/* Thẻ văn hoá « … Việt Nam và … Pháp »: nền nhấn nhạt, từ tiếng Pháp in đậm thành nhãn nghe. */
const RE_VAN_HOA = /^\s*<h3>([^<]*Việt Nam và[^<]*)<\/h3>/;
export const laVanHoa = (k) => k?.loai === "doan" && RE_VAN_HOA.test(k.html || "");

export function TheVanHoa({ k }) {
  const m = k.html.match(RE_VAN_HOA);
  const tieuDe = m[1].trim();
  const than = k.html.slice(m[0].length).trim();
  const tu = [...new Set([...than.matchAll(/<strong>([^<]+)<\/strong>/g)].map((x) => x[1].trim()))];
  if (!than) {
    return (
      <h3 className="m-0 mb-1 mt-6 flex items-center gap-2 text-base font-extrabold text-ink">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-soft text-primary"><Globe2 size={16} /></span>
        {tieuDe}
      </h3>
    );
  }
  return (
    <section className="mcf-rise my-4 overflow-hidden rounded-2xl border border-solid border-primary/25 bg-primary-soft p-4">
      <div className="mb-2 flex items-center gap-3">
        <img src="/leon/dau.webp" alt="" className="h-10 w-10 shrink-0" />
        <h3 className="m-0 text-base font-extrabold text-ink">{tieuDe}</h3>
      </div>
      <div className="text-sm leading-relaxed text-ink [&_p]:m-0 [&_p+p]:mt-2" dangerouslySetInnerHTML={{ __html: than }} />
      {tu.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-0 border-t border-solid border-primary/20 pt-3">
          <span className="text-xs font-bold text-soft">{tr("Nghe các từ:", "Écouter les mots :", "Listen:")}</span>
          {tu.map((w) => <NutDocFr key={w} chu={w} />)}
        </div>
      )}
    </section>
  );
}

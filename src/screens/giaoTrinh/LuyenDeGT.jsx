import React from "react";
import { Clock, UserRound, MessageCircleQuestion, Info, Lightbulb, Quote, Link2, LifeBuoy, Mic, PenLine, Headphones, BookOpen } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { NutNghe } from "../../shared/docCau.jsx";

/* Bài « Luyện đề » của Giáo trình (18/12/2026, chủ dự án gửi ảnh bài « Nói phần 1: Entretien dirigé »: « dày đặc
 * chữ, thiết kế lại cho phân tầng rõ, dễ quét mắt »). KHÔNG đổi dữ liệu: các khối `doan` của bài vẫn là HTML soạn từ
 * Word, file này NHẬN DẠNG khuôn có sẵn (tiêu đề « a) Đề yêu cầu gì? », « Chiến lược », « Bộ câu hỏi … »,
 * « Câu nối … », đoạn một dòng « <strong>Vì sao đạt:</strong> … », bảng có cột « Tiêu chí ») rồi dựng thành thẻ.
 * Khối không khớp khuôn nào trả về null để nơi gọi dựng như cũ, nên bài luyện đề soạn khác khuôn không vỡ. */

const chuThuan = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();

function tachHtml(html) {
  if (typeof DOMParser === "undefined") return null;
  const d = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html").body.firstElementChild;
  const con = [...d.children];
  const h3 = con[0]?.tagName === "H3" ? con.shift() : null;
  return { tieuDe: h3 ? chuThuan(h3.innerHTML) : null, con };
}

/* « a) Đề yêu cầu gì? » → ["a", "Đề yêu cầu gì?"]. */
const tachChu = (t) => { const m = /^([a-h])\)\s*(.+)$/i.exec(t || ""); return m ? [m[1].toLowerCase(), m[2]] : [null, t]; };

export function DauMuc({ tieuDe, phu }) {
  const [chu, ten] = tachChu(tieuDe);
  return (
    <div className="mb-3 flex items-center gap-2.5">
      {chu && <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary text-sm font-extrabold uppercase text-on-primary">{chu}</span>}
      <h3 className="m-0 text-[17px] font-extrabold leading-tight text-ink">{ten}</h3>
      {phu && <span className="rounded-full bg-surface2 px-2.5 py-0.5 text-xs font-bold text-soft">{phu}</span>}
    </div>
  );
}

/* HTML một dòng: cụm <em> tiếng Pháp thành nhãn nổi kèm nút nghe, phần còn lại giữ HTML. */
function DongPill({ html }) {
  const manh = String(html).split(/<em>([\s\S]*?)<\/em>/);
  return (
    <>
      {manh.map((m, j) => j % 2
        ? <span key={j} lang="fr" className="mx-0.5 inline-flex items-center whitespace-normal rounded-lg bg-primary-soft py-0.5 pl-2 pr-0.5 align-baseline text-[13.5px] font-semibold text-ink">{chuThuan(m)}<NutNghe cau={chuThuan(m).replace(/\s*\/\s*/g, ", ")} /></span>
        : <span key={j} dangerouslySetInnerHTML={{ __html: m }} />)}
    </>
  );
}

/* Hàng nhãn dưới tiêu đề bài: kỹ năng + cấp, và « Phần n/3 » với bài Nói (DELF A1 Nói có ba phần). */
export function MetaLuyenDe({ ten }) {
  const ky = [[/^nói/i, Mic, tr("Kỹ năng Nói", "Production orale", "Speaking")], [/^viết/i, PenLine, tr("Kỹ năng Viết", "Production écrite", "Writing")],
    [/^nghe/i, Headphones, tr("Kỹ năng Nghe", "Compréhension orale", "Listening")], [/^đọc/i, BookOpen, tr("Kỹ năng Đọc", "Compréhension écrite", "Reading")]]
    .find(([re]) => re.test(ten || ""));
  const phan = /^nói\s+phần\s+(\d)/i.exec(ten || "");
  if (!ky) return null;
  const Icon = ky[1];
  return (
    <div className="-mt-1 mb-5 flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-primary"><Icon size={13} />{ky[2]} · DELF A1</span>
      {phan && <span className="inline-flex items-center rounded-full border border-solid border-line bg-surface px-3 py-1 text-xs font-extrabold text-ink">{tr(`Phần ${phan[1]}/3`, `Partie ${phan[1]}/3`, `Part ${phan[1]}/3`)}</span>}
    </div>
  );
}

function nhanThe(t) {
  const s = t.toLowerCase();
  if (/thời lượng|phút|thời gian/.test(s)) return [Clock, tr("Thời lượng", "Durée", "Duration")];
  if (/giám khảo/.test(s)) return [UserRound, tr("Giám khảo", "Examinateur", "Examiner")];
  if (/câu hỏi thường gặp|chủ đề/.test(s)) return [MessageCircleQuestion, tr("Câu hỏi thường gặp", "Questions fréquentes", "Common questions")];
  return [Info, null];
}

function DeYeuCau({ tieuDe, con }) {
  return (
    <section>
      <DauMuc tieuDe={tieuDe} />
      <div className="grid gap-3">
        {con.map((el, i) => {
          if (el.tagName === "P" && /^\s*<strong>[^<]*:\s*<\/strong>/.test(el.innerHTML)) {
            const nhan = chuThuan(/<strong>([^<]*)<\/strong>/.exec(el.innerHTML)[1]).replace(/:\s*$/, "");
            const than = el.innerHTML.replace(/^\s*<strong>[^<]*<\/strong>\s*/, "");
            const fr = /<em>([\s\S]*?)<\/em>/.exec(than);
            return (
              <div key={i} className="rounded-2xl border-0 border-l-4 border-solid border-warn bg-warn-soft px-4 py-3">
                <p className="m-0 mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-ink"><Quote size={13} />{nhan}</p>
                {fr ? (
                  <>
                    <p lang="fr" className="m-0 text-[15px] font-semibold italic leading-relaxed text-ink">{chuThuan(fr[1])}<NutNghe cau={chuThuan(fr[1])} /></p>
                    <p className="m-0 mt-1 text-sm text-soft" dangerouslySetInnerHTML={{ __html: than.replace(fr[0], "").trim() }} />
                  </>
                ) : <p className="m-0 text-sm text-ink" dangerouslySetInnerHTML={{ __html: than }} />}
              </div>
            );
          }
          if (el.tagName === "UL") {
            const li = [...el.children];
            return (
              <ul key={i} className={"m-0 grid list-none gap-3 p-0 " + (li.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2")}>
                {li.map((x, j) => {
                  const [Icon, nhan] = nhanThe(chuThuan(x.innerHTML));
                  return (
                    <li key={j} className="rounded-2xl border border-solid border-line bg-surface2/60 p-3.5">
                      <span className="mb-2 flex items-center gap-2">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Icon size={16} /></span>
                        {nhan && <span className="text-xs font-extrabold uppercase tracking-wide text-soft">{nhan}</span>}
                      </span>
                      {/* Nhãn thẻ đã nói « Câu hỏi thường gặp » thì bỏ chữ đó ở đầu nội dung cho khỏi lặp. */}
                      <span className="block text-sm leading-relaxed text-ink [&_strong]:font-extrabold" dangerouslySetInnerHTML={{ __html: nhan && x.innerHTML.toLowerCase().startsWith(nhan.toLowerCase() + ":") ? x.innerHTML.slice(nhan.length + 1).trim().replace(/^./, (c) => c.toUpperCase()) : x.innerHTML }} />
                    </li>
                  );
                })}
              </ul>
            );
          }
          return <div key={i} className="text-[15px] leading-relaxed text-ink [&_p]:m-0" dangerouslySetInnerHTML={{ __html: el.outerHTML }} />;
        })}
      </div>
    </section>
  );
}

function ChienLuoc({ tieuDe, con }) {
  return (
    <section>
      <DauMuc tieuDe={tieuDe} />
      {con.map((el, i) => el.tagName === "OL" ? (
        <ol key={i} className="m-0 grid list-none gap-2.5 p-0 md:grid-cols-2">
          {[...el.children].map((x, j) => (
            <li key={j} className="flex gap-3 rounded-2xl border border-solid border-line bg-surface p-3.5">
              <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-primary">{j + 1}</span>
              <span className="min-w-0 text-sm leading-[1.75] text-ink"><DongPill html={x.innerHTML} /></span>
            </li>
          ))}
        </ol>
      ) : <div key={i} className="mt-2 text-[15px] leading-relaxed text-ink [&_p]:m-0" dangerouslySetInnerHTML={{ __html: el.outerHTML }} />)}
    </section>
  );
}

/* Các khối « Bộ câu hỏi … » liền nhau: thẻ song song, mỗi câu có nút nghe. */
function BoCauHoi({ ds }) {
  return (
    <section>
      <DauMuc tieuDe={ds[0].tieuDe.match(/^[a-h]\)/i) ? `${ds[0].tieuDe.slice(0, 2)} ${tr("Bộ câu hỏi luyện tập", "Questions d'entraînement", "Practice questions")}` : tr("Bộ câu hỏi luyện tập", "Questions d'entraînement", "Practice questions")} />
      <div className={"grid gap-3 " + (ds.length > 1 ? "xl:grid-cols-2" : "")}>
        {ds.map((b, i) => {
          const ten = tachChu(b.tieuDe)[1];
          const m = /^(.*?)\s*\((.+)\)\s*$/.exec(ten);
          const cau = b.con.filter((el) => el.tagName === "OL" || el.tagName === "UL").flatMap((el) => [...el.children].map((x) => chuThuan(x.innerHTML)));
          return (
            <div key={i} className="rounded-2xl border border-solid border-line bg-surface">
              <div className="flex flex-wrap items-center gap-2 border-0 border-b border-solid border-line px-4 py-3">
                <p className="m-0 text-sm font-extrabold text-ink">{m ? m[1] : ten}</p>
                {m && <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">{m[2]}</span>}
              </div>
              <ol className="m-0 grid list-none gap-0 p-2">
                {cau.map((c, j) => (
                  <li key={j} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-surface2">
                    <span aria-hidden className="w-5 shrink-0 text-right text-xs font-bold text-soft">{j + 1}</span>
                    <span lang="fr" className="min-w-0 flex-1 text-sm text-ink">{c}</span>
                    <NutNghe cau={c.replace(/\s*\/\s*/g, ", ")} />
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CauNoi({ tieuDe, con }) {
  const li = con.flatMap((el) => el.tagName === "UL" ? [...el.children] : []);
  const cum = li.map((x) => chuThuan(x.innerHTML));
  // Từ nối = cụm ngắn (≤ 2 từ) không kết bằng dấu câu; « euh... » cũng là từ nối. Còn lại là câu cứu nguy.
  const laNoi = (c) => { const g = c.replace(/(\.\.\.|…)$/, "").trim(); return !/[?.!»]$/.test(g) && g.split(/\s+/).length <= 2; };
  const [, ten] = tachChu(tieuDe);
  const hai = ten.split(/\s+và\s+/i);
  const nhom = hai.length === 2
    ? [[Link2, hai[0], cum.filter(laNoi), "bg-primary-soft text-ink"], [LifeBuoy, hai[1].charAt(0).toUpperCase() + hai[1].slice(1), cum.filter((c) => !laNoi(c)), "bg-warn-soft text-ink"]]
    : [[Link2, null, cum, "bg-primary-soft text-ink"]];
  return (
    <section>
      <DauMuc tieuDe={tieuDe} />
      <div className="grid gap-4">
        {nhom.filter((n) => n[2].length).map(([Icon, nhan, ds, mau], i) => (
          <div key={i}>
            {nhan && <p className="m-0 mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-soft"><Icon size={13} />{nhan}</p>}
            <div className="flex flex-wrap gap-2">
              {ds.map((c, j) => (
                <span key={j} lang="fr" className={"inline-flex items-center rounded-full py-1 pl-3 pr-1 text-sm font-semibold " + mau}>
                  {c}{/[a-z]/i.test(c.replace(/euh/i, "")) ? <NutNghe cau={c.replace(/«\s*\.\.\.\s*»/g, "").replace(/\.\.\.$/, "")} /> : <span className="w-2" />}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* Đoạn một dòng « <strong>Nhãn:</strong> … » (« Vì sao đạt », « Lưu ý »…): khung ghi chú. */
function GhiChu({ html }) {
  const m = /^\s*<p>\s*<strong>([^<]*)<\/strong>\s*([\s\S]*)<\/p>\s*$/.exec(html);
  return (
    <div className="flex gap-3 rounded-2xl border-0 border-l-4 border-solid border-warn bg-warn-soft px-4 py-3">
      <Lightbulb size={18} className="mt-0.5 shrink-0 text-warn" />
      <p className="m-0 text-sm leading-relaxed text-ink"><strong className="font-extrabold">{m[1]}</strong> <DongPill html={m[2]} /></p>
    </div>
  );
}

export function BangTieuChi({ k }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-solid border-line">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-surface2">
            {k.cot.map((c, i) => <th key={i} className="px-4 py-2.5 text-left text-xs font-extrabold uppercase tracking-wide text-soft">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {k.hang.map((h, i) => (
            <tr key={i} className="border-0 border-t border-solid border-line">
              {h.map((o, j) => <td key={j} className={"px-4 py-3 align-top leading-relaxed " + (j === 0 ? "w-[38%] font-bold text-ink" : "text-soft")}>{o}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* Gom khối của bài luyện đề thành danh sách mục để dựng. Mỗi mục: { k } (khối giữ nguyên, nơi gọi dựng) hoặc
   { dung: JSX }. Khối tiêu đề trơn (chỉ có <h3>) ghép vào khối liền sau để tiêu đề và nội dung chung một mục. */
export function gomLuyenDe(khoi) {
  const ra = [];
  let tieuDeCho = null;
  for (let i = 0; i < khoi.length; i++) {
    const k = khoi[i];
    if (k.loai === "bang" && /tiêu chí/i.test(k.cot?.[0] || "")) {
      ra.push({ dung: <section>{tieuDeCho && <DauMuc tieuDe={tieuDeCho} />}<BangTieuChi k={k} /></section> });
      tieuDeCho = null; continue;
    }
    if (k.loai !== "doan") {
      if (tieuDeCho) { ra.push({ dung: <DauMuc tieuDe={tieuDeCho} /> }); tieuDeCho = null; }
      ra.push({ k }); continue;
    }
    const p = tachHtml(k.html);
    if (!p) { ra.push({ k }); continue; }
    if (p.tieuDe && p.con.length === 0) { if (tieuDeCho) ra.push({ dung: <DauMuc tieuDe={tieuDeCho} /> }); tieuDeCho = p.tieuDe; continue; }
    if (tieuDeCho) { ra.push({ dung: <DauMuc tieuDe={tieuDeCho} /> }); tieuDeCho = null; }
    const ten = tachChu(p.tieuDe)[1] || "";
    if (/đề yêu cầu/i.test(ten)) { ra.push({ dung: <DeYeuCau tieuDe={p.tieuDe} con={p.con} /> }); continue; }
    if (/^chiến lược/i.test(ten) && p.con.some((el) => el.tagName === "OL")) { ra.push({ dung: <ChienLuoc tieuDe={p.tieuDe} con={p.con} /> }); continue; }
    if (/^bộ câu hỏi/i.test(ten) && p.con.some((el) => /^(OL|UL)$/.test(el.tagName))) {
      const ds = [p];
      while (i + 1 < khoi.length && khoi[i + 1].loai === "doan") {
        const q = tachHtml(khoi[i + 1].html);
        if (!q || !/^bộ câu hỏi/i.test(tachChu(q.tieuDe)[1] || "")) break;
        ds.push(q); i++;
      }
      ra.push({ dung: <BoCauHoi ds={ds} /> }); continue;
    }
    if (/câu nối|cứu nguy/i.test(ten) && p.con.length && p.con.every((el) => el.tagName === "UL" && [...el.children].every((x) => /^\s*<em>[^<]*<\/em>\s*$/.test(x.innerHTML)))) {
      ra.push({ dung: <CauNoi tieuDe={p.tieuDe} con={p.con} /> }); continue;
    }
    if (!p.tieuDe && /^\s*<p>\s*<strong>[^<]{1,40}:\s*<\/strong>[\s\S]*<\/p>\s*$/.test(k.html) && (k.html.match(/<p>/g) || []).length === 1) {
      ra.push({ dung: <GhiChu html={k.html} /> }); continue;
    }
    if (p.tieuDe && /^[a-h]\)/i.test(p.tieuDe)) {
      ra.push({ dung: <section><DauMuc tieuDe={p.tieuDe} /></section> });
      ra.push({ k: { ...k, html: p.con.map((el) => el.outerHTML).join("") } }); continue;
    }
    ra.push({ k });
  }
  if (tieuDeCho) ra.push({ dung: <DauMuc tieuDe={tieuDeCho} /> });
  return ra;
}

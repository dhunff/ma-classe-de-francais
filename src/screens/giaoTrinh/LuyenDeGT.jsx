import React from "react";
import { Clock, UserRound, MessageCircleQuestion, Info, Lightbulb, Quote, Link2, LifeBuoy, Mic, PenLine, Headphones, BookOpen, FileText } from "lucide-react";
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

/* Đoạn « <strong>Nhãn:</strong> nội dung ». Lời dẫn, đề, thẻ thí sinh viết bằng tiếng Pháp (<em>) thành khung
   trích dẫn vàng có nút nghe; còn lại (Vì sao đạt, Chiến lược, Đáp án gợi ý…) thành khung ghi chú. */
function DoanNhan({ nhan, than }) {
  const fr = /^\s*<em>([\s\S]*?)<\/em>\s*$/.exec(than);
  if (fr && /lời dẫn|^đề$|thẻ thí sinh|consigne/i.test(nhan)) {
    const chu = chuThuan(fr[1]);
    return (
      <div className="rounded-2xl border-0 border-l-4 border-solid border-warn bg-warn-soft px-4 py-3">
        <p className="m-0 mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-ink"><Quote size={13} />{nhan}</p>
        <p lang="fr" className="m-0 text-[15px] font-semibold italic leading-relaxed text-ink">{chu}{chu.length < 600 && <NutNghe cau={chu} />}</p>
      </div>
    );
  }
  return (
    <div className="flex gap-3 rounded-2xl border-0 border-l-4 border-solid border-warn bg-warn-soft px-4 py-3">
      <Lightbulb size={18} className="mt-0.5 shrink-0 text-warn" />
      <p className="m-0 text-sm leading-relaxed text-ink"><strong className="font-extrabold">{nhan}:</strong> <DongPill html={than} /></p>
    </div>
  );
}

/* Lời giám khảo gợi ý (Nói phần 3): danh sách câu tiếng Pháp, mỗi câu một nút nghe. */
function LoiGiamKhao({ nhan, cau }) {
  return (
    <div className="rounded-2xl border border-solid border-line bg-surface">
      <p className="m-0 flex items-center gap-2 border-0 border-b border-solid border-line px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide text-soft"><UserRound size={14} />{nhan}</p>
      <ul className="m-0 grid list-none gap-0 p-2">
        {cau.map((c, j) => (
          <li key={j} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-surface2">
            <span lang="fr" className="min-w-0 flex-1 text-sm text-ink">{c}</span>
            <NutNghe cau={c.replace(/\.\.\.|…/g, "")} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Tài liệu đọc / ngữ liệu dài: khung giấy, chữ thường (không nghiêng cả đoạn) cho dễ đọc. */
function TaiLieu({ html, nhan, nghe = false }) {
  return (
    <div className="rounded-2xl border border-solid border-line bg-surface2/50 p-4">
      <p className="m-0 mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-soft"><FileText size={13} />{nhan || tr("Tài liệu", "Document", "Document")}{nghe && <NutNghe cau={chuThuan(html)} />}</p>
      <div lang="fr" className="text-[15px] leading-[1.75] text-ink [&_p]:m-0 [&_p+p]:mt-2 [&_ul]:my-2 [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: html.replace(/<\/?em>/g, "") }} />
    </div>
  );
}

const nhanDoiTuong = (ma) => ma === "JR" ? "Junior" : tr("Tout public", "Tout public", "General public");

/* Khối có hai bản tài liệu [TP] và [JR] liền nhau: tách thành hai khung có nhãn. */
function haiBan(html) {
  const manh = html.split(/<p>\s*<strong>\[(TP|JR)\]<\/strong>\s*/);
  if (manh.length < 3) return null;
  const ra = [];
  for (let j = 1; j < manh.length; j += 2) ra.push([manh[j], "<p>" + manh[j + 1]]);
  return { dau: manh[0], ban: ra };
}

/* Dòng « (…) » cuối tiêu đề thành nhãn nhỏ: « Bài 1 (au marché) », « Bài đọc 1. Thư mời (6 điểm) ». */
function tachNgoac(t) {
  const m = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(t || "");
  return m ? [m[1], m[2]] : [t, null];
}

/* Một khối đoạn bất kỳ của bài luyện đề: tiêu đề + từng phần tử dựng theo khuôn nhận ra được. */
function DoanDe({ tieuDe, con, html }) {
  const ban = html && haiBan(html);
  const [ten, ngoac] = tachNgoac(tieuDe);
  const phan = [];
  if (ban) {
    phan.push(<div key="b" className="grid gap-3">{ban.ban.map(([ma, h], j) => <TaiLieu key={j} html={h} nhan={nhanDoiTuong(ma)} />)}</div>);
  } else {
    for (let i = 0; i < con.length; i++) {
      const el = con[i], h = el.innerHTML;
      const nh = /^\s*<strong>([^<]{1,60}?):?\s*<\/strong>:?\s*([\s\S]*)$/.exec(h);
      const laGK = (s) => /^giám khảo/i.test(s || "");
      if ((el.tagName === "P" && nh && laGK(nh[1])) || (el.tagName === "UL" && laGK(/^\s*<strong>([^<]*)<\/strong>/.exec(el.firstElementChild?.innerHTML || "")?.[1]))) {
        // Lời giám khảo: phần sau nhãn + mọi <ul> liền sau.
        let nhan = nh && el.tagName === "P" ? nh[1] : null, cau = [];
        if (el.tagName === "P") { if (chuThuan(nh[2])) cau.push(chuThuan(nh[2])); }
        else {
          const [dau, ...sau] = [...el.children];
          const m = /^\s*<strong>([^<]*)<\/strong>\s*([\s\S]*)$/.exec(dau.innerHTML);
          nhan = m[1]; if (chuThuan(m[2])) cau.push(chuThuan(m[2]));
          sau.forEach((x) => cau.push(chuThuan(x.innerHTML)));
        }
        while (con[i + 1]?.tagName === "UL") { i++; [...con[i].children].forEach((x) => cau.push(chuThuan(x.innerHTML))); }
        phan.push(<LoiGiamKhao key={i} nhan={nhan.replace(/:\s*$/, "")} cau={cau} />);
        continue;
      }
      if (el.tagName === "P" && nh) { phan.push(<DoanNhan key={i} nhan={nh[1].replace(/:\s*$/, "")} than={nh[2]} />); continue; }
      const vs = el.tagName === "P" && /^\s*(Vì sao[^:]{0,20}):\s*([\s\S]*)$/.exec(h);
      if (vs) { phan.push(<DoanNhan key={i} nhan={vs[1]} than={vs[2]} />); continue; }
      const em = el.tagName === "P" && /^\s*<em>([\s\S]*?)<\/em>\s*$/.exec(h);
      if (em) {
        const chu = chuThuan(em[1]);
        phan.push(chu.length < 240
          ? <p key={i} lang="fr" className="m-0 rounded-2xl border-0 border-l-4 border-solid border-warn bg-warn-soft px-4 py-3 text-[15px] font-semibold italic leading-relaxed text-ink">{chu}<NutNghe cau={chu} /></p>
          : /mẫu/i.test(tieuDe || "") ? <TaiLieu key={i} html={el.outerHTML} nhan={tr("Bài mẫu", "Modèle", "Model answer")} nghe /> : <TaiLieu key={i} html={el.outerHTML} />);
        continue;
      }
      if (el.tagName === "OL") {
        phan.push(
          <ol key={i} className="m-0 grid list-none gap-2 p-0">
            {[...el.children].map((x, j) => (
              <li key={j} className="flex gap-3 rounded-2xl border border-solid border-line bg-surface p-3.5">
                <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-primary">{j + 1}</span>
                <span className="min-w-0 text-sm leading-[1.75] text-ink [&_strong]:font-extrabold"><DongPill html={x.innerHTML} /></span>
              </li>
            ))}
          </ol>
        );
        continue;
      }
      phan.push(<div key={i} className="text-[15px] leading-relaxed text-ink [&_p]:m-0 [&_ul]:my-1 [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: el.outerHTML }} />);
    }
  }
  return (
    <section>
      {tieuDe && <DauMuc tieuDe={ten} phu={ngoac} />}
      <div className="grid gap-3">{phan}</div>
    </section>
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
    // Mọi khối đoạn còn lại (tiêu đề có hoặc không chữ cái, lời dẫn, thẻ thí sinh, tài liệu [TP]/[JR]…).
    ra.push({ dung: <DoanDe tieuDe={p.tieuDe} con={p.con} html={k.html} /> });
  }
  if (tieuDeCho) ra.push({ dung: <DauMuc tieuDe={tieuDeCho} /> });
  return ra;
}

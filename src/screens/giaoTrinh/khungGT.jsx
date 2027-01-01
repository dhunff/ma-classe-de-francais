import React from "react";
import { AlertTriangle, BookMarked, BookOpen, Headphones, Lightbulb, MessagesSquare, Mic, Quote, Search, Drama, ListChecks } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { NutNghe } from "../../shared/docCau.jsx";
import { THE_NEN, DauThe, MAU_O } from "../../shared/TheNoiDung.jsx";
import { lopThe, treThe } from "../../shared/hocBang.jsx";
import { toTrongCau } from "../../shared/toNguPhap.js";

/* Chữ đã tô của bài ngữ pháp: mảnh [chữ, vai] từ shared/toNguPhap.js. Đậm đi kèm màu, để không chỉ dựa vào màu. */
const LOP_TO = { nho: "font-extrabold text-danger", chu: "font-bold text-primary" };
// Dấu « ? ! ; : » của tiếng Pháp có khoảng trắng trước: giữ dính vào chữ để không rớt một mình xuống dòng.
export const giuDau = (c) => String(c ?? "").replace(/ (?=[?!;:»])/g, "\u00a0");
export const ChuTo = ({ manh }) => manh.map(([x, v]) => [giuDau(x), v]).map(([c, v], i) => (v ? <span key={i} className={LOP_TO[v]}>{c}</span> : <React.Fragment key={i}>{c}</React.Fragment>));

/* Khuôn chung cho nội dung bài giáo trình (23/12, chủ dự án: « làm lại thiết kế phần giao diện nội dung kiến thức và
 * làm bài ở giáo trình cho đồng bộ đi »). Mỗi phần của bài là MỘT thẻ: ô màu theo vai trò + tiêu đề + nội dung, không
 * lồng thẻ viền trong thẻ viền. Màu theo VAI TRÒ và giống nhau ở mọi bài. KHÔNG đổi dữ liệu bài. */
const VAI = {
  tuVung: [ListChecks, MAU_O.luc], quyTac: [BookMarked, MAU_O.xanh], quanSat: [Search, MAU_O.tim], viDu: [Quote, MAU_O.luc],
  hoiThoai: [MessagesSquare, MAU_O.hong], vanBan: [BookOpen, MAU_O.troi], nghe: [Headphones, MAU_O.troi], phatAm: [Mic, MAU_O.cam],
  meo: [Lightbulb, MAU_O.cam], loi: [AlertTriangle, MAU_O.do], dongVai: [Drama, MAU_O.hong], danhGia: null,
};

export function MucGT({ vai = "quyTac", tieuDe, moTa, phai, children }) {
  const [Icon, mau] = VAI[vai] ?? (vai in VAI ? [] : VAI.quyTac);   // null: chỉ tiêu đề, không ô màu (25/12, chủ dự án)
  return (
    <section className={`${THE_NEN} min-w-0 !rounded-3xl p-4 sm:p-5`}>
      {tieuDe && !Icon && <h2 className="m-0 mb-3.5 text-base font-extrabold leading-snug text-ink">{tieuDe}</h2>}
      {tieuDe && Icon && <DauThe mau={mau} Icon={Icon} tieuDe={tieuDe} moTa={moTa} className="mb-3.5">{phai}</DauThe>}
      <div className="grid min-w-0 gap-3.5 [&>*]:!my-0 [&>*]:min-w-0">{children}</div>
    </section>
  );
}

const chuThuan = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

/* Vai của một phần, suy từ chữ trong tiêu đề. Không khớp thì coi là phần kiến thức (màu xanh). */
function vaiCua(t) {
  const s = t.toLowerCase();
  if (/ví dụ/.test(s)) return "viDu";
  if (/quy tắc/.test(s)) return "quyTac";
  if (/văn bản|email|hồ sơ|blog|tin nhắn|thư mời|bài đọc|quảng cáo|thông báo/.test(s)) return "vanBan";
  if (/đóng vai/.test(s)) return "dongVai";
  if (/mẫu câu/.test(s)) return "hoiThoai";
  if (/liaison|phụ âm|ngữ điệu|câu đọc nhanh|đọc chép|dictée|chính tả|cặp tối thiểu|từ luyện|nghe phân biệt|^âm /.test(s)) return "phatAm";
  return "quyTac";
}

/* Danh sách <ul> đơn: ví dụ tiếng Pháp thành thẻ có nút nghe; mục rất ngắn thành nhãn; còn lại thành dòng. */
function DanhSach({ html, thu = false, khoa }) {
  const to = (c) => { const m = khoa?.length ? toTrongCau(c, khoa) : null; return m ? <ChuTo manh={m} /> : giuDau(c); };
  const li = [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
  const vd = li.map((x) => /^<em>([^<]+)<\/em>\s*(?:\(([^()<]+)\))?\.?$/.exec(x));
  if (vd.every(Boolean)) return (
    <ul className="m-0 grid list-none gap-2.5 p-0" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 17rem), 1fr))" }}>
      {vd.map((m, i) => (
        <li key={i} className={lopThe(false) + " flex items-center gap-2.5 px-3.5 py-3"} style={treThe(i)}>
          <span className="min-w-0 flex-1"><span lang="fr" className="block text-[15px] font-bold leading-snug text-ink">{to(chuThuan(m[1]))}</span>{m[2] && <span className="mt-0.5 block text-sm text-soft">{chuThuan(m[2])}</span>}</span>
          <NutNghe cau={chuThuan(m[1])} lon />
        </li>
      ))}
    </ul>
  );
  if (li.length >= 5 && li.every((x) => chuThuan(x).length <= 24)) return (
    <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
      {li.map((x, i) => <li key={i} className="rounded-full bg-surface2 px-3.5 py-1.5 text-[15px] font-bold text-ink" dangerouslySetInnerHTML={{ __html: x }} />)}
    </ul>
  );
  return (
    <ul className={"m-0 grid list-none gap-2 p-0" + (thu ? " text-sm" : " text-[15px]")}>
      {li.map((x, i) => (
        <li key={i} className="flex gap-3 rounded-2xl bg-surface2 px-3.5 py-2.5 leading-relaxed text-ink">
          <span aria-hidden className="mt-[0.55em] h-2 w-2 shrink-0 rounded-full bg-primary" />
          <span className="min-w-0 [&_strong]:font-extrabold" dangerouslySetInnerHTML={{ __html: x }} />
        </li>
      ))}
    </ul>
  );
}

/* Danh sách đánh số <ol>: các bước, mẹo. Số trong vòng tròn, mỗi bước một ô (01/01/2027). */
const CacBuoc = ({ html }) => (
  <ol className="m-0 grid list-none gap-2 p-0 text-[15px]">
    {[...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m, i) => (
      <li key={i} className="flex gap-3 rounded-2xl border border-solid border-line bg-surface px-3.5 py-3 leading-relaxed text-ink">
        <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-on-primary">{i + 1}</span>
        <span className="min-w-0 pt-0.5 [&_strong]:font-extrabold" dangerouslySetInnerHTML={{ __html: m[1].trim() }} />
      </li>
    ))}
  </ol>
);

const dai0 = (m) => chuThuan(m).length;
const dai = (m) => (m.match(/<em>[\s\S]*?<\/em>/g) || []).map(chuThuan).join(" ").length;

/* Thân một khối đoạn (đã bỏ <h3> đầu): cắt theo <h3> và <ul> đơn, phần chữ còn lại giữ nguyên HTML. Đoạn văn chủ yếu
   là tiếng Pháp (<em>) thành khung tài liệu, chữ đứng cho dễ đọc. */
export function ThanDoan({ html, khoa }) {
  const manh = String(html).split(/(<h3>[\s\S]*?<\/h3>|<ul>(?:(?!<\/?ul>)[\s\S])*<\/ul>|<ol>(?:(?!<\/?ol>)[\s\S])*<\/ol>|<p>[\s\S]*?<\/p>)/).filter((m) => m.trim());
  // Đoạn <p> liền nhau cùng loại (tiếng Pháp hay lời giảng) gộp lại, để bài đọc là một khung và lời dặn đứng riêng.
  const gom = [];
  for (const m of manh) {
    const doan = /^<p>/.test(m), phapNhieu = doan && dai(m) > dai0(m) * 0.75, truoc = gom[gom.length - 1];
    if (doan && truoc?.doan && truoc.phap === phapNhieu) truoc.html += m;
    else gom.push({ html: m, doan, phap: phapNhieu });
  }
  // <ul> lồng nhau (nếu có) thì không cắt được an toàn: dựng nguyên khối.
  if (/<li>(?:(?!<\/li>)[\s\S])*<[uo]l>/.test(html)) return <div className="mcf-bai-hoc text-[15px] leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: html }} />;
  return gom.map(({ html: m, phap }, i) => {
    if (/^<h3>/.test(m)) return <h3 key={i} className="m-0 mt-1 text-[15px] font-extrabold text-ink" dangerouslySetInnerHTML={{ __html: m.replace(/<\/?h3>/g, "") }} />;
    if (/^<ul>/.test(m)) return <DanhSach key={i} html={m} khoa={khoa} />;
    if (/^<ol>/.test(m)) return <CacBuoc key={i} html={m} />;
    if (phap && dai(m) > 120) return (
      <div key={i} lang="fr" className="rounded-2xl bg-surface2 p-4 text-[15px] leading-[1.8] text-ink sm:px-5 [&_p]:m-0 [&_p+p]:mt-2.5 [&_strong]:font-extrabold" dangerouslySetInnerHTML={{ __html: m.replace(/<\/?em>/g, "") }} />
    );
    return <div key={i} className="mcf-bai-hoc text-[15px] leading-relaxed text-ink [&_p]:m-0 [&_p+p]:mt-2" dangerouslySetInnerHTML={{ __html: m }} />;
  });
}

/* Gom khối của bài thành các phần. Khối `doan` mở đầu bằng <h3> mở một phần mới; bảng, mẫu câu, đoạn không tiêu đề, thẻ
   đóng vai đi liền sau thuộc về phần đó. Mọi loại khối khác tự là một phần. */
const VAO_CHUNG = new Set(["doan", "bang", "mauCau", "dongVaiAI", "luyenNoi", "chuCai", "dau", "ipa", "vidu"]);
export function gomMuc(khoi, tuVung = false) {
  const ra = [];
  let mo = null;
  for (const k of khoi) {
    if (!VAO_CHUNG.has(k.loai)) { mo = null; ra.push({ rieng: k }); continue; }
    const m = k.loai === "doan" && /^\s*<h3>([\s\S]*?)<\/h3>([\s\S]*)$/.exec(k.html);
    if (m) {
      const ten = chuThuan(m[1]);
      mo = { vai: vaiCua(ten), tieuDe: ten, con: m[2].trim() ? [{ loai: "doan", html: m[2], coDau: true }] : [] };
      ra.push(mo); continue;
    }
    const ten = k.loai === "bang" && k.tieuDe;
    if (ten || !mo) {
      const bangTu = k.loai === "bang" && tuVung;
      mo = { vai: bangTu ? "tuVung" : ten ? vaiCua(ten) : k.loai === "dongVaiAI" ? "dongVai" : "quyTac",
        tieuDe: ten || (bangTu ? tr("Từ cần nhớ", "Mots à retenir", "Words to learn") : null), con: [] };
      ra.push(mo);
    }
    mo.con.push(ten ? { ...k, tieuDe: null } : k);
  }
  return ra;
}

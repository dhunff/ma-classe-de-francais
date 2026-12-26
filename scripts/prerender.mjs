/* Dựng sẵn HTML cho trang công khai sau `vite build` (18/10, việc C2).
 *
 * Mỗi route trong DUONG_DAN (src/prerender.jsx) thành dist/<route>/index.html:
 * nội dung trang đã dựng nằm sẵn trong #root, kèm <title>, mô tả, canonical,
 * Open Graph và JSON-LD lấy từ chính useSeo của trang. Vercel phục vụ file tĩnh
 * TRƯỚC rewrite về /index.html, nên bot nhận bản dựng sẵn; người dùng vẫn chạy
 * SPA như cũ (main.jsx dựng lại từ đầu).
 *
 * Hỏng ở đây thì build DỪNG: một trang công khai trắng trơn trước mắt Google
 * tệ hơn là deploy thất bại và được báo ngay. */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";

const GOC = "https://www.fracile.vn";
/* Vài module gắn vào window / đọc localStorage ngay lúc nạp (storageShim, i18n).
   Cho chúng một bản giả tối thiểu; document thì CỐ Ý không giả, để useSeo biết
   mình đang ở bước dựng sẵn. Ngôn ngữ mặc định là vi. */
const kho = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() }; };
globalThis.window ??= globalThis;
globalThis.localStorage ??= kho();
globalThis.sessionStorage ??= kho();
globalThis.addEventListener ??= () => {};
globalThis.removeEventListener ??= () => {};
const { render, DUONG_DAN } = await import(pathToFileURL(path.resolve("dist-ssr/prerender.js")).href);
const khuon = readFileSync("dist/index.html", "utf8");
/* Trang chủ « / » cũng dựng sẵn (18/10): trước đó Google nhận một trang trắng ở đúng
   địa chỉ người ta tìm tên thương hiệu. Nhưng dist/index.html còn là bản dự phòng cho
   MỌI route SPA, nên giữ bản sạch ở dist/app.html và vercel.json rewrite về đó. */
/* 26/12: màn chờ nằm sẵn trong HTML. Trước đó #root rỗng cho tới khi tải xong mã chính, nên F5 ở /etudiant/* trắng
   trang cả giây, mạng chậm thì lâu hơn. React dựng xong là tự thay. Nút tải lại do public/khoi-dong.js bật. */
const MAN_CHO = `<div id="mcf-khoi-dong" style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:#F1F5F9;color:#1E3A8A;font-family:'Plus Jakarta Sans',system-ui,sans-serif;text-align:center"><img src="/logo-fracile.webp" alt="FRACILE" width="72" height="72" style="object-fit:contain"><p role="status" style="margin:0;font-weight:700;font-size:16px">Đang tải…</p><div data-nut hidden><p style="margin:0 0 12px;font-size:15px;color:#334155">Trang tải lâu hơn bình thường. Kiểm tra mạng rồi tải lại.</p><button type="button" style="border:0;border-radius:999px;background:#2563EB;color:#fff;font:700 15px 'Plus Jakarta Sans',system-ui,sans-serif;padding:12px 24px;cursor:pointer">Tải lại trang</button></div></div>`;
writeFileSync("dist/app.html", khuon.replace('<div id="root"></div>', `<div id="root">${MAN_CHO}</div>`));
if (!khuon.includes('<div id="root"></div>')) throw new Error("dist/index.html không có <div id=\"root\"></div>");

const thoat = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

let dem = 0;
for (const url of DUONG_DAN) {
  const { html, seo } = render(url);
  if (!html || html.length < 200) throw new Error(`${url}: HTML dựng ra quá ngắn (${html?.length ?? 0} ký tự)`);
  let trang = khuon.replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  if (seo?.tieuDe) {
    trang = trang.replace(/<title>[^<]*<\/title>/, `<title>${thoat(seo.tieuDe)}</title>`);
    if (seo.moTa) trang = trang.replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${thoat(seo.moTa)}" />`);
    const lien = GOC + (seo.duongDan ?? url);
    const them = [
      `<link rel="canonical" href="${thoat(lien)}" />`,
      `<meta property="og:title" content="${thoat(seo.tieuDe)}" />`,
      `<meta property="og:description" content="${thoat(seo.moTa)}" />`,
      `<meta property="og:type" content="article" />`,
      `<meta property="og:url" content="${thoat(lien)}" />`,
      seo.jsonLd ? `<script type="application/ld+json" id="seo-jsonld-tinh">${JSON.stringify(seo.jsonLd).replace(/</g, "\\u003c")}</script>` : "",
    ].join("\n    ");
    trang = trang.replace("</head>", `    ${them}\n  </head>`);
  }
  const thuMuc = path.join("dist", url);
  mkdirSync(thuMuc, { recursive: true });
  writeFileSync(path.join(thuMuc, "index.html"), trang);
  dem++;
}
console.log(`prerender: ${dem} trang`);

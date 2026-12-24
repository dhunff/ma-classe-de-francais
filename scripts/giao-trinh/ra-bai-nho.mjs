/* Rà mọi bảng tương tác của giáo trình (khối "bang" và "mauCau" trong src/content/giaoTrinh/a1/doc*.js)
 * xem có sinh được bài nhỏ không, và mỗi nhóm có những dạng nào. Dùng ĐÚNG phanTichBang + lapLuot mà
 * giao diện dùng. Ghi kết quả ra docs/bai-nho-ra-soat.md.
 *
 *   node scripts/giao-trinh/ra-bai-nho.mjs            # in tóm tắt + ghi file
 *   node scripts/giao-trinh/ra-bai-nho.mjs --kiem     # thoát mã 1 nếu bảng chia nhóm nào dưới 4 dạng
 */
import { readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chiaDoan, phanTichBang, TU_TOI_DA } from "../../src/shared/baiNho/phanTichBang.js";
import { lapLuot } from "../../src/shared/baiNho/chonDang.js";

const goc = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const thuMuc = join(goc, "src", "content", "giaoTrinh", "a1");
const BANG_NGAN = 3;
const COT_MAU_CAU = ["Chức năng", "Lịch sự (vous)", "Thân mật (tu)"];   // như KhoiGiaoTrinh.jsx

// Hạt ngẫu nhiên cố định để kết quả rà soát không đổi giữa các lần chạy.
let hat = 12345;
const rand = () => ((hat = (hat * 1103515245 + 12345) % 2147483648) / 2147483648);

const dong = [];
let khongDat = 0, quaTu = 0;
const tom = { bang: 0, coBai: 0, khong: 0 };
for (const f of readdirSync(thuMuc).filter((x) => /^doc.*\.js$/.test(x)).sort()) {
  const mod = await import(pathToFileURL(join(thuMuc, f)).href);
  for (const [ten, khoi] of Object.entries(mod)) {
    for (const [maBai, ds] of Object.entries(khoi)) {
      (Array.isArray(ds) ? ds : []).forEach((k, viTri) => {
        if (k.traCuu || (k.loai !== "bang" && k.loai !== "mauCau")) return;
        const bang = k.loai === "mauCau" ? { ...k, cot: COT_MAU_CAU } : k;
        const n = (bang.hang || []).length;
        if (n < BANG_NGAN) return;
        tom.bang++;
        const pt = phanTichBang(bang);
        const nhan = `${maBai} #${viTri}${k.tieuDe ? ` « ${k.tieuDe} »` : ""} (${f}, ${ten})`;
        const doan = chiaDoan(n, pt.tuGoc);   // như BangTuongTac: theo dòng, thêm nhóm khi quá TU_TOI_DA từ
        const chia = !!doan;
        let lyDo = "";
        const rieng = pt.chiaDongTu || pt.danhMuc || pt.gop || pt.bangSo || pt.haiNua;
        if (pt.lich) lyDo = "bảng lịch, thời khoá biểu hay thực đơn: tài liệu đọc hiểu, không phải bảng từ";
        else if (rieng) { if (pt.tuGoc.length < 2) lyDo = "dưới 2 từ tách được"; }
        else if (pt.jNghia == null) lyDo = "không có cột thứ hai để ghép (cột nghĩa hay cột có chữ ở ≥ 60 % dòng)";
        else if (!pt.dsTatCa.length) lyDo = "không có cột tiếng Pháp";
        else if (pt.tuGoc.length < 2) lyDo = "dưới 2 dòng vừa có tiếng Pháp vừa có ô ghép";
        if (!lyDo && !chia && pt.tuGoc.length < BANG_NGAN) lyDo = "bảng ngắn có dưới 3 từ ghép được";
        if (lyDo) { tom.khong++; dong.push(`| ${nhan} | ${n} | không | ${lyDo} |`); return; }
        tom.coBai++;
        const cacNhom = chia
          ? doan.map(([a, b]) => pt.tuGoc.filter((t) => t.dong >= a && t.dong < b)).filter((x) => x.length >= 2)
          : [pt.tuGoc];
        const dang = new Set();
        let itNhat = 99;
        for (const nhom of cacNhom) {
          for (const lan of [0, 1]) {
            const ke = lapLuot(nhom, { xep: pt.xep, lan, rand }).filter((h) => h.tu.length);
            ke.forEach((h) => dang.add(h.dang));
            itNhat = Math.min(itNhat, new Set(ke.map((h) => h.dang)).size);
          }
        }
        if (itNhat < 4) khongDat++;
        if (chia && cacNhom.some((x) => x.length > TU_TOI_DA)) quaTu++;
        const chiTiet = `${chia ? `${cacNhom.length} nhóm + tổng hợp` : "bảng ngắn"}; ${pt.chiaDongTu ? "chia động từ: « động từ · chủ ngữ » ↔ dạng chia" : pt.gop ? "ô gộp: từ ↔ nghĩa trong ô" : pt.bangSo ? "bảng số: chữ ↔ số, mỗi số một từ" : pt.haiNua ? `hai nửa xếp chồng; ghép « ${pt.nhanCot.phap} » ↔ « ${pt.nhanCot.doi} »` : `ghép « ${pt.nhanCot.phap} » ↔ « ${pt.nhanCot.doi} »`}; dạng: ${[...dang].join(", ")}${pt.xep ? `; xếp theo ${pt.xep.kieu}` : ""}${pt.tuGoc.some((t) => t.viDu) ? "; có câu ví dụ" : ""}`;
        dong.push(`| ${nhan} | ${n} | có | ${chiTiet}${itNhat < 4 ? " (DƯỚI 4 DẠNG)" : ""} |`);
      });
    }
  }
}

const md = `# Rà soát bài nhỏ trong giáo trình A1

Sinh bởi \`node scripts/giao-trinh/ra-bai-nho.mjs\` (dùng đúng phanTichBang + lapLuot của giao diện). Chỉ xét bảng từ 3 dòng.
Chưa có giáo trình A2 trong \`src/content/giaoTrinh/\` nên chưa rà A2.

Tổng: ${tom.bang} bảng, ${tom.coBai} bảng có bài nhỏ, ${tom.khong} bảng không có.

| Bảng | Số dòng | Bài nhỏ | Chi tiết / lý do |
|---|---|---|---|
${dong.join("\n")}
`;
writeFileSync(join(goc, "docs", "bai-nho-ra-soat.md"), md);
console.log(`${tom.bang} bảng: ${tom.coBai} có bài nhỏ, ${tom.khong} không. Lượt dưới 4 dạng: ${khongDat}. Bảng có nhóm quá ${TU_TOI_DA} từ: ${quaTu}. Ghi docs/bai-nho-ra-soat.md`);
if (process.argv.includes("--kiem") && (khongDat || quaTu)) process.exit(1);

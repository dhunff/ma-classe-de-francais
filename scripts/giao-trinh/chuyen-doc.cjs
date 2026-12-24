/* Chuyển phần ĐỌC của một file giáo trình (máy dựng Word trong ./nguon) thành khối FRACILE.
 *
 * node scripts/giao-trinh/chuyen-doc.cjs p0  > src/content/giaoTrinh/a1/docP0.js
 * node scripts/giao-trinh/chuyen-doc.cjs cd1 > src/content/giaoTrinh/a1/docCd1.js
 *
 * Bài tập (EX có tiêu đề) và đáp án KHÔNG vào đây: chúng lên bảng exercises qua scripts/nhap
 * (đáp án chỉ nằm ở máy chủ). Câu « Quan sát » (EX không tiêu đề, không đáp án) giữ trong phần đọc.
 * Ghi chú cho giáo viên, nhãn [CẦN KIỂM TRA], chỗ [HÌNH: …] và mục đáp án, phụ lục bị bỏ.
 *
 * File sinh ra là dữ liệu đã duyệt: SỬA TAY Ở ĐÓ, đừng chạy lại lệnh này đè lên khi đã sửa
 * (chạy ra file khác rồi so). Mỗi lần chạy in danh sách chỗ đã bỏ ra stderr để người duyệt đọc. */
const path = require("path");
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");

const CAU_HINH = {
  p0: {
    nguon: "a1_p0.cjs", ten: "KHOI_P0",
    // khoá: số mục (h1) hoặc mục con (h2); giá trị: mã bài, hoặc null để bỏ
    ban: { 1: "a1-p0-delf-la-gi", 2: "a1-p0-cau-truc", 3: "a1-p0-cham-diem", 4: "a1-p0-de-mau", 5: "a1-p0-chien-luoc", 6: "a1-p0-ngay-thi", 7: "a1-p0-sinh-ton", 8: null, 9: null },
  },
  cd1: {
    nguon: "a1_cd1.cjs", ten: "KHOI_CD1",
    ban: {
      0: "a1-cd1-khoi-dong", 1: "a1-cd1-khoi-dong",
      "2.1": "a1-cd1-tv-chao-hoi", "2.2": "a1-cd1-tv-lich-su", "2.3": "a1-cd1-tv-chu-cai", "2.4": "a1-cd1-tv-so",
      "2.5": "a1-cd1-tv-quoc-gia", "2.6": "a1-cd1-tv-nghe-nghiep", "2.7": "a1-cd1-tv-truong-lop", "2.8": "a1-cd1-tv-phieu", "2.9": null,
      "3.1": "a1-cd1-np-dai-tu", "3.2": "a1-cd1-np-etre-avoir", "3.3": "a1-cd1-np-er", "3.4": "a1-cd1-np-giong", "3.5": "a1-cd1-np-cau-hoi",
      4: "a1-cd1-giao-tiep", 5: "a1-cd1-ngu-am", 6: "a1-cd1-doc-hieu",
      "7.1": "a1-cd1-de-noi-1", "7.2": "a1-cd1-de-viet-1", "7.3": "a1-cd1-de-nghe",
      8: "a1-cd1-kiem-tra", 9: null, 10: "a1-cd1-tu-danh-gia", 11: "a1-cd1-tong-ket", 12: null, 13: null,
    },
  },
  // CĐ2, CĐ3: mục 8 là « Ôn lại » (có bài tập riêng), mục 9 là bài kiểm tra (chỉ phần dẫn lên trang).
  cd2: {
    nguon: "a1_cd2.cjs", ten: "KHOI_CD2",
    ban: {
      0: "a1-cd2-khoi-dong", 1: "a1-cd2-khoi-dong",
      "2.1": "a1-cd2-tv-gia-dinh", "2.2": "a1-cd2-tv-hon-nhan", "2.3": "a1-cd2-tv-ngoai-hinh", "2.4": "a1-cd2-tv-tinh-cach",
      "2.5": "a1-cd2-tv-vat-nuoi", "2.6": "a1-cd2-tv-ban-be", "2.7": null,
      "3.1": "a1-cd2-np-so-huu", "3.2": "a1-cd2-np-mao-tu", "3.3": "a1-cd2-np-tinh-tu", "3.4": "a1-cd2-np-vi-tri", "3.5": "a1-cd2-np-cest",
      4: "a1-cd2-giao-tiep", 5: "a1-cd2-ngu-am", 6: "a1-cd2-doc-hieu",
      "7.1": "a1-cd2-de-doc", "7.2": "a1-cd2-de-noi-1", "7.3": "a1-cd2-de-nghe",
      8: "a1-cd2-on-lai", 9: "a1-cd2-kiem-tra", 10: "a1-cd2-tu-danh-gia", 11: "a1-cd2-tong-ket", 12: null, 13: null,
    },
  },
  cd3: {
    nguon: "a1_cd3.cjs", ten: "KHOI_CD3",
    ban: {
      0: "a1-cd3-khoi-dong", 1: "a1-cd3-khoi-dong",
      "2.1": "a1-cd3-tv-gio", "2.2": "a1-cd3-tv-ngay", "2.3": "a1-cd3-tv-hoat-dong", "2.4": "a1-cd3-tv-viec-nha",
      "2.5": "a1-cd3-tv-thoi-gian-bieu", "2.6": "a1-cd3-tv-tan-suat", "2.7": null,
      "3.1": "a1-cd3-np-er-doi", "3.2": "a1-cd3-np-phan-than", "3.3": "a1-cd3-np-faire-aller", "3.4": "a1-cd3-np-hoi-gio", "3.5": "a1-cd3-np-gioi-tu",
      4: "a1-cd3-giao-tiep", 5: "a1-cd3-ngu-am", 6: "a1-cd3-doc-hieu",
      "7.1": "a1-cd3-de-nghe", "7.2": "a1-cd3-de-doc",
      8: "a1-cd3-on-lai", 9: "a1-cd3-kiem-tra", 10: "a1-cd3-tu-danh-gia", 11: "a1-cd3-tong-ket", 12: null, 13: null,
    },
  },
  cd4: {
    nguon: "a1_cd4.cjs", ten: "KHOI_CD4",
    ban: {
      0: "a1-cd4-khoi-dong", 1: "a1-cd4-khoi-dong",
      "2.1": "a1-cd4-tv-rau-qua", "2.2": "a1-cd4-tv-thit-ca", "2.3": "a1-cd4-tv-do-uong", "2.4": "a1-cd4-tv-nha-hang",
      "2.5": "a1-cd4-tv-cua-hang", "2.6": "a1-cd4-tv-don-vi", "2.7": "a1-cd4-tv-tien", "2.8": "a1-cd4-tv-so-thich", "2.9": null,
      "3.1": "a1-cd4-np-bo-phan", "3.2": "a1-cd4-np-pas-de", "3.3": "a1-cd4-np-so-luong", "3.4": "a1-cd4-np-vouloir", "3.5": "a1-cd4-np-combien",
      4: "a1-cd4-giao-tiep", 5: "a1-cd4-ngu-am", 6: "a1-cd4-doc-hieu",
      "7.1": "a1-cd4-de-noi-3", "7.2": "a1-cd4-de-nghe",
      8: "a1-cd4-on-lai", 9: "a1-cd4-kiem-tra", 10: "a1-cd4-tu-danh-gia", 11: "a1-cd4-tong-ket", 12: null, 13: null,
    },
  },
  cd5: {
    nguon: "a1_cd5.cjs", ten: "KHOI_CD5",
    ban: {
      0: "a1-cd5-khoi-dong", 1: "a1-cd5-khoi-dong",
      "2.1": "a1-cd5-tv-noi-cong-cong", "2.2": "a1-cd5-tv-cua-hang", "2.3": "a1-cd5-tv-phuong-tien", "2.4": "a1-cd5-tv-chi-duong",
      "2.5": "a1-cd5-tv-ve-tau", "2.6": "a1-cd5-tv-bien-bao", "2.7": "a1-cd5-tv-quanh-truong", "2.8": null,
      "3.1": "a1-cd5-np-gioi-tu", "3.2": "a1-cd5-np-au-du", "3.3": "a1-cd5-np-aller-venir", "3.4": "a1-cd5-np-menh-lenh", "3.5": "a1-cd5-np-il-y-a",
      4: "a1-cd5-giao-tiep", 5: "a1-cd5-ngu-am", 6: "a1-cd5-doc-hieu",
      "7.1": "a1-cd5-de-nghe", "7.2": "a1-cd5-de-doc",
      8: "a1-cd5-on-lai", 9: "a1-cd5-kiem-tra", 10: "a1-cd5-tu-danh-gia", 11: "a1-cd5-tong-ket", 12: null, 13: null,
    },
  },
  cd6: {
    nguon: "a1_cd6.cjs", ten: "KHOI_CD6",
    ban: {
      0: "a1-cd6-khoi-dong", 1: "a1-cd6-khoi-dong",
      "2.1": "a1-cd6-tv-nha-o", "2.2": "a1-cd6-tv-phong", "2.3": "a1-cd6-tv-do-dac", "2.4": "a1-cd6-tv-bep", "2.5": "a1-cd6-tv-mau-sac",
      "2.6": "a1-cd6-tv-mieu-ta", "2.7": "a1-cd6-tv-thue-nha", "2.8": "a1-cd6-tv-phong-ngu", "2.9": "a1-cd6-tv-lop-hoc", "2.10": null,
      "3.1": "a1-cd6-np-gioi-tu", "3.2": "a1-cd6-np-il-y-a", "3.3": "a1-cd6-np-mau-sac", "3.4": "a1-cd6-np-chi-dinh", "3.5": "a1-cd6-np-hoi-nha",
      4: "a1-cd6-giao-tiep", 5: "a1-cd6-ngu-am", 6: "a1-cd6-doc-hieu",
      "7.1": "a1-cd6-de-doc", "7.2": "a1-cd6-de-viet-2",
      8: "a1-cd6-on-lai", 9: "a1-cd6-kiem-tra", 10: "a1-cd6-tu-danh-gia", 11: "a1-cd6-tong-ket", 12: null, 13: null,
    },
  },
  cd7: {
    nguon: "a1_cd7.cjs", ten: "KHOI_CD7",
    ban: {
      0: null,
      "2.1": "a1-cd7-tv-the-thao", "2.2": "a1-cd7-tv-nghe-thuat", "2.3": "a1-cd7-tv-giai-tri", "2.4": "a1-cd7-tv-so-thich", "2.5": "a1-cd7-tv-thoi-tiet",
      "2.6": "a1-cd7-tv-mua", "2.7": "a1-cd7-tv-dang-ky", "2.8": "a1-cd7-tv-cau-lac-bo", "2.9": null,
      "3.1": "a1-cd7-np-jouer-faire", "3.2": "a1-cd7-np-aimer", "3.3": "a1-cd7-np-savoir-devoir", "3.4": "a1-cd7-np-thoi-tiet", "3.5": "a1-cd7-np-cau-hoi",
      4: "a1-cd7-giao-tiep", 5: "a1-cd7-ngu-am", 6: "a1-cd7-doc-hieu",
      "7.1": "a1-cd7-de-viet-2", "7.2": "a1-cd7-de-noi-2",
      8: "a1-cd7-on-lai", 9: "a1-cd7-kiem-tra", 10: "a1-cd7-tu-danh-gia", 11: "a1-cd7-tong-ket", 12: null, 13: null,
    },
  },
  cd8: {
    nguon: "a1_cd8.cjs", ten: "KHOI_CD8",
    ban: {
      0: null,
      "2.1": "a1-cd8-tv-quan-ao", "2.2": "a1-cd8-tv-phu-kien", "2.3": "a1-cd8-tv-ta-quan-ao", "2.4": "a1-cd8-tv-cua-hang", "2.5": "a1-cd8-tv-co-the",
      "2.6": "a1-cd8-tv-om", "2.7": "a1-cd8-tv-bac-si", "2.8": "a1-cd8-tv-phong-y-te", "2.9": null,
      "3.1": "a1-cd8-np-mettre", "3.2": "a1-cd8-np-avoir-mal", "3.3": "a1-cd8-np-so-sanh", "3.4": "a1-cd8-np-loi-khuyen", "3.5": "a1-cd8-np-dai-tu",
      4: "a1-cd8-giao-tiep", 5: "a1-cd8-ngu-am", 6: "a1-cd8-doc-hieu",
      "7.1": "a1-cd8-de-nghe-4", "7.2": "a1-cd8-de-noi-3",
      8: "a1-cd8-on-lai", 9: "a1-cd8-kiem-tra", 10: "a1-cd8-tu-danh-gia", 11: "a1-cd8-tong-ket", 12: null, 13: null,
    },
  },
  cd9: {
    nguon: "a1_cd9.cjs", ten: "KHOI_CD9",
    ban: {
      0: null,
      "2.1": "a1-cd9-tv-thoi-gian", "2.2": "a1-cd9-tv-le-hoi", "2.3": "a1-cd9-tv-ky-nghi", "2.4": "a1-cd9-tv-hanh-ly", "2.5": "a1-cd9-tv-hoat-dong", "2.6": "a1-cd9-tv-du-dinh", "2.7": "a1-cd9-tv-cong-viec", "2.8": "a1-cd9-tv-truong-hoc", "2.9": null,
      "3.1": "a1-cd9-np-futur-proche", "3.2": "a1-cd9-np-thoi-gian", "3.3": "a1-cd9-np-passe-avoir", "3.4": "a1-cd9-np-passe-etre", "3.5": "a1-cd9-np-mong-muon",
      4: "a1-cd9-giao-tiep", 5: "a1-cd9-ngu-am", 6: "a1-cd9-doc-hieu",
      "7.1": "a1-cd9-de-viet-2", "7.2": "a1-cd9-de-doc",
      8: "a1-cd9-on-lai", 9: "a1-cd9-kiem-tra", 10: "a1-cd9-tu-danh-gia", 11: "a1-cd9-tong-ket", 12: null, 13: null,
    },
  },
};

const ma = process.argv[2];
const ch = CAU_HINH[ma];
if (!ch) { console.error("Dùng: chuyen-doc.cjs " + Object.keys(CAU_HINH).join("|")); process.exit(1); }
const tam = path.join(os.tmpdir(), `gt-${ma}-${process.pid}.json`);
execFileSync(process.execPath, [path.join(__dirname, "trich-ngu-nghia.cjs"), path.join(__dirname, "nguon", ch.nguon), tam], { stdio: ["ignore", "ignore", "inherit"] });
const ev = JSON.parse(fs.readFileSync(tam, "utf8"));
fs.unlinkSync(tam);

const boQua = [];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const bo = (s) => String(s).replace(/\s*\*{0,2}\[CẦN KIỂM TRA\]\*{0,2}/g, "").trim();
// **đậm**, _nghiêng_ như hàm runs() của máy dựng; « ___ » là chỗ trống, §U là dấu gạch dưới thật.
function html(s) {
  let b = false, i = false, ra = "";
  for (const m of bo(s).split(/(\*\*|___|_)/)) {
    if (!m) continue;
    if (m === "**") { ra += b ? "</strong>" : "<strong>"; b = !b; continue; }
    if (m === "_") { ra += i ? "</em>" : "<em>"; i = !i; continue; }
    ra += esc(m.replace(/§U/g, "_"));
  }
  if (i) ra += "</em>"; if (b) ra += "</strong>";
  return ra;
}
const tron = (s) => bo(s).replace(/\*\*|(?<![_\w])_(?!_)|(?<!_)_(?![_\w])/g, "").replace(/§U/g, "_").trim();
const NHAN = /\s*\[(TP|JR)\]/;
const nhan = (s) => (s.match(NHAN) || [])[1] || null;
const boNhan = (s) => s.replace(NHAN, "").replace(/\s+/g, " ").trim();
const soMuc = (s) => (s.match(/^(\d+(?:\.\d+)?)[.\s]/) || [])[1];

const KHOI = {};
let bai = null, dt2 = null, dt3 = null, doan = [], loaiDs = null;
// Tiêu đề chờ: chỉ in khi theo sau có nội dung (mục chỉ có bài tập thì tiêu đề bỏ theo).
let cho = [];
const dt = () => dt3 || dt2;
const dayThang = (k) => { if (!bai) return; const d = dt(); (KHOI[bai] ||= []).push(d ? { ...k, doiTuong: d } : k); };
const day = (k) => { if (cho.length) { dayThang({ loai: "doan", html: cho.map((h) => h.html).join("") }); cho = []; } dayThang(k); };
const mo = () => { if (cho.length) { doan.unshift(...cho.map((h) => h.html)); cho = []; } };
const dongDs = () => { if (loaiDs) { doan.push(`</${loaiDs}>`); loaiDs = null; } };
const xa = () => { dongDs(); if (doan.length) dayThang({ loai: "doan", html: doan.join("") }); doan = []; };
const moDs = (t) => { mo(); if (loaiDs !== t) { dongDs(); doan.push(`<${t}>`); loaiDs = t; } };
const tieuDe = (cap, h) => { xa(); cho = cho.filter((x) => x.cap < cap); cho.push({ cap, html: `<h3>${h}</h3>` }); };

for (let i = 0; i < ev.length; i++) {
  const e = ev[i];
  if (e.k === "h1" || e.k === "h2") {
    xa(); dt3 = null;
    const k = soMuc(e.x);
    const coKhoa = k != null && Object.prototype.hasOwnProperty.call(ch.ban, k);
    cho = [];
    if (e.k === "h1") {
      dt2 = null;
      bai = coKhoa ? ch.ban[k] : null;
      if (!coKhoa) boQua.push("Mục không ánh xạ, bỏ: " + e.x);
      else if (!bai) boQua.push("Bỏ mục: " + e.x);
      continue;
    }
    dt2 = nhan(e.x);
    if (coKhoa) {
      // Mục con có bài riêng: tên bài đã là tiêu đề trang, không lặp lại.
      bai = ch.ban[k];
      if (!bai) boQua.push("Bỏ mục (bài tập lên kho): " + e.x);
      continue;
    }
    if (bai) tieuDe(2, html(boNhan(e.x.replace(/^\d+(\.\d+)?\s+/, ""))));
    continue;
  }
  if (!bai) continue;
  switch (e.k) {
    case "h3": {
      xa();
      dt3 = nhan(e.x);
      if (/^Bản dịch$/.test(e.x)) break; // đã gộp vào hội thoại
      const am = e.x.match(/\[AUDIO: ([^\]]+)\]/);
      if (am) { boQua.push(`Audio ${am[1]} (${bai}): khối audio chưa có tệp`); }
      tieuDe(3, html(boNhan(e.x.replace(/\s*\[AUDIO: [^\]]+\]/, ""))));
      break;
    }
    case "p": {
      if (/^\[HÌNH:/.test(e.x.trim())) { boQua.push(`Hình (${bai}): ${e.x.slice(0, 90)}…`); break; }
      if (/^\[AUDIO: /.test(e.x.trim())) { boQua.push(`Audio (${bai}): ${e.x.slice(0, 90)}`); break; }
      mo(); dongDs(); doan.push(`<p>${html(e.x)}</p>`);
      break;
    }
    case "b": moDs("ul"); doan.push(`<li>${html(e.x)}</li>`); break;
    case "n": {
      if (ev[i - 1]?.k !== "n" || ev[i - 1]?.ref !== e.ref) dongDs();
      moDs("ol"); doan.push(`<li>${html(e.x)}</li>`); break;
    }
    case "note": {
      if (/giáo viên|Nguồn|CẦN KIỂM TRA|Bản chép lời/i.test(e.label)) { boQua.push(`Ghi chú « ${e.label} » (${bai})`); break; }
      xa();
      day({ loai: "luuY", tieuDe: tron(e.label).replace(/:$/, ""), ds: [html(e.x)] });
      break;
    }
    case "table": {
      xa();
      const h = e.head.map(tron);
      const hang = e.rows.map((r) => r.map(tron));
      if (/^Câu sai/.test(h[0]) && h.length === 3) {
        // Khối lỗi đã có nhãn « Lỗi người Việt hay mắc »: bỏ tiêu đề trùng ngay trên nó.
        if (cho.length && /Người Việt hay sai/.test(cho[cho.length - 1].html)) cho.pop();
        day({ loai: "loi", ds: hang }); break;
      }
      if (/^Chức năng/.test(h[0]) && /Lịch sự/.test(h[1])) { day({ loai: "mauCau", hang }); break; }
      if (/^Je peux/.test(h[0])) { day({ loai: "tuDanhGia", muc: hang.map((r, j) => { const m = r[0].match(/^(.*?)\s*\((.*)\)\s*$/); return { ma: "m" + (j + 1), fr: m ? m[1] : r[0], vi: m ? m[2] : "" }; }) }); break; }
      if (h[1] === "Điền thông tin") { day({ loai: "bang", cot: [h[0]], hang: hang.map((r) => [r[0]]) }); break; }
      day({ loai: "bang", cot: h, hang });
      break;
    }
    case "dlg": {
      xa();
      const dich = ev[i + 1]?.k === "h3" && ev[i + 1].x === "Bản dịch" && ev[i + 2]?.k === "p" ? tron(ev[i + 2].x).split(" • ") : [];
      if (dich.length) i += 2;
      const luot = e.lines.map((l, j) => {
        const m = l.match(/^\*\*(.+?)\s*:\*\*\s*(.*)$/);
        const vi = dich.length === e.lines.length ? dich[j].replace(/^[^:]{1,40}:\s*/, "") : undefined;
        const ra = m ? { ai: m[1].trim(), fr: tron(m[2]) } : { ai: "", fr: tron(l) };
        return vi ? { ...ra, vi } : ra;
      });
      if (dich.length && dich.length !== e.lines.length) boQua.push(`Hội thoại (${bai}): bản dịch ${dich.length} lượt, lời ${e.lines.length} lượt, bỏ bản dịch`);
      // Tiêu đề ngay trên hội thoại thành tiêu đề của khung hội thoại.
      const td = cho.length ? cho.pop().html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">") : "";
      day(td ? { loai: "hoiThoai", tieuDe: td, luot } : { loai: "hoiThoai", luot });
      break;
    }
    case "ex": {
      if (e.title || e.instr) break; // bài tập thật: lên bảng exercises
      mo(); dongDs();
      doan.push("<ol>" + e.items.map((x) => `<li>${html(x)}</li>`).join("") + "</ol>");
      break;
    }
    default: break;
  }
}
xa();

const coDash = JSON.stringify(KHOI).includes("—");
if (coDash) { console.error("Có « — » trong nội dung"); process.exit(1); }
console.error(boQua.map((x) => "  · " + x).join("\n"));
const dem = Object.fromEntries(Object.entries(KHOI).map(([k, v]) => [k, v.length]));
console.error(JSON.stringify(dem));
process.stdout.write(`/* Phần đọc ${ma.toUpperCase()} của giáo trình DELF A1, sinh bởi scripts/giao-trinh/chuyen-doc.cjs ${ma}
 * từ máy dựng Word (scripts/giao-trinh/nguon/${ch.nguon}). Đã duyệt thì SỬA TAY TẠI ĐÂY, đừng sinh đè. */
export const ${ch.ten} = ${JSON.stringify(KHOI, null, 1)};
`);

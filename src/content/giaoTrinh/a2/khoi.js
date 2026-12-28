/* Hàm dựng khối đọc cho Giáo trình A2, B1 (dạng khối ở screens/giaoTrinh/KhoiGiaoTrinh.jsx). Chỉ để soạn cho gọn. */
export const doan = (html, dt) => ({ loai: "doan", html, ...(dt ? { doiTuong: dt } : {}) });
export const bang = (cot, hang, dt) => ({ loai: "bang", cot, hang, ...(dt ? { doiTuong: dt } : {}) });
export const tu = (hang) => bang(["Từ", "Nghĩa", "Ví dụ"], hang);
export const luuY = (tieuDe, ...ds) => ({ loai: "luuY", tieuDe, ds });
export const loi = (...ds) => ({ loai: "loi", ds });
export const quanSat = (...cau) => ({ loai: "quanSat", tieuDe: "b) Quan sát", cau: cau.map(([hoi, dap]) => ({ hoi, dap })) });
/* Mỗi lượt « người nói | câu Pháp | bản dịch ». */
export const hoiThoai = (tieuDe, luot, dt) => ({ loai: "hoiThoai", tieuDe, luot: luot.map((l) => { const [ai, fr, vi] = l.split(" | "); return { ai, fr, vi }; }), ...(dt ? { doiTuong: dt } : {}) });
export const viDu = (...ds) => doan(`<h3>d) Ví dụ</h3><ul>${ds.map((x) => `<li><em>${x}</em></li>`).join("")}</ul>`);
export const quyTac = doan("<h3>c) Quy tắc</h3>");

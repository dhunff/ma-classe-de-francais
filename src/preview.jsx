/* Trang xem thử — TẠM THỜI, chỉ để kiểm chứng thị giác.
   Cố tình KHÔNG import App.jsx, vì App.jsx kéo theo storageShim.js vốn mở
   kết nối tới Supabase thật. Trang này không chạm vào dữ liệu nào.
   Dữ liệu dưới đây là fixture kiểm thử, không phải số hiển thị cho học sinh.

   ══ MÀN NÀO KHÔNG ĐƯỢC ĐƯA VÀO ĐÂY ══

   Bất cứ màn nào import tới `exerciseStore`, `examStore`, `profileStore`,
   `identity` — nói chung là tới `storageShim`. Chúng mở kết nối Supabase thật
   ngay lúc nạp module, và khi đó trang này không còn là bản dựng khô nữa.

   Đã thử một lần với danh sách bài của giáo viên (TeacherScreens) để bấm kiểm
   nút « Dupliquer », và nó GỬI THẬT một lệnh ghi lên production — bị RLS từ
   chối vì không có phiên giáo viên, nhưng chỉ vì thế mà thôi. Cạnh nút ấy là
   « Supprimer », gọi `deleteExercise`. Người mở trang này trên trình duyệt
   đang có phiên giáo viên mà bấm nhầm thì xoá bài thật.

   Trang này KHÔNG được deploy: Vite chỉ dựng `index.html`, và `dist/` không
   có `preview.html`. Nên rủi ro ở trên chỉ tồn tại khi chạy `npm run dev` trên
   máy của người đang đăng nhập bằng tài khoản giáo viên. Vẫn đủ để không làm.

   Ghi rõ vì tôi từng kết luận ngược: `https://www.fracile.vn/preview.html` trả
   200, và tôi đọc đó là "đang được deploy". Thật ra `vercel.json` rewrite MỌI
   đường dẫn về `/index.html`, nên một đường bịa hẳn tên cũng trả 200. Muốn
   biết một tệp có thật hay không thì so nội dung với trang chủ, đừng nhìn mã
   trạng thái.

   Muốn kiểm loại màn đó thì dựng riêng phần giao diện với hàm truyền vào —
   như `ONhapUsername` nhận `hoiConTrong` thay vì tự import. */
import { BAI_NOI_PHAN_THU } from "./previewNoi.js";
import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom/client";
import ThamTu from "./screens/student/thamTu/ThamTu.jsx";
import MotNam from "./screens/student/paris/MotNam.jsx";
import DoVui from "./screens/student/doVui/DoVui.jsx";
import PhienToa from "./screens/student/phienToa/PhienToa.jsx";
import TroChoiNhanh from "./screens/student/TroChoiNhanh.jsx";
/* Trận PvP giả cho Đấu trường ở sảnh trò chơi (migration 214). */
/* Bạn bè giả cho lưới « Thách ai? » (chỉ trang xem thử). */
const BAN_TC_MAU = ["Ninja Rùa", "Hoàng Thu Trang", "Nguyễn Thành Đạt", "Hồng Hà Phạm", "rosie", "bhan", "Tram Ta", "Bảo Ngọc", "Lê Minh Khôi", "Đỗ Khánh Linh", "Phạm Gia Huy"]
  .map((name, i) => ({ id: "ban" + i, name, username: i % 3 ? "ban" + i : "", avatar: "" }));
const DAU_TC_MAU = [
  { id: "d1", tro_choi: "mua_chu", muc: "vua", toi_moi: false, xong: false, diem_moi: 1240, dung_moi: 18, tong_moi: 22, doi_phuong: { name: "Nguyễn Minh Anh", avatar: "" } },
  { id: "d2", tro_choi: "tham_tu", muc: "kho", toi_moi: false, xong: false, diem_moi: 860, dung_moi: 7, tong_moi: 9, doi_phuong: { name: "Trần Quốc Bảo", avatar: "" } },
  { id: "d3", tro_choi: "xep_cau", muc: "de", toi_moi: true, xong: false, diem_moi: 540, dung_moi: 9, tong_moi: 10, doi_phuong: { name: "Lê Thu Hà", avatar: "" } },
  { id: "d4", tro_choi: "gioi_tinh", muc: "vua", toi_moi: true, xong: true, diem_moi: 720, dung_moi: 30, tong_moi: 34, diem_doi: 655, dung_doi: 28, tong_doi: 33, doi_phuong: { name: "Phạm Gia Huy", avatar: "" } },
  { id: "d5", tro_choi: "do_vui", muc: "vua", toi_moi: false, xong: true, diem_moi: 1500, dung_moi: 20, tong_moi: 25, diem_doi: 1320, dung_doi: 19, tong_doi: 25, doi_phuong: { name: "Đỗ Khánh Linh", avatar: "" } },
  ...["Vũ Hoàng Nam", "Bùi Ngọc Phương Thảo", "Ngô Gia Bảo"].map((name, i) => ({ id: "c" + i, tro_choi: ["mua_chu", "gioi_tinh", "do_vui"][i], muc: "vua", toi_moi: true, xong: false, diem_moi: 610 + i * 85, dung_moi: 12, tong_moi: 15, doi_phuong: { name, avatar: "" } })),
  ...[["Mai Anh Thư", 480, 910], ["Hồ Đức Trí", 700, 700], ["Lý Bảo Châu", 1130, 990]].map(([name, a, b], i) => ({ id: "x" + i, tro_choi: ["xep_cau", "mua_chu", "tham_tu"][i], muc: "de", toi_moi: true, xong: true, diem_moi: a, dung_moi: 10, tong_moi: 14, diem_doi: b, dung_doi: 10, tong_doi: 14, doi_phuong: { name, avatar: "" } })),
];
/* Giả máy chủ cho Thám tử (chỉ trang xem thử): ghi trong bộ nhớ, bảng hạng cố định. */
const SV_TT = { vu: {}, chon: {} };
/* Giả lập máy chủ của Một năm ở Paris: window.__motNam để đọc, đặt .hong = true để thử nhánh lỗi. */
const SV_PN = { van: null, ket: {}, hong: false };
if (typeof window !== "undefined") window.__motNam = SV_PN;
const KHO_PN_GIA = {
  doc: async () => (SV_PN.hong ? { loi: "giả lập" } : { uid: "xem-thu", van: SV_PN.van, ket: SV_PN.ket }),
  luu: async (van) => { if (SV_PN.hong) return { loi: "giả lập" }; SV_PN.van = van; return { luc: van?.luc ?? null }; },
  luuKet: async (ds) => { if (SV_PN.hong) return { loi: "giả lập" }; ds.forEach((x) => { SV_PN.ket[x.ma] = { ...x, than: x.than }; }); return { uid: "xem-thu", van: SV_PN.van, ket: SV_PN.ket }; },
  bangBan: async () => [
    { hang: 1, id: "a", name: "Bạn A", so_ket: 3, so_dat: 2, la_toi: false },
    { hang: 2, id: "b", name: "Tôi", so_ket: 1, so_dat: 1, la_toi: true },
  ],
};
const KHO_TT_GIA = {
  doc: async () => SV_TT,
  luu: async (ds) => { ds.forEach((x) => { SV_TT.vu[x.vu] = { diem: x.diem, hang: x.hang, ket: x.ket ? [x.ket] : [] }; }); return SV_TT; },
  luuChon: async (ma, gt) => { SV_TT.chon[ma] = gt; return SV_TT; },
  bangHang: async () => [
    { hang: 1, id: "a", name: "Bạn A", diem: 1800, so_vu: 3, so_s: 2, la_toi: false },
    { hang: 2, id: "b", name: "Tôi", diem: 600, so_vu: 1, so_s: 1, la_toi: true },
  ],
};
/* Bốc thăm PO B2: dùng đúng 15 sujet TP68 đang nằm trong database (lô 26), không gọi mạng. */
import TP68 from "../scripts/nhap/lo26_b2_po_tp68.json";
const SUJET_B2_TP68 = TP68.map((x) => ({ ma: x.ma, html: `<p><strong>${x.titre}</strong></p><p>${x.texte}</p>` + (x.note ? `<p><em>* ${x.note}</em></p>` : "") }));
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/tailwind.css";
import { MemoryRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import AppLayout from "./layout/AppLayout.jsx";
import { ROLE_HOME, ADMIN_NAV, TEACHER_NAV, STUDENT_NAV } from "./layout/navItems.js";

/* Kênh giáo viên (26/12): dữ liệu GIẢ cho lớp, bài giao, đại sứ, cả hai phía. */
import { datKenhThu } from "./shared/kenhLop.js";
import LopHocThu from "./screens/giaoVien/LopHoc.jsx";
import TongQuanGVThu from "./screens/giaoVien/TongQuanGV.jsx";
import GiaoBaiThu from "./screens/giaoVien/GiaoBai.jsx";
import { GRILLE_PO } from "../supabase/functions/_shared/grillePO.js";
import SoDiemThu from "./screens/giaoVien/SoDiem.jsx";
import DaiSuThu from "./screens/giaoVien/DaiSu.jsx";
import QuanLyGiaoVienThu from "./screens/teacher/QuanLyGiaoVien.jsx";
{
  const t = (n) => new Date(Date.now() + n * 864e5).toISOString();
  const lop = [{ id: "l1", name: "B2 cấp tốc tối thứ Ba", target_exam: "DELF B2", description: "Ôn thi đợt tháng 3", join_code: "B2COAN", is_active: true, created_at: t(-20), so_hs: 3, cho: 1, bai_mo: 1, tien_do: 67 }, { id: "l2", name: "A2 cuối tuần", target_exam: "DELF A2", description: "", join_code: "K7M2XQ", is_active: true, created_at: t(-9), so_hs: 0, cho: 0, bai_mo: 0, tien_do: null }];
  const tt = (o) => ({ xong: false, dang_lam: false, luc: null, diem: null, tong: null, muon: false, ...o });
  const ma = { code: "COLANANH", teacher: "Cô Lan Anh", discount_percent: 15, bonus_days: 7 };
  const giao = { id: "g1", loai: "de", exam_id: "d1", ky_nang: "PE", title: "DELF B2 · Đề 2 : Viết", teacher_note: "Đọc kỹ yêu cầu, viết từ 250 từ và có ba lập luận.", due_at: t(4), recommended_mode: "giam_sat", is_active: true, created_at: t(-2) };
  const LOP_THU = new URLSearchParams(window.location.search).get("lop");   // &lop=0: học viên chưa vào lớp nào
  datKenhThu({
    gv_ds_lop: { ok: true, ds: lop },
    gv_hs_lop: { ok: true, ds: [
      { id: "h1", status: "active", ten: "Nguyễn Minh Anh", username: "minhanh", avatar: null, khung: "frame_paris", level: "B1", goal: "Du học", joined_at: t(-15), hoat_dong_cuoi: t(-0.2), vip: true, chuoi: 12, xp_tuan: 210, tb: { CO: 78, CE: 82, PE: 66, PO: 58 }, duoc_giao: 3, da_nop: 3 },
      { id: "h2", status: "active", ten: "Trần Quốc Bảo", username: "quocbao", avatar: null, khung: null, level: "B2", joined_at: t(-12), hoat_dong_cuoi: t(-6), vip: false, chuoi: 0, xp_tuan: 0, tb: { CO: 55, CE: 61, PE: null, PO: null }, duoc_giao: 2, da_nop: 1 },
      { id: "h4", status: "active", ten: "Lê Khánh Vy", username: "khanhvy", avatar: null, khung: null, level: "B1", joined_at: t(-10), hoat_dong_cuoi: t(-1), vip: false, chuoi: 4, xp_tuan: 95, tb: { CO: 71, CE: 74, PE: 52, PO: null }, duoc_giao: 2, da_nop: 2 },
      { id: "h3", status: "invited", username: "thuha" }] },
    gv_tong_quan: { ok: true, so_lop: 2, so_hs: 3, hoat_dong_tuan: 2, bai_mo: 1, dung_han: 80, cho_xem: 2,
      nop_gan: [{ bai: "g1", title: giao.title, loai: "de", viet_noi: true, da_xem: false, tt: tt({ xong: true, luc: t(-0.1) }), phan: [{ code: "PE", diem: 16.5, tong: 25, ai: true }], hs: "h1", ten: "Nguyễn Minh Anh" }, { bai: "g2", title: "Nghe B2 : le télétravail", loai: "bai", viet_noi: false, da_xem: false, tt: tt({ xong: true, luc: t(-1.4), diem: 5, tong: 7 }), phan: [], hs: "h4", ten: "Lê Khánh Vy" }],
      nhac: [{ hs: "h2", ten: "Trần Quốc Bảo", username: "quocbao", ly_do: [{ loai: "tre", bai: "g2", title: "Nghe B2 : le télétravail", luc: t(-1) }, { loai: "nghi", bai: null, title: null, luc: t(-6) }] }],
      dai_su: { code: ma.code, thang: 42287, available_balance: 212075, pending_balance: 42287 } },
    gv_so_diem: { ok: true,
      bai: [{ id: "g1", title: giao.title, loai: "de", ky_nang: "PE", due_at: giao.due_at, is_active: true, mode: "giam_sat", viet_noi: true }, { id: "g2", title: "Nghe B2 : le télétravail", loai: "bai", ky_nang: null, due_at: t(-1), is_active: true, mode: "thuong", viet_noi: false }, { id: "g3", title: "Nói B2 : pour ou contre la voiture en ville", loai: "bai", ky_nang: null, due_at: t(-3), is_active: true, mode: "thuong", viet_noi: true }],
      hs: [{ id: "h1", ten: "Nguyễn Minh Anh", username: "minhanh" }, { id: "h2", ten: "Trần Quốc Bảo", username: "quocbao" }, { id: "h4", ten: "Lê Khánh Vy", username: "khanhvy" }],
      o: [{ bai: "g1", hs: "h1", tt: tt({ xong: true, luc: t(-0.1), diem: 16.5, tong: 25 }), phan: [{ code: "PE", diem: 16.5, tong: 25, ai: true }], giam_sat: { che_do: "cuc_cang", liem_chinh: true, su_co: 0, tu_nop: 0 }, nhan_xet: null }, { bai: "g1", hs: "h2", tt: tt({}), phan: [], giam_sat: null, nhan_xet: null }, { bai: "g1", hs: "h4", tt: tt({ dang_lam: true }), phan: [], giam_sat: null, nhan_xet: null },
        { bai: "g2", hs: "h1", tt: tt({ xong: true, luc: t(-2), diem: 6, tong: 7 }), phan: [], giam_sat: null, nhan_xet: null }, { bai: "g2", hs: "h2", tt: tt({}), phan: [], giam_sat: null, nhan_xet: null }, { bai: "g2", hs: "h4", tt: tt({ xong: true, luc: t(-0.5), diem: 5, tong: 7, muon: true }), phan: [], giam_sat: null, nhan_xet: null },
        { bai: "g3", hs: "h1", tt: tt({ xong: true, luc: t(-4) }), phan: [{ code: "PO", diem: 7, tong: 10, ai: true }], giam_sat: null, nhan_xet: { teacher_feedback: "Nói rõ, cần nối câu.", teacher_override_score: 7.5, teacher_override_max: 10 } }] },
    gv_ds_bai_giao: { ok: true, ds: [{ ...giao, lop: [{ id: "l1", name: lop[0].name }], so_hs: 3, da_xong: 1 }, { ...giao, id: "g2", loai: "bai", title: "Nghe B2 : le télétravail", due_at: t(-1), lop: [{ id: "l1", name: lop[0].name }], so_hs: 3, da_xong: 3 }] },
    gv_hs_bai_giao: { ok: true, ds: [{ id: "h1", ten: "Nguyễn Minh Anh", tt: tt({ xong: true, luc: t(-1), diem: 16.5, tong: 25 }), nhan_xet: null }, { id: "h2", ten: "Trần Quốc Bảo", tt: tt({ dang_lam: true }), nhan_xet: null }] },
    gv_bai_lam: { ok: true, tt: tt({ xong: true, luc: t(-0.1) }), diem_phan: [{ code: "PE", diem: 16.5, tong: 25, ai: true }], giam_sat: { che_do: "cuc_cang", liem_chinh: true, su_co: 0, tu_nop: 0, luc: t(-0.1) }, bai: { id: "g1", title: giao.title, loai: "de", ky_nang: "PE", due_at: giao.due_at, mode: "giam_sat" }, hs: { id: "h1", ten: "Nguyễn Minh Anh", username: "minhanh" }, nhan_xet: null,
      phan: [{ attempt_id: "a1", code: "PE", level: "B2", title: "Production écrite", finished_at: t(-0.1), score: 0, max: 0, po: null, tcf: null, cau: [{ id: "q1", type: "open", de: "<p>Vous écrivez au maire de votre ville pour défendre le parc du quartier, menacé par un projet de parking.</p>", raw: "Monsieur le Maire,\n\nJe me permets de vous écrire au sujet du parc de notre quartier. Les habitants est inquiets depuis l'annonce de votre projet.\n\nTout d'abord, ce parc est le seul espace vert où les enfants peuvent jouer. De plus, il permet à les personnes âgées de se retrouver chaque matin.", dung: null, tu_cham: null,
        ai: { tong: 16.5, tong_toi_da: 25, tong_quat: "Bố cục tốt, lập luận thứ hai còn mỏng.", tieu_chi: Object.fromEntries(grilleToRubric("B2").criteria.map((c, i) => [c.id, { diem: Math.max(0.5, c.max_score - (i % 2 ? 1 : 0.5)), nhan_xet: i % 2 ? "Có ý, cần thêm ví dụ cụ thể." : "Đúng yêu cầu của đề." }])), loi: [{ trich: "Les habitants est", sua: "Les habitants sont", giai_thich: "Chủ ngữ số nhiều." }, { trich: "à les personnes", sua: "aux personnes", giai_thich: "à + les = aux." }] } }] },
        { attempt_id: "a2", code: "PO", level: "B2", title: "Production orale", finished_at: t(-0.1), score: 0, max: 0, tcf: null, cau: [], po: { cap: "B2", diem: 15, ai: { diem: Object.fromEntries(GRILLE_PO.B2.criteres.map((c) => [c.id, Math.max(0, c.max - 1)])), ly_do: {}, tong_quat: "Nói rõ ý, cần nối câu nhiều hơn." } } }],
      ghi_am: [{ path: "x/y.webm", luc: t(-0.1), ai: { chep_loi: "Bonjour, je voudrais présenter mon opinion.", ket_qua: null } }],
      doi_thoai: [{ id: "p1", kieu: "tranh_luan", cap: "B2", luc: t(-0.1), attempt_id: "a2", ket_qua: null, luot: [{ ai: "gk", chu: "Vous pensez vraiment que la voiture n'a plus sa place en ville ?" }, { ai: "hs", chu: "Oui, parce que la pollution est trop importante et les transports sont meilleurs." }, { ai: "gk", chu: "Et pour les personnes qui habitent loin ?" }, { ai: "hs", chu: "Elles peuvent laisser la voiture dans un parking relais." }] }] },
    gv_dai_su: { ok: true, ten: ma.teacher, code: ma.code, commission_percent: 25, uu_dai: ma, bank: { bank_name: "MB", bank_account: "0000000000", bank_holder: "TEN MAU" }, rut_toi_thieu: 200000, gia_qua: { VIP_7D: 20000, VIP_30D: 55000 }, pending_balance: 42287, available_balance: 212075, duoc_dat_ma: true, so_hs_dung_ma: 6, tong_thu: 254362,
      hoa_hong: [{ goi: "VIP_90D", nguon: "ma", so_tien: 169150, percent: 25, amount: 42287, status: "ghi", available_at: t(5), created_at: t(-2) }, { goi: "VIP_365D", nguon: "lop", so_tien: 499000, percent: 25, amount: 124750, status: "ghi", available_at: t(-10), created_at: t(-17) }],
      chi: [{ kieu: "doi", amount: 20000, status: "da_chuyen", created_at: t(-3) }], qua: [{ code: "QUAMAU12345", goi: "VIP_7D", used_at: null, created_at: t(-3) }] },
    gui_don_giao_vien: { ok: true },
    qt_kenh_giao_vien: { ok: true, don: [{ id: "x1", ho_ten: "Người Mẫu Một", email: "mau@example.com", noi_day: "Trung tâm mẫu, facebook.com/mau", quy_mo: "10_30", ma_muon: "COMAU", ma_trung: false, status: "cho", co_tai_khoan: true, created_at: t(-1) }, { id: "x2", ho_ten: "Người Mẫu Hai", email: "mau2@example.com", noi_day: "CLB mẫu", quy_mo: "duoi_10", ma_muon: "COLANANH", ma_trung: true, status: "cho", co_tai_khoan: false, created_at: t(-2) }], doi_tac: [{ user_id: "u1", ten: ma.teacher, username: "colananh", status: "active", code: ma.code, commission_percent: 25, so_lop: 2, so_hs: 3, don_ma: 1, don_lop: 1, tien_don: 668150, hoa_hong: 167037, da_chuyen: 0, pending_balance: 42287, available_balance: 212075 }], rut: [{ id: "r1", ten: ma.teacher, amount: 200000, status: "cho", bank_name: "MB", bank_account: "0000000000", bank_holder: "TEN MAU", created_at: t(-1) }] },
    lop_cua_toi: LOP_THU === "0" ? [] : [{ class_id: "l1", name: lop[0].name, target_exam: "DELF B2", teacher: ma.teacher, status: "active", joined_at: t(-15) }, { class_id: "l9", name: "Luyện nói B1", teacher: "Thầy Nam", status: "invited", joined_at: null }],
    bai_giao_cua_toi: LOP_THU === "0" ? [] : [{ ...giao, ky: "PE", phan: [], level: "B2", teacher: ma.teacher, lop: lop[0].name, con_han: true, tt: tt({}), nhan_xet: null }, { ...giao, id: "g2", loai: "bai", exercise_id: "e1", title: "Nghe B2 : le télétravail", teacher_note: "", level: "B2", teacher: ma.teacher, lop: lop[0].name, due_at: t(-1), con_han: false, ky: "CO", phan: [{ code: "CO", diem: 5, tong: 7, ai: false }], tt: tt({ xong: true, diem: 5, tong: 7 }), nhan_xet: { teacher_feedback: "Làm tốt. Nghe lại đoạn hai nhé.", teacher_override_score: null } },
      { ...giao, id: "g4", title: "DELF B2 · Đề 3 : Viết", level: "B2", ky: "PE", phan: [{ code: "PE", diem: 16.5, tong: 25, ai: true }], teacher: ma.teacher, lop: lop[0].name, due_at: t(-3), con_han: false, tt: tt({ xong: true, luc: t(-4) }), nhan_xet: { teacher_feedback: "Lập luận thứ hai cần một ví dụ cụ thể.", teacher_override_score: 17.5, teacher_override_max: 25 } }],
    xem_ma_lop: { ok: true, class_id: "l1", name: "Lớp DELF B2 Tối T3-T5", target_exam: "DELF B2", teacher: ma.teacher, status: null },
    join_class_by_code: { ok: true, name: "Lớp DELF B2 Tối T3-T5" },
    ma_gv_cua_toi: ma,
  });
}

/* Hàng đợi GIẢ cho trang chủ quản trị: ?hang=sach (hết việc), ?hang=mang (gọi thật, không có quyền). */
const HANG_DOI_THU = {
  co: { goiY: 12, nhan: { bai: 34, cau: 210 }, knViet: 2, knNoi: 1, loiNp: 0, loiBai: 3, kenh: { don: 1, rut: 1 }, treo: 2, tangTruong: { vip: 9, hd7: 18 } },
  sach: { goiY: 0, nhan: { bai: 0, cau: 0 }, knViet: 0, knNoi: 0, loiNp: 0, loiBai: 0, kenh: { don: 0, rut: 0 }, treo: 0, tangTruong: { vip: 0, hd7: 0 } },
};

/* Dữ liệu GIẢ cho màn « Tăng trưởng » (cùng khuôn với thong_ke_tang_truong, migration 239). */
const TANG_TRUONG_MAU = (() => {
  const homNay = new Date(2026, 10, 23);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const lui = (n) => { const d = new Date(homNay); d.setDate(d.getDate() - n); return iso(d); };
  return {
    hom_nay: iso(homNay),
    tong: { hoc_sinh: 120, moi_7: 6, moi_30: 31, hd7: 18, hd30: 42, vip: 9, da_tra: 7, du7: 100, giu7: 24, du30: 60, giu30: 9, dau_tien: "2026-08-16" },
    doanh_thu: { vip: 693000, vip_gd: 7, vip_30: 297000, bai: 150000, bai_gd: 5 },
    nhom: [{ nhom: "canada", n: 14, hd30: 9, vip: 4, da_tra: 4, du7: 11, giu7: 6 }, { nhom: "du_hoc", n: 33, hd30: 15, vip: 3, da_tra: 2, du7: 28, giu7: 8 },
      { nhom: "hoc_duong", n: 21, hd30: 8, vip: 1, da_tra: 1, du7: 18, giu7: 4 }, { nhom: "khac", n: 12, hd30: 3, vip: 0, da_tra: 0, du7: 10, giu7: 2 },
      { nhom: "chua_ro", n: 40, hd30: 7, vip: 1, da_tra: 0, du7: 33, giu7: 4 }],
    dang_ky_tuan: Array.from({ length: 12 }, (_, i) => ({ tuan: lui((11 - i) * 7), n: [2, 0, 5, 2, 4, 14, 17, 5, 7, 9, 6, 3][i] })),
    hoat_dong_ngay: Array.from({ length: 30 }, (_, i) => ({ ngay: lui(29 - i), n: 4 + ((i * 7) % 9) })),
    muc_tieu: [{ k: "", n: 40 }, { k: "DELF B2", n: 18 }, { k: "TCF Canada", n: 12 }, { k: "DALF C1", n: 9 }, { k: "DELF B1", n: 8 }, { k: "Étudier en France", n: 6 }],
    trinh_do: [{ k: "", n: 41 }, { k: "Débutant", n: 20 }, { k: "A2", n: 18 }, { k: "A1", n: 15 }, { k: "B1", n: 12 }, { k: "B2", n: 10 }],
    noi_dung_30: [{ ho: "delf", mode: "exam", luot: 165, nguoi: 12 }, { ho: "delf", mode: "practice", luot: 210, nguoi: 25 }, { ho: "tcf_ca", mode: "exam", luot: 22, nguoi: 6 }, { ho: "tcf_ca", mode: "practice", luot: 48, nguoi: 9 }, { ho: "tcf_tp", mode: "exam", luot: 5, nguoi: 2 }],
    ai_30: { hoi_leon: 64, hoi_leon_nguoi: 11, cham_viet: 30 },
  };
})();

/* Dữ liệu GIẢ cho khối « Hồ sơ học tập » (cùng khuôn với chi_so_hoc_sinh, migration 247).
   Cố ý trộn hai trạng thái: ô dưới ngưỡng KHÔNG có gia_tri, đúng như máy chủ trả, để nhánh
   « Chưa đủ dữ liệu » thật sự được dựng ra. */
/* « Ôn hôm nay » (06/12, Phần D chặng 2): hai câu kho (trắc nghiệm có bài đọc, câu gõ), một câu ngữ pháp
   lấy THẬT từ bundle (để timCau tìm thấy), một thẻ bộ giáo viên, một thẻ tự ghi. Đáp án chỉ nằm trong
   ON_DAP_AN, mà CHỈ hàm chấm giả đọc: màn hình không bao giờ thấy nó (như máy chủ thật). */
const ON_DAP_AN = { "q-on-1": { dap: 1, chu: "le lundi", giai: "Le texte dit : « Nous sommes fermés le lundi ». Les autres jours, le musée est ouvert." },
  "q-on-2": { dap: "allé", chu: "allé", giai: "Avec être, le participe passé s'accorde avec le sujet : je suis allé(e)." },
  "q-kiem-1": { dap: 2, chu: "parce qu'il pleuvait", giai: "Le texte dit : « Comme il pleuvait, nous sommes restés à la maison »." } };
/* Dữ liệu giả « Xem lại bài thi » + báo cáo chẩn đoán (14/11, 22/12). */
const XEM_LAI_MAU = [
            { attempt_id: "a1", code: "CE", title: "Lecture : un musée ouvert la nuit", consigne: "<p>Lisez l'article puis répondez aux questions.</p>", reading_text: "<p><strong>Un musée qui ne dort plus</strong></p><p>Depuis mai, le musée des Beaux-Arts reste ouvert jusqu'à 22 heures le vendredi. La direction veut attirer un public qui travaille la journée et ne vient jamais le week-end.</p><p>L'entrée coûte 8 euros. Après trois mois, la fréquentation du vendredi soir a doublé, surtout chez les moins de trente ans.</p>", questions: [
              { id: "q1", type: "qcm", prompt: "Le musée ferme à quelle heure le vendredi ?", payload: { options: ["18 h", "20 h", "22 h"] }, answer_key: { answer: 2 }, raw: 0, correct: false, explanation: "« jusqu'à 22 heures le vendredi »." },
              { id: "q2", type: "qcm", prompt: "Depuis quand ?", payload: { options: ["mars", "mai", "juin"] }, answer_key: { answer: 1 }, raw: 1, correct: true, explanation: "« Depuis mai »." },
              { id: "q3", type: "vf", prompt: "Le musée est gratuit le vendredi soir.", payload: {}, answer_key: { answer: 1, justification: "« L'entrée coûte 8 euros. »" }, raw: { choice: 0, just: "gratuit" }, correct: false },
              { id: "q4", type: "fill", prompt: "Le musée ouvre le ______.", payload: {}, answer_key: { accepted: "vendredi" }, raw: "", correct: false },
              { id: "q5", type: "court", prompt: "Pourquoi le musée ouvre-t-il le soir ?", payload: {}, answer_key: { model: "Pour attirer les actifs qui travaillent la journée." }, raw: "Pour les touristes.", score: 0.5, max_score: 2, feedback: JSON.stringify({ loai: "court", nhan_xet: "Chưa nêu đối tượng là người đi làm." }) },
            ] },
            { attempt_id: "a2", code: "CO", title: "TCF Canada : Compréhension orale", questions: [
              { id: "t1", type: "qcm", prompt: "Écoutez les quatre propositions. Choisissez celle qui correspond à l'image.", payload: { audio: "x.mp3", anh: "https://ouch-prod-var-cdn.icons8.com/rh/illustrations/previews/faWP68YLZ2-CC9Ih.webp", options: ["", "", "", ""] }, answer_key: { answer: 1, model: "A. Une femme dort sous un arbre. B. Une jeune femme lit, allongée sur une couverture. C. Une femme court. D. Une femme écrit." }, raw: 3, correct: false, explanation: "La jeune femme est allongée sur une couverture et lit un livre." },
              /* Phần 4: câu TCF có audio riêng + lời chép, chỗ chứa đáp án trích trong lời giải → lời nghe từng câu ở cột trái. */
              { id: "t2", type: "qcm", prompt: "Où se retrouvent les deux amis ?", payload: { audio: "x2.mp3", options: ["À la gare", "Au café", "Au cinéma", "Au musée"] }, answer_key: { answer: 1, model: "– On se retrouve où samedi ?\n– Au café en face de la gare, vers dix heures." }, raw: 0, correct: false, explanation: "« Au café en face de la gare » : la gare est seulement un repère." },
              { id: "t3", type: "qcm", prompt: "Que doit faire le client ?", payload: { audio: "x3.mp3", options: ["Rappeler demain", "Passer au magasin", "Envoyer un mail", "Attendre"] }, answer_key: { answer: 0, model: "Bonjour, votre commande n'est pas encore arrivée. Merci de nous rappeler demain matin." }, raw: 0, correct: true, explanation: "« Merci de nous rappeler demain matin »." },
            ] },
            /* Phần 4: bài Nghe DELF có audio chung nhưng KHÔNG có lời nghe (khách gọi xem_loi_nghe không được): một cột, không nút « Chỉ chỗ » chết. */
            { attempt_id: "a3", code: "CO", exercise_id: "khong-loi", title: "Écoute B1 : une annonce", audio_url: "khong-co.mp3", questions: [
              { id: "c1", type: "qcm", prompt: "L'annonce concerne…", payload: { options: ["un retard", "une grève", "un changement de quai"] }, answer_key: { answer: 2 }, raw: 0, correct: false, explanation: "« Le train partira de la voie 7 »." },
            ] },
            /* Phần 4: Đọc TCF, mỗi câu một tài liệu ngắn ngay trên câu → không có nút « Chỉ chỗ đáp án trong bài ». */
            { attempt_id: "a4", code: "CE", title: "TCF Canada : Compréhension écrite", questions: [
              { id: "e1", type: "qcm", prompt: "Ce message annonce…", payload: { doc: "<p>Fermeture exceptionnelle de la piscine le lundi 3 mars pour travaux.</p>", options: ["une ouverture", "une fermeture", "des cours", "un tarif"] }, answer_key: { answer: 1 }, raw: 1, correct: true, explanation: "« Fermeture exceptionnelle de la piscine »." },
            ] },
          ];
/* 22/12: luật đầu thẻ Kết quả thi (Scoring & Exam Rules), dữ liệu giả, không gọi máy chủ (attemptIds rỗng). */
function KetQuaLuatThu() {
  const p = (code, score, points, extra = {}) => ({ code, score, points, exerciseId: code, pe: [], cauNgan: [], ...extra });
  const tcf = (lv) => ({ laTcf: true, level: lv });
  /* Phần 3: DELF B2 bỏ trống cả bài viết (4 câu trống) → một khối trống duy nhất; một câu 5 từ → nút AI nâng cấp khoá. */
  const peTrong = (i) => ({ answerId: `pe${i}`, questionId: null, raw: "", loai: "open", score: 0, max: 25, feedback: null, prompt: "" });
  const ds = [
    { title: "DELF B2 · Đề 3", level: "B2", at: "2026-12-22T07:00:00Z", giayLam: 7000, attemptIds: [], examId: "b2de3",
      sections: [p("CO", 12, 25), p("CE", 13, 25), p("PE", 0, 25, { level: "B2", examId: "b2de3", pe: [0, 1, 2, 3].map(peTrong) }),
        p("PO", null, 25, { level: "B2", aiLoi: "KHONG_CO_BAI", po: { attemptId: "po1", cap: "B2", examId: "b2de3" } })],
      total: 25, maxScored: 75, toiDa: 100, nguong: 50, passed: false, pending: [] },
    { title: "TCF Pháp · Đề 1", level: "TCF_TP", at: "2026-12-21T09:00:00Z", giayLam: 5400, attemptIds: [],
      sections: [p("CO", 492, 699, tcf("TCF_TP")), p("MS", 559, 699, tcf("TCF_TP")), p("CE", 492, 699, tcf("TCF_TP")), p("PE", 12, 20, tcf("TCF_TP"))] },
    { title: "TCF Canada · Đề 1", level: "TCF", at: "2026-12-20T09:00:00Z", giayLam: 7200, attemptIds: [],
      sections: [p("CO", 470, 699, tcf("TCF")), p("CE", 505, 699, tcf("TCF")), p("PE", 11, 20, tcf("TCF")), p("PO", 12, 20, tcf("TCF"))] },
    { title: "TCF Canada · Đề 1", level: "TCF", at: "2026-12-19T09:00:00Z", giayLam: null, attemptIds: [],
      sections: [p("CO", 0, 699, tcf("TCF")), p("CE", 0, 699, tcf("TCF"))] },
    { title: "DELF B2 · Đề 2", level: "B2", at: "2026-12-18T09:00:00Z", giayLam: 9000, attemptIds: [],
      sections: [p("CO", 18, 25), p("CE", 4.5, 25), p("PE", 16, 25, { level: "B2", consigne: "<p>Vous écrivez une lettre au courrier des lecteurs du journal local pour réagir au projet du maire. (250 mots minimum)</p>",
        pe: [{ answerId: "peb2", questionId: null, raw: "Madame, Monsieur, je vous écris pour réagir au projet de fermer la bibliothèque de quartier.", loai: "open", score: 16, max: 25, feedback: null, prompt: "" }] }), p("PO", 15, 25)], total: 53.5, maxScored: 100, toiDa: 100, nguong: 50, passed: false, pending: [] },
    { title: "DALF C1 · Đề 1", level: "C1", at: "2026-12-17T09:00:00Z", giayLam: 600, attemptIds: [],
      sections: [p("CO", 0, 25), p("CE", 0, 25), p("PE", 0, 25), p("PO", 0, 25)], total: 0, maxScored: 100, toiDa: 100, nguong: 50, passed: false, pending: [] },
    { title: "DELF B1 · Đề 3", level: "B1", at: "2026-12-16T09:00:00Z", giayLam: 1500, attemptIds: [],
      sections: [p("CE", 9, 25)], total: 9, maxScored: 25, toiDa: 25, nguong: 12.5, passed: false, pending: [] },
  ];
  /* Thêm lượt bỏ dở (ẩn mặc định) và chế độ thi cho vài lượt. */
  const them = [
    { title: "TCF Canada · Đề 2", level: "TCF", at: "2026-12-22T08:00:00Z", giayLam: 120, attemptIds: ["x"], sections: [p("CO", 0, 699, tcf("TCF")), p("CE", 0, 699, tcf("TCF"))] },
    { title: "DELF B1 · Đề 1", level: "B1", at: "2026-12-21T20:00:00Z", giayLam: 30, attemptIds: ["x"], sections: [p("CO", 0, 25)], total: 0, maxScored: 25, toiDa: 25, nguong: 12.5, passed: false, pending: [] },
  ];
  const tat = [...them, ...ds].map((s, i) => ({ ...s, examId: `de${i}`, pending: s.pending ?? [], attemptIds: ["a1", "a2"] }));
  const dsLuot = [
    { exam_id: "de2", bat_dau: "2026-12-21T07:00:00Z", ket_thuc: "2026-12-21T10:00:00Z", che_do: "cuc_cang", roi_tab: 1, thoat_toan_man: 0, tu_nop: 0, giay_roi: 7 },
    { exam_id: "de3", bat_dau: "2026-12-20T07:00:00Z", ket_thuc: "2026-12-20T10:00:00Z", che_do: "thuong", roi_tab: 0, thoat_toan_man: 0, tu_nop: 0, giay_roi: 0 },
  ];
  return (
    <div className="mx-auto max-w-5xl py-6 sm:px-4">
      <DaiDauKetQua />
      <DanhSachKetQua sittings={tat} dsLuot={dsLuot} onTuCham={() => {}} duLieuThu={XEM_LAI_MAU} />
    </div>
  );
}

function BaoCaoThu() {
  const [mo, setMo] = React.useState(null);
  const s = { title: "DELF B1 · Đề 1", level: "B1", examId: "thu", at: "2026-12-20T09:00:00Z", attemptIds: ["a1", "a2"], giayLam: 5820,
    total: 46.5, maxScored: 100, passed: false,
    sections: [{ code: "CO", score: 14, points: 25 }, { code: "CE", score: 4.5, points: 25 }, { code: "PE", score: 15, points: 25, pe: [] }, { code: "PO", score: 13, points: 25 }] };
  return (
    <div className="mx-auto max-w-2xl py-6">
      <BangKetLuan diem={s.total} toiDa={s.maxScored} passed={s.passed} tieuDe="DELF B1 · Đề 1" phu="20/12/2026">
        <DongTongKet s={s} nguongPhan={5} />
        <TomTatLiemChinh huyHieu={false} luot={{ che_do: "cuc_cang", roi_tab: 1, thoat_toan_man: 0, tu_nop: 0, giay_roi: 7 }} />
      </BangKetLuan>
      <BaoCaoChanDoan s={s} duLieu={XEM_LAI_MAU} onMoStudio={setMo} />
      {mo && <XemLaiBaiThi tieuDe="DELF B1 · Đề 1" duLieu={XEM_LAI_MAU} moTai={mo.baiIdx != null ? mo : null} onDong={() => setMo(null)} />}
    </div>
  );
}

function onHomNayMau() {
  let np = null;
  for (const b of NP_TAT_CA) { for (const ph of npChiaPhan(b)) { np = ph.cau.find((c) => c.loai === "dien") && { ma: b.ma, cau: ph.cau.find((c) => c.loai === "dien").de }; if (np) break; } if (np) break; }
  return { conNua: false, muc: [
    { loai: "cau", ma: "q-on-1", han: "2026-12-06", type: "qcm", prompt: "Quel jour le musée est-il fermé ?", payload: { options: ["le dimanche", "le lundi", "le mercredi"] },
      exercise_id: "ex-mau", title: "Lire une affiche de musée", level: "A2", reading_text: "<p>Musée des Beaux-Arts. Ouvert du mardi au dimanche, de 10 h à 18 h. Nous sommes fermés le lundi.</p>" },
    { loai: "cau", ma: "q-on-2", han: "2026-12-06", type: "fill", prompt: "Hier, je suis ______ au cinéma avec Paul.", payload: {}, exercise_id: "ex-mau2", title: "Le passé composé avec être", level: "A2", point_gram: "passe-compose" },
    ...(np ? [{ loai: "ngu_phap", ma: np.ma, cau: np.cau, han: "2026-12-05" }] : []),
    /* Lỗi còn lại sau khi viết lại (chặng 5): KHÔNG có `sua`, bản đúng chỉ ở ON_LOI_VIET (hàm chấm giả). */
    { loai: "loi_viet", ma: "00000000-0000-0000-0000-000000000001:0", han: "2026-12-06", trich: "Nous visiter le musée", giai_thich: "Động từ phải chia theo chủ ngữ « nous » ở thì hiện tại.", loai_loi: "conjugaison" },
    { loai: "the", ma: "the-mau", han: "2026-12-06", front: "la gare", back: "nhà ga", vi_du: "Le train part de la gare à 8 h.", phien_am: "/la ɡaʁ/" },
    { loai: "so_tu", ma: "so-tu-mau", han: "2026-12-06", front: "un billet aller-retour", back: "vé khứ hồi", ghi_chu: "" },
  ], kiem: [
    /* Câu « kiểm còn nhớ » (chặng 3): đã đúng từ lâu, không có trong lịch. */
    { loai: "cau", kiem: true, ma: "q-kiem-1", han: null, type: "qcm", prompt: "Pourquoi sont-ils restés à la maison ?", payload: { options: ["parce qu'ils étaient fatigués", "parce que le magasin était fermé", "parce qu'il pleuvait"] },
      exercise_id: "ex-mau3", title: "Raconter un dimanche", level: "A2", reading_text: "<p>Dimanche dernier, nous voulions aller au parc. Comme il pleuvait, nous sommes restés à la maison et nous avons joué aux cartes.</p>" },
  ] };
}
/* Gợi ý từng bước (Phần D chặng 6, migration 259): giả lập xem_goi_y. Chỉ hàm giả đọc bảng này,
   như máy chủ thật: màn hình chỉ biết câu nào CÓ gợi ý và số bước. */
const GOI_Y_GIA = {
  "q-on-2": ["Động từ « aller » đi với trợ động từ nào ở passé composé?", "Với être, phân từ quá khứ hợp giống, số với chủ ngữ « je »."],
  c4: ["Nghe kỹ con số đi ngay sau từ « coûte ».", "Hai phương án có cùng chữ số 2: số bạn nghe có một hay hai âm tiết?", "« douze » và « deux » khác nhau ở âm đầu."],
  d1: ["Tìm trên bản đồ toà nhà có biểu tượng phong bì."],
  d3: ["Chia động từ être với chủ ngữ « je »."],
  d6: ["Tìm dòng có « à côté de » trong đoạn văn bên trái."],
  c6: ["Đáp án là một số đếm viết bằng chữ.", "Số này đứng ngay trước « heures » trong câu nói."],
};
const API_GOI_Y_GIA = {
  docCauCoGoiY: async (ids) => Object.fromEntries(ids.filter((id) => GOI_Y_GIA[id]).map((id) => [id, GOI_Y_GIA[id].length])),
  xemGoiY: async (qid, buoc) => { await new Promise((r) => setTimeout(r, 250)); const b = GOI_Y_GIA[qid]; return b && b[buoc - 1] ? { ok: true, buoc, tong: b.length, chu: b[buoc - 1] } : { ok: false, ly_do: "het" }; },
};
/* Nhãn câu hỏi (Phần E2): hai bài, bài đầu có một câu lệch trình độ. */
const NHAN_CAU_MAU = {
  ds: [
    { exercise_id: "bx1", title: "A1 · Être ou avoir ?", level: "A1", store: "practice", ky_nang: "MS", tong: 3, duyet: 1, co_diem: 2 },
    { exercise_id: "bx2", title: "B1 · Le marché de nuit", level: "B1", store: "practice", ky_nang: "CE", tong: 2, duyet: 2, co_diem: 2 },
  ],
  bai: {
    bx1: { bai: { id: "bx1", title: "A1 · Être ou avoir ?", level: "A1", store: "practice", consigne: "Choisissez la bonne forme.", co_van_ban: false, co_audio: false },
      cau: [
        { question_id: "c1", ord: 0, type: "qcm", prompt: "Mes parents ______ une maison à la campagne.", options: ["sont", "ont", "êtes"], answer_key: { answer: 1 },
          explanation: "Sở hữu: avoir.", ky_nang: "MS", cap: "A1", cap_lech: false, diem: ["ng-etre-avoir"], trang_thai: "duyet", nguon: "giao_vien" },
        { question_id: "c2", ord: 1, type: "qcm", prompt: "L'hôtel est ______ côté de la gare.", options: ["du", "au", "à", "en"], answer_key: { answer: 2 },
          explanation: "à côté de = bên cạnh.", ky_nang: "MS", cap: "A1", cap_lech: false, diem: ["ng-noi-chon"], trang_thai: "nhap", nguon: "claude" },
        { question_id: "c3", ord: 2, type: "fill", prompt: "Bien qu'il ______ (pleuvoir), nous sortons.", options: null, answer_key: { accepted: "pleuve" },
          explanation: null, ky_nang: "MS", cap: "A1", cap_lech: true, diem: [], ghi_chu: "Subjonctif sau « bien que »: mức B2, khó hẳn so với bài A1.", trang_thai: "nhap", nguon: "may" },
      ] },
  },
};

/* Báo lỗi / góp ý bài luyện (BaoLoiBaiLuyen, 09/12): đủ ba nhánh câu (về cả bài, câu còn, câu đã xoá) và một báo cáo đã xử lý. */
const BAO_LOI_BAI_MAU = {
  ds: [
    { id: 4, exercise_id: "b1ce-1", question_id: "q-b1ce-1-3", loai: "sai_dap_an", ghi_chu: "Theo đoạn 2 thì đáp án phải là B, không phải C.", tao_luc: new Date(Date.now() - 36e5).toISOString(), da_xu_ly: false },
    { id: 3, exercise_id: "b1ce-1", question_id: null, loai: "gop_y", ghi_chu: "Bài đọc hay, nhưng nên có thêm phần từ vựng khó ở cuối.", tao_luc: new Date(Date.now() - 864e5).toISOString(), da_xu_ly: false },
    { id: 2, exercise_id: "a2ce-4", question_id: "q-cu-da-xoa", loai: "chinh_ta", ghi_chu: "« bibliothéque » sai dấu.", tao_luc: new Date(Date.now() - 2 * 864e5).toISOString(), da_xu_ly: false },
    { id: 1, exercise_id: "a2ce-4", question_id: "q-a2ce-4-1", loai: "sai_de", ghi_chu: "Câu hỏi nhắc tới « Marie » nhưng văn bản không có ai tên Marie.", tao_luc: new Date(Date.now() - 5 * 864e5).toISOString(), da_xu_ly: true },
  ],
  bai: { "b1ce-1": { title: "Choisir un club de sport", level: "B1" }, "a2ce-4": { title: "Le marché de nuit", level: "A2" } },
  cau: {
    "q-b1ce-1-3": { so: 3, prompt: "<p>Selon l'auteur, pourquoi les jeunes quittent-ils <b>leur club</b> après un an ?</p>" },
    "q-a2ce-4-1": { so: 1, prompt: "Où Marie va-t-elle le samedi soir ?" },
  },
};
/* Bài nháp chờ duyệt (28/12): bài thường, bài Giáo trình, bài có audio và một bài THIẾU ĐÁP ÁN (phải bị khoá). */
/* Phần 3 cổng quản trị (28/12): bốn màn kho nội dung, dữ liệu giả. */
const CAP_KHO = ["A1", "A2", "B1", "B2", "C1"];
const cauKho = (n, type = "qcm") => Array.from({ length: n }, (_, i) => ({ id: `ck${i}`, type, prompt: `Question ${i + 1} ?`, options: ["Oui", "Non", "Peut-être"], answer: 0 }));
const KHO_MAU = Array.from({ length: 22 }, (_, i) => ({
  id: `km${i}`, title: ["Les objets perdus de la gare", "Un samedi au marché de Dalat avec toute la famille et les voisins du quartier", "Le télétravail en question", "Lettre à la mairie"][i % 4] + ` ${i + 1}`,
  level: i < 16 ? "B1" : CAP_KHO[i % 5], skills: i === 21 ? ["Traduction"] : ["Lecture"], questions: cauKho(i % 5 === 0 ? 0 : 4 + (i % 7)), createdAt: 1766000000000 + i,
  readingText: i % 3 ? "<p>Samedi matin, la gare ouvre à six heures. Un voyageur a laissé son sac près du guichet ; l'employée le garde jusqu'à midi, puis appelle le propriétaire.</p>" : "",
  audioUrl: i % 4 === 0 ? "/x.mp3" : "", imageUrl: i % 6 === 1 ? "/leon/chao.webp" : "", isPremium: i % 5 === 2, folderId: i % 7 === 3 ? "tm1" : null,
  giaoTrinh: i % 6 === 4 ? { cap: "A1", muc: "cd2", doiTuong: "TP" } : undefined,
}));
const KHO_THU = { bai: KHO_MAU, thuMuc: [{ id: "tm1", name: "Presse", cat: "Lecture" }] };
const GIAO_MAU = [
  ...KHO_MAU.slice(1, 9).map((x, i) => ({ ...x, id: `gm${i}`, level: CAP_KHO[i % 5], deadline: i % 3 === 0 ? "2026-12-01" : i % 3 === 1 ? "2027-02-01" : "", questions: cauKho(5, i % 2 ? "open" : "qcm"), assignedTo: i % 2 ? ["Học sinh 1", "Học sinh 2", "Học sinh 3"] : null })),
  { ...KHO_MAU[1], id: "gmn1", title: "[NHÁP] Bài đang soạn 1" }, { ...KHO_MAU[2], id: "gmn2", title: "[NHÁP] Bài đang soạn 2" },
];
const phanDe = (ma) => ma.map((code, ord) => ({ code, ord, exercise_id: `km${ord}`, minutes: 25, points: 25 }));
const DE_MAU = [["A1", 1, 0, "CO CE PE PO"], ["A2", 1, 1, "CO CE PE PO"], ["A2", 0, 1, "CO CE"], ["B1", 1, 0, "CO CO CE PE"], ["B1", 1, 1, "CO CE PE PO"], ["B1", 0, 0, "CO"], ["B2", 1, 1, "CO CE PE PO"], ["TCF", 1, 0, "CO CE PE PO"], ["TCF_TP", 1, 0, "CO MS CE PE PO"], ["TCF_TP", 0, 0, "CO CE PE"]]
  .map(([level, ra, vip, ma], i) => ({ id: `de${i}`, title: `${level.startsWith("TCF") ? "TCF" : `DELF ${level}`} · Đề ${i + 1}`, level, is_published: !!ra, chi_vip: !!vip, duration_min: 115, grille: null, sections: phanDe(ma.split(" ")) }));
const BO_MAU = ["CO", "CE", "PE", "PO", "CO", "CE", "PE"].map((kyNang, i) => ({ id: `bo${i}`, ten: ["Thông báo ở nhà ga", "Kinh tế và việc làm trong bài đọc B2", "Từ nối khi viết"][i % 3] + ` ${i + 1}`, kyNang, soThe: 8 + i, congKhai: i % 3 !== 1, traPhi: i % 4 === 1, moTa: i % 2 ? "" : "Các câu hay nghe ở ga và sân bay, kèm ví dụ ngắn để luyện nghe." }));
const THE_BO_MAU = ["la gare", "le quai", "Le train entre en gare.", "composter", "en retard", "néanmoins", "la correspondance"].map((matTruoc, i) => ({ id: `tb${i}`, matTruoc, matSau: ["nhà ga", "sân ga", "Tàu đang vào ga", "bấm vé", "trễ", "tuy nhiên", "chuyến nối"][i], phienAm: i % 2 ? "" : "la ɡaʁ", viDu: i === 1 ? "Le train part du quai numéro douze." : "", nhieu: i === 3 ? ["mua vé", "huỷ vé", "đổi vé"] : [], loai: i % 3 === 2 ? "" : ["nhom_tu", "dong_tu", "tinh_tu"][i % 3] }));

const NHAP_MAU = [
  ["n1", "A1", "À la boulangerie", ["CE"], null, true], ["n2", "A2", "Faire ses courses au marché", ["CE"], { cap: "A2", maBai: "a2-cd4-doc-marche", doiTuong: "TP" }, true],
  ["n3", "A2", "Une recette de famille à préparer pour toute la semaine avec les enfants", ["CO"], { cap: "A2", maBai: "a2-cd4-nghe-recette" }, true],
  ["n4", "B1", "Le télétravail : pour ou contre ?", ["CE"], { cap: "B1", maBai: "b1-cd4-doc-teletravail" }, false], ["n5", "B2", "Les villes sans voitures", ["CE"], null, true],
].map(([id, level, ten, skills, giaoTrinh, du]) => ({
  id, level, title: `[NHÁP] ${ten}`, skills, giaoTrinh, consigne: "<p>Lisez le document et répondez.</p>",
  ...(skills[0] === "CO" ? { audioUrl: "x.mp3" } : { readingText: "<p>Tous les samedis, Camille va au marché avec son père. Ils achètent des légumes et du fromage.</p>" }),
  questions: [
    { id: `${id}q1`, type: "qcm", prompt: "Quand Camille va-t-elle au marché ?", options: ["Le samedi", "Le dimanche", "Tous les jours"], ...(du ? { answer: 0 } : {}), explanation: "« Tous les samedis »." },
    { id: `${id}q2`, type: "fill", prompt: "Ils achètent des ______ .", ...(du ? { accepted: "légumes" } : {}) },
  ],
}));
const BAO_LOI_NP_MAU = [0, 1, 2].map((i) => {
  const b = NP_TAT_CA[i * 5], c = b.baiTap[0];
  return { id: 100 + i, ma_bai: b.ma, cau: i === 2 ? "Câu cũ đã được viết lại ______ ." : c.de, ghi_chu: ["Em nghĩ đáp án phải khác.", "", "Câu này thiếu dữ kiện."][i], tao_luc: new Date(Date.now() - (i + 1) * 36e5).toISOString(), da_xu_ly: false };
});
const GOI_Y_GV_MAU = [
  { question_id: "gv1", trang_thai: "nhap", nguon: "ai_nhap", type: "fill", prompt: "Mes parents ______ une petite maison.", answer_key: { accepted: "ont" }, explanation: "avoir: ils ont.", title: "Être ou avoir ?", level: "A1",
    buoc: ["Câu này nói về việc SỞ HỮU (có một ngôi nhà), không miêu tả trạng thái của chủ ngữ.", "Sở hữu thì dùng động từ avoir. « Mes parents » thay được bằng đại từ « ils ».", "Chia avoir với « ils »: dạng đúng là ont."] },
  { question_id: "gv2", trang_thai: "nhap", nguon: "ai_nhap", type: "qcm", prompt: "Soudain, le téléphone ______.", options: ["a sonné", "sonne", "sonnera", "sonnait"], answer_key: { answer: 0 }, explanation: "« soudain » báo một hành động bất ngờ.", title: "Passé composé ou imparfait ?", level: "A2",
    buoc: ["Từ « soudain » (bỗng nhiên) cho biết điều gì về hành động trong câu?", "Hành động trọn vẹn một lần trong quá khứ dùng passé composé, không dùng imparfait."] },
  { question_id: "gv3", trang_thai: "duyet", nguon: "giao_vien", type: "fill", prompt: "Le café ______ chaud.", answer_key: { accepted: "est" }, title: "Être ou avoir ?", level: "A1",
    buoc: ["« chaud » ở đây miêu tả cà phê như thế nào.", "Miêu tả tính chất bằng tính từ thì dùng être."] },
];
/* Kiểm tra định kỳ (chặng 7): đề giả, chấm giả. Đáp án chỉ trả về SAU khi « nộp ». */
const KT_BAI = [
  { id: "kt-co", title: "Annonce à la gare", level: "A2", consigne: "Écoutez l'annonce et répondez aux questions.", audioUrl: "", questions: [
    { id: "ktq1", type: "qcm", prompt: "Le train pour Lyon part de quel quai ?", options: ["Quai 2", "Quai 5", "Quai 7"] },
    { id: "ktq2", type: "qcm", prompt: "Le retard est de…", options: ["dix minutes", "vingt minutes", "une heure"] },
    { id: "ktq3", type: "fill", prompt: "Les voyageurs doivent ______ leur billet avant de monter." },
    { id: "ktq4", type: "qcm", prompt: "La voiture-bar est…", options: ["fermée", "en tête du train", "en queue du train"] },
  ] },
  { id: "kt-ce", title: "Un nouveau jardin partagé", level: "A2", consigne: "Lisez le texte et répondez aux questions.",
    readingText: "<p>Depuis le mois de mars, les habitants du quartier Saint-Michel ont un jardin partagé derrière la bibliothèque. Chacun peut venir le samedi matin pour planter des légumes ou des fleurs.</p><p>L'association organise aussi un atelier pour les enfants le mercredi après-midi.</p>", questions: [
    { id: "ktq5", type: "qcm", prompt: "Où se trouve le jardin ?", options: ["Derrière la mairie", "Derrière la bibliothèque", "Près de l'école"] },
    { id: "ktq6", type: "qcm", prompt: "Quand peut-on venir jardiner ?", options: ["Le samedi matin", "Le dimanche", "Tous les soirs"] },
    { id: "ktq7", type: "fill", prompt: "L'atelier pour les enfants a lieu le ______ après-midi." },
    { id: "ktq8", type: "qcm", prompt: "Qui organise l'atelier ?", options: ["La mairie", "L'école", "L'association"] },
  ] },
];
const KT_DAP = { ktq1: [1, "Quai 5"], ktq2: [1, "vingt minutes"], ktq3: ["composter", "composter"], ktq4: [2, "en queue du train"],
  ktq5: [1, "Derrière la bibliothèque"], ktq6: [0, "Le samedi matin"], ktq7: ["mercredi", "mercredi"], ktq8: [2, "L'association"] };
const ktApiGia = (trangThai) => {
  let nop = new Set();
  return {
    docTrangThai: async () => (nop.size >= 2 ? { ok: true, duoc_lam: false, muc_cuoi: { CO: "dang_len", CE: "vung" }, cap: "A2" } : trangThai),
    batDau: async () => ({ ok: true, id: "kt1", cap: "A2", han_nop: new Date(Date.now() + 15 * 60000).toISOString(),
      bai: [{ exercise_id: "kt-co", ky_nang: "CO", ord: 1, nop: false }, { exercise_id: "kt-ce", ky_nang: "CE", ord: 2, nop: false }] }),
    taiBai: async () => KT_BAI,
    cham: async (exId, tl) => {
      await new Promise((r) => setTimeout(r, 300));
      const bai = KT_BAI.find((b) => b.id === exId); nop.add(exId);
      const results = {}; let dung = 0;
      for (const q of bai.questions) {
        const [d, chu] = KT_DAP[q.id]; const v = tl[q.id]; const lam = v != null && v !== "";
        const ok = typeof d === "number" ? v === d : String(v ?? "").trim().toLowerCase() === d;
        if (ok) dung++;
        results[q.id] = { graded: true, attempted: lam, correct: ok, expected: !ok && lam ? chu : undefined, explanation: !ok && lam ? "Giải thích mẫu cho câu này." : "" };
      }
      const xong = nop.size >= 2;
      return { ok: true, xong, muc: xong ? { CO: "dang_len", CE: "vung" } : null, results };
    },
  };
};
const KT_GV_MAU = [
  { id: "l3", cap: "A2", nop_luc: "2027-01-30T09:00:00Z", ket_qua: { CO: { dung: 6, tong: 6 }, CE: { dung: 5, tong: 6 } }, muc: { CO: "vung", CE: "dang_len" }, lap: ["CE"] },
  { id: "l2", cap: "A2", nop_luc: "2026-12-05T09:00:00Z", ket_qua: { CO: { dung: 5, tong: 7 }, CE: { dung: 7, tong: 7 } }, muc: { CO: "dang_len", CE: "vung" } },
  { id: "l1", cap: "A2", nop_luc: "2026-11-07T09:00:00Z", ket_qua: { CO: { dung: 3, tong: 6 } }, muc: { CO: "can_luyen" } },
];
const ON_LOI_VIET = { "00000000-0000-0000-0000-000000000001:0": "Nous visitons le musée" };
const ON_API_GIA = {
  docMuc: async () => null,
  chamLoiViet: async (ma, tl, khongNho) => {
    await new Promise((r) => setTimeout(r, 300));
    const sua = ON_LOI_VIET[ma]; if (!sua) return null;
    const dung = !khongNho && String(tl ?? "").trim().toLowerCase().replace(/[.!?]+$/, "") === sua.toLowerCase();
    return { correct: dung, expected: sua, explanation: "" };
  },
  chamCau: async (qid, tl, khongNho) => {
    await new Promise((r) => setTimeout(r, 300));
    const d = ON_DAP_AN[qid]; if (!d) return null;
    const dung = !khongNho && (typeof d.dap === "number" ? tl === d.dap : String(tl ?? "").trim().toLowerCase() === d.dap);
    return { correct: dung, explanation: d.giai, expected: dung ? null : d.chu };
  },
  chamThe: async () => ({ ok: true, han: "2026-12-07" }),
  ghiNguPhap: async () => true,
  ...API_GOI_Y_GIA,
};

const CHI_SO_MAU = {
  ok: true, user_id: "u-thu", luc: "2026-12-06T10:00:00Z",
  h1: { trang_thai: "du", so_mau: 4, nguong: 4, gia_tri: { ngay_moi_tuan: 2.8, theo_tuan: [4, 3, 3, 1] } },
  h3: {
    thi_thu: { trang_thai: "du", so_mau: 7, nguong: 5, gia_tri: { ti_le: 0.43, bo: 3, mo: 7 } },
    luyen_tap: { trang_thai: "chua_du_du_lieu", so_mau: 2, nguong: 5 },
  },
  h4: { trang_thai: "chua_du_du_lieu", so_mau: 12, nguong: 30 },
  n1: { trang_thai: "du", so_mau: 3, nguong: 2, gia_tri: {
    thap_nhat: { tieu_chi: "coherence", ti_le: 0.42, so_phieu: 3 },
    cac_tieu_chi: [
      { tieu_chi: "coherence", ti_le: 0.42, so_phieu: 3 },
      { tieu_chi: "morpho", ti_le: 0.5, so_phieu: 3 },
      { tieu_chi: "lexique", ti_le: 0.58, so_phieu: 2 },
    ] } },
  n2: { trang_thai: "chua_du_du_lieu", so_mau: 1, nguong: 2 },
  n3: { trang_thai: "du", so_mau: 3, nguong: 1, gia_tri: {
    CO: { ky_thi: "B1", diem: 15.5, toi_da: 25, ti_le: 0.62, da_cham: true, so_bai: 3, luc: "2026-12-01T09:40:00Z" },
    CE: { ky_thi: "B1", diem: 4.5, toi_da: 25, ti_le: 0.18, da_cham: true, so_bai: 2, luc: "2026-12-01T10:15:00Z" },
    PE: { ky_thi: "B1", diem: null, toi_da: 25, ti_le: null, da_cham: false, so_bai: 1, luc: "2026-12-01T11:20:00Z" },
    MS: { ky_thi: "TCF_TP", diem: null, toi_da: null, ti_le: 0.72, da_cham: true, so_bai: 1, luc: "2026-11-20T08:00:00Z" },
  } },
  t6: {
    CO: { trang_thai: "du", so_mau: 20, nguong: 20, gia_tri: { ti_le: 0.55, dung: 11 } },
    CE: { trang_thai: "du", so_mau: 20, nguong: 20, gia_tri: { ti_le: 0.95, dung: 19 } },
    GRAM: { trang_thai: "du", so_mau: 20, nguong: 20, gia_tri: { ti_le: 0.8, dung: 16 } },
    PO: { trang_thai: "chua_du_du_lieu", so_mau: 6, nguong: 20 },
  },
  t1: { trang_thai: "cho_phan_e" },
  t2: { trang_thai: "cho_phan_e" },
};
/* Những đường dẫn trang xem thử tự dựng màn hình THẬT (không phải Stub).
   Danh sách này là lý do duy nhất một mục menu được phép không sinh Stub. */
const PREVIEW_CO_SAN = [ "/admin/exercices", "/admin/examens", "/admin/neo", "/admin/bo-the",  "/admin/eleves", "/admin/thong-bao", "/admin/danh-sach-den", "/admin/lien-he", "/admin/statistiques", "/admin/giao-vien","/admin/dashboard", "/admin/carnet",
  "/etudiant/dashboard", "/etudiant/calendrier", "/etudiant/tien-bo", "/admin/khieu-nai-diem", "/admin/goi-y", "/admin/duyet-nhap", "/admin/bao-loi-ngu-phap", "/admin/nhan-cau", "/admin/tang-truong", "/etudiant/tcf-canada", "/etudiant/examen", "/etudiant/devoirs", "/etudiant/tcf-phap"];
import StudentDashboard from "./screens/dashboard/StudentDashboard.jsx";
import QuanLyVip from "./screens/teacher/QuanLyVip.jsx";
import ThongKe from "./screens/teacher/ThongKe.jsx";
/* Dữ liệu giả cho màn Thống kê giáo viên: chỉ sống ở trang xem thử (CLAUDE.md, quy tắc 1). */
const TK_HS = ["Lê Tuệ", "Trâm Ngọc", "Nguyễn Linh", "Đào Ngân", "Khánh Vy", "Minh Đức", "Hùng Anh", "Bảo Châu", ...Array.from({ length: 19 }, (_, i) => "Học sinh " + (i + 9))].map((name, i) => ({ id: "hs" + i, name }));
/* Bốn màn quản trị người dùng và vận hành (30/12). Tab con: ?man=/admin/eleves?tab=vip. */
const luiNgay = (n) => new Date(Date.now() + n * 86400000).toISOString();
const HS_QT_THU = {
  vip: TK_HS.map((h, i) => ({ ...h, display_name: null, vip_den: i % 4 === 0 ? luiNgay(i * 3 + 2) : i % 7 === 3 ? luiNgay(-9) : null })),
  treo: [{ ref: "FT-MAU-4", noi_dung: "LMS LETUE BO1A2B", so_tien: 20000, ly_do: "deck_thieu_tien", luc: luiNgay(-0.05), profiles: null }, { ref: "FT-MAU-3", noi_dung: "tra tien an trua", so_tien: 45000, ly_do: "memo_unrecognised", luc: luiNgay(-0.1), profiles: null }, { ref: "FT-MAU-1", noi_dung: "FRACILE MAU 30D", so_tien: 50000, ly_do: "thieu_tien", luc: luiNgay(-0.2), profiles: { name: "Lê Tuệ" } }, { ref: "FT-MAU-2", noi_dung: "chuyen khoan", so_tien: 99000, ly_do: "khong_co_goi", luc: luiNgay(-1), profiles: null }],
  quyen: { premium: [{ id: "pm1", title: "Đề mẫu DELF B2 số 1", level: "B2", price: 49000 }, { id: "pm2", title: "Đề mẫu TCF Canada số 2, tên dài để thử cắt chữ", level: "TCF", price: 59000 }], access: [{ student: "Lê Tuệ", exerciseId: "pm1", status: "PURCHASED" }] },
};
const TB_THU = {
  hs: TK_HS.map((h, i) => ({ ...h, display_name: null, lan_cuoi_online: i < 2 ? new Date().toISOString() : i % 3 ? luiNgay(-i) : null })),
  lichSu: Array.from({ length: 8 }, (_, i) => ({ message: i % 2 ? "Các em nhớ nộp bài." : "Cuối tuần này các em làm một đề thi thử DELF để kiểm tra trình độ nhé. Nhớ chuẩn bị chỗ yên tĩnh, tai nghe và giấy nháp trước khi bắt đầu.", created_at: luiNgay(-i - 0.1), tong: 27, doc: 27 - i * 3 })),
};
const LIEN_HE_THU = [
  { id: 1, ho_ten: "Học viên mẫu", email: "mau1@example.com", dien_thoai: null, noi_dung: "[Góp ý] Dòng thứ nhất của tin.\nDòng thứ hai, để thử xuống dòng.", created_at: luiNgay(0) },
  { id: 2, ho_ten: "Người gửi có tên rất dài để thử cắt chữ trên điện thoại", email: "mot.dia.chi.email.rat.dai.de.thu.cat.chu@example.com", dien_thoai: "0900 000 000", noi_dung: "Tin từ form cũ, không có chủ đề. " + "Nội dung dài. ".repeat(20), created_at: luiNgay(-3) },
];
const DEN_THU = Array.from({ length: 7 }, (_, i) => ({ id: i + 1, email: i === 2 ? "mot.dia.chi.email.rat.dai.de.thu.cat.chu@example.com" : `mau${i + 1}@example.com`, user_id: i % 2 ? null : "u" + i, ly_do: i === 1 ? "" : i === 2 ? "Dùng chung tài khoản cho nhiều người, đã nhắc hai lần qua thông báo mà vẫn tiếp tục đăng nhập từ nhiều máy khác nhau trong cùng một buổi thi thử." : "Gửi nội dung quấy rối", chan_luc: luiNgay(-i - 1) }));
const TK_KN = ["CO", "CE", "Grammaire", "Vocabulaire", "Lecture", "Écoute"];
function thongKeMau() {
  let h = 7; const rnd = () => ((h = (h * 16807) % 2147483647) / 2147483647);
  const bai = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ["b" + i, { id: "b" + i, title: "Bài luyện " + (i + 1), skills: [TK_KN[i % 6]] }]));
  const luot = [];
  for (let n = 0; n < 260; n++) {
    const u = Math.floor(rnd() * 7), t = Date.now() - Math.floor(rnd() * 45 * 86400000);
    const max = 10, xong = rnd() > 0.08, gioi = 0.35 + u * 0.08;
    luot.push({ user_id: "hs" + u, exercise_id: "b" + Math.floor(rnd() * 12), mode: rnd() > 0.9 ? "exam" : "practice",
      started_at: new Date(t - 600000).toISOString(), finished_at: xong ? new Date(t).toISOString() : null,
      score: Math.round(Math.min(1, gioi + rnd() * 0.4) * max), max, giay_lam: Math.round(200 + rnd() * 900) });
  }
  return { luot: luot.sort((a, b) => a.started_at.localeCompare(b.started_at)), bai };
}
import TcfCanada, { TcfPhap } from "./screens/exam/TcfCanada.jsx";
import TuVung from "./screens/student/TuVung.jsx";
import NgheNoi from "./screens/student/NgheNoi.jsx";
import { CHINH_TA as CT_NN, PHAT_AM as PA_NN } from "../scripts/nghe-noi/cau.mjs";
import { DIEN_TU as DT_NN } from "../scripts/nghe-noi/cau3.mjs";
/* Nghe & Nói thử: câu thật từ scripts/nghe-noi (không có audio), điểm thì giả. */
const NGHE_NOI_THU = {
  ds: [["chinh_ta", CT_NN], ["phat_am", PA_NN], ["dien_tu", DT_NN]].flatMap(([loai, ds]) => ds.map(([cap, cau, nghia, meo], i) => ({ id: `${loai}-${i}`, loai, cap, cau, nghia, meo, audio_url: null, ord: i }))),
  diem: new Map([["chep:chinh_ta-0", 1], ["chep:chinh_ta-1", 0.93], ["chep:chinh_ta-2", 0.6], ["dien_tu:dien_tu-0", 1], ["dien_tu:dien_tu-1", 0.5], ["phat_am:phat_am-0", 0.86], ["phat_am:phat_am-1", 0.4]]),
};
import LoTrinh from "./screens/student/LoTrinh.jsx";
import { CHU_DE as CD_LT } from "../scripts/lo-trinh/chu-de.mjs";
import { A1 as A1_LT } from "../scripts/lo-trinh/chuong1-a1.mjs";
/* Lộ trình thử: nội dung thật từ scripts/lo-trinh (thiếu các màn thêm sau), kết quả thì giả. */
const LO_TRINH_THU = (() => {
  const kho = [];
  const chuDe = CD_LT.map((c) => ({ id: c.id, tenFr: c.fr, tenVi: c.vi, mau: c.mau,
    man: [...(A1_LT[c.id] ?? []), ...c.man].map((m, i) => {
      const id = `${c.id}-${i}`;
      const tu = m.tu.map((x, j) => ({ id: `${id}-${j}`, man: id, matTruoc: x.fr, matSau: x.vi, loai: x.loai, chuDe: c.id }));
      kho.push(...tu);
      return { id, ten: m.ten, cap: m.cap, bat: true, soCau: 8, chuong: m.cap === "B1" ? 2 : m.cap === "B2" ? 3 : 1, tu };
    }) }));
  const kq = (ma, n) => Array.from({ length: n }, (_, i) => [`man:${ma}-${i}`, 3 - (i % 3)]);
  return { lt: { chuDe, kho }, ketQua: new Map([...kq("moi-truong", 5), ...kq("nang-luong", 2), ...kq("binh-dang-gioi", 7), ["trum:binh-dang-gioi", 3]]) };
})();
import ExamMode from "./screens/exam/ExamMode.jsx";
import Student from "./screens/student/Student.jsx";
import TeacherDashboard from "./screens/dashboard/TeacherDashboard.jsx";
import HomeDashboard from "./screens/dashboard/HomeDashboard.jsx";
import CalendarView from "./screens/calendar/CalendarView.jsx";
import PESelfEvaluation from "./screens/student/PESelfEvaluation.jsx";

/* Gợi ý AI GIẢ cho màn tự chấm. Dữ liệu giả sống ở đây, không ở component —
   quy tắc 1 của dự án.

   CỐ Ý THIẾU HAI TIÊU CHÍ (`lexique`, `morpho`): khối cảnh báo « 2 tiêu chí
   không có gợi ý » chỉ hiện khi số chấm được nhỏ hơn tổng số, và một fixture
   đầy đủ sẽ không bao giờ dựng ra nhánh đó. Đúng cái nhánh dễ hỏng nhất —
   nó chạy khi mô hình trả về giá trị lệch thang, tức là lúc không ai đang
   nhìn. Bám thang B2 (xem delfGrille.js). */
const GOI_Y_AI_THU = {
  tieu_chi: {
    consigne:  { diem: 5, nhan_xet: "Đủ cả hai việc đề yêu cầu: bày tỏ bất đồng và đề xuất phương án thay thế; con số « ba phần trăm » làm lập luận cụ thể hẳn lên." },
    coherence: { diem: 3, nhan_xet: "Nối ý tốt bằng « Toutefois », « C'est pourquoi ». Đoạn hai và ba hơi dài." },
    sociolang: { diem: 3, nhan_xet: "Giọng văn trang trọng đúng mực, nhưng « Je me permets » lặp lại hai lần." },
  },
  tong: 11,
  tong_toi_da: 25,
  so_cham_duoc: 3,
  so_tieu_chi: 5,
  tong_quat:
    "Bài viết mạnh ở phần lập luận: bạn nhượng bộ trước rồi mới phản bác, đúng "
    + "kiểu bài B2 cần. Việc nên sửa trước tiên là độ dài câu — cắt đôi những "
    + "câu trên 40 từ thì người đọc theo được mạch mà không mất gì.",
};
import { PhanThi, KetQua as KetQuaThi, KetQuaTCF } from "./screens/exam/ExamMode.jsx";
import POSelfEvaluation from "./screens/student/POSelfEvaluation.jsx";
import HoanThienHoSo from "./shared/HoanThienHoSo.jsx";
import AccountPage from "./screens/account/AccountPage.jsx";
import NhanXetAI from "./screens/student/NhanXetAI.jsx";
import { grilleToRubric } from "./shared/grilleRubric.js";
import GrilleEditor from "./screens/teacher/GrilleEditor.jsx";
import TipsEditor from "./screens/teacher/TipsEditor.jsx";
import { ChonAvatar, ONhapUsername } from "./screens/account/DanhTinh.jsx";
import NotificationDropdown from "./screens/student/NotificationDropdown.jsx";
/* TheLat3D KHÔNG import storageShim — nó là thành phần trình bày thuần, nhận
   mọi thứ qua props. Đó là lý do duy nhất nó được phép có mặt ở đây; xem quy
   tắc ở đầu file. */
import TheLat3D from "./screens/student/TheLat3D.jsx";
import TheBoThe from "./screens/student/TheBoThe.jsx";
/* ThuVienBoThe nhận `ds` qua props và import hằng số từ shared/kyNang.js —
   không chạm storageShim, nên vào được đây. Đó là lý do KY_NANG được tách ra
   một file riêng, cùng lối với ChonDoanVan.jsx. */
import ThuVienBoThe from "./screens/student/ThuVienBoThe.jsx";
import LuyenBoThe from "./screens/student/LuyenBoThe.jsx";
import XemLaiDau from "./screens/student/XemLaiDau.jsx";
import NguPhap from "./screens/student/NguPhap.jsx";
import { DanhSachHocSinh } from "./screens/teacher/TheoDoiHocSinh.jsx";
/* 31 học sinh giả để xem bố cục danh sách gọn + chia trang (18/10). */
function SoanBaiThu() {
  const [draft, setDraft] = React.useState({ id: "thu", title: "", level: "B1", skill: "Écoute", skills: ["Écoute"], consigne: "", usageType: "assignment",
    deadline: "", audioUrl: "", readingText: "", imageUrl: "", timeLimit: "", targeted: false, assignedClasses: [], assignedExtra: [], assignedTo: null, createdAt: 0,
    questions: [{ id: "q1", type: "qcm", prompt: "Où se passe la scène ?", options: ["À la gare", "Au marché"], answer: 0 }, { id: "q2", type: "fill", prompt: "Je ______ au cinéma.", accepted: "vais" }] });
  return <div className="mx-auto max-w-5xl py-4"><Builder draft={draft} setDraft={setDraft} accounts={[{ name: "Học sinh 1" }, { name: "Học sinh 2" }]} publish={() => alert("lưu")} cancel={() => history.back()} /></div>;
}

const HS_GIA = Array.from({ length: 31 }, (_, i) => ({ id: null, name: `Học sinh ${i + 1}`, email: `hs${i + 1}@vidu.vn`, status: "active" }));
const DAU_MAU = { cau: [{ chieu: "nghia", de: "du coup", luaChon: ["thế là, vậy nên", "tuy nhiên", "ngay lập tức", "dù sao"], dapAn: 0, chon: 0 }, { chieu: "nghia", de: "faire état de", luaChon: ["làm hỏng", "cho biết, nêu ra", "phủ nhận", "đề nghị"], dapAn: 1, chon: 3 }, { chieu: "tu", de: "do, vì (+ danh từ)", luaChon: ["grâce à", "pourtant", "en raison de", "bref"], dapAn: 2, chon: 0 }] };
const THE_MAU = [["en raison de", "do, vì", "En raison de travaux, la ligne est fermée."], ["du coup", "thế là, vậy nên", "Il pleuvait, du coup je suis resté."], ["faire état de", "cho biết, nêu ra", "Le rapport fait état de retards."]].map(([a, b, c], i) => ({ card_id: "m" + i, matTruoc: a, matSau: b, viDu: c, due_at: "2026-10-15", interval_days: 1, ease: 2.5, reps: 0, lapses: 0 }));

/* Màn « Flashcard » (thẻ của tôi) với thẻ giả: thêm, sửa, xoá chạy trên bộ nhớ, không gọi mạng. */
function useTheCuaToiThu() {
  const ngay = (n) => { const d = new Date(Date.now() + n * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const [ds, setDs] = React.useState(() => [
    ["le billet", "tấm vé", "J'achète un billet de train.", "Du lịch", -1, 0, 0, 0],
    ["la correspondance", "chuyến nối", "", "Du lịch", 0, 3, 2, 6],
    ["néanmoins", "tuy nhiên", "Il pleut ; néanmoins, nous sortons.", "Đề B1 · Đề 2", 0, 2, 0, 6],
    ["se débrouiller", "tự xoay xở", "", "Thẻ tự tạo", 5, 4, 3, 10],
    ["le quai", "sân ga", "Le train part du quai 3.", "Du lịch", 30, 6, 0, 34],
    ["en revanche", "ngược lại", "", "Đề B1 · Đề 2", 12, 3, 0, 15],
    ["le loyer", "tiền thuê nhà", "", "Thẻ tự tạo", 0, 0, 0, 0],
  ].map(([matTruoc, nghia, ghiChu, nhom, han, reps, lapses, iv], i) => ({ id: "t" + i, card_id: "t" + i, matTruoc, matSau: nghia, nghia, ghiChu, nhom, taoLuc: ngay(-i), due_at: ngay(han), reps, lapses, interval_days: iv, ease: 2.5 })));
  return { soTu: ds, ten: "Linh Nguyễn", onOnLoc: () => {},
    onThemThe: async (m) => { setDs((d) => [{ id: "m" + Date.now(), matTruoc: m.tu.trim(), matSau: m.nghia.trim(), nghia: m.nghia.trim(), ghiChu: m.viDu, nhom: m.nhom || "Thẻ tự tạo", taoLuc: "9999", due_at: ngay(0), reps: 0, lapses: 0, interval_days: 0 }, ...d]); return true; },
    onSuaThe: async (x, m) => { setDs((d) => d.map((y) => (y.id === x.id ? { ...y, matTruoc: m.tu, matSau: m.nghia, nghia: m.nghia, ghiChu: m.viDu, nhom: m.nhom } : y))); return true; },
    onXoaThe: (x) => setDs((d) => d.filter((y) => y.id !== x.id)) };
}
/* Thư viện + màn học nối với nhau (22/12), thẻ giả: chấm thẻ chỉ đổi trên bộ nhớ. */
const BO_THE_THU2 = [["Khẩu ngữ khi nghe hội thoại", "CO", "truyen-thong", "Những tiếng đệm người Pháp hay nói."], ["Số, giờ và ngày tháng khi nghe", "CO", "di-lai-so", "Nghe là ghi lại được ngay."], ["Thông báo ở nhà ga", "CO", "di-lai-so", ""],
  ["Từ vựng Lộ trình: Môi trường và khí hậu", "CE", "moi-truong", "Khí hậu, ô nhiễm, tái chế."], ["Từ vựng Lộ trình: Giáo dục", "CE", "lt-giao-duc", "Trường lớp, thi cử, học phí."], ["Từ vựng Lộ trình: Du lịch và văn hoá", "CE", "lt-du-lich", ""], ["Từ vựng Lộ trình: Việc làm và làm việc từ xa", "CE", "lt-viec-lam", "Công sở, hợp đồng, phỏng vấn."],
  ["Từ nối trong bài đọc", "CE", "tu-noi", ""], ["Mở và kết thư trang trọng", "PE", "thu-tu", "Công thức mở đầu, kết thư."], ["Nêu và bảo vệ ý kiến", "PO", "y-kien", "Nói sao cho thuyết phục."], ["Bộ trả phí thử", "PO", "ke-chuyen", ""]]
  .map(([ten, kyNang, chuDe, moTa], i) => ({ id: "b" + i, ten, kyNang, chuDe, moTa, congKhai: true, soThe: 50, traPhi: i === 10, khoa: i === 10, gia: i === 10 ? 29000 : 0, tacGia: { ten: "", avatar: null } }));
const TU_MAU_THU = new Map([["b0", ["du coup", "bah", "ben"]], ["b1", ["midi et quart", "minuit"]], ["b2", ["le quai", "la voie", "en retard"]], ["b3", ["la pollution", "le recyclage", "la canicule"]], ["b4", ["la rentrée", "les frais de scolarité", "réviser"]], ["b5", ["le séjour", "le patrimoine"]], ["b6", ["l'entretien", "le télétravail", "embaucher"]], ["b7", ["cependant", "en revanche", "ainsi"]], ["b8", ["Cordialement", "Madame, Monsieur"]], ["b9", ["à mon avis", "je trouve que"]]]);
const THE_THU2 = [["le quai", "sân ga", "Le train part du quai numéro trois."], ["la voie", "đường ray", "Éloignez-vous de la voie."], ["le billet", "tấm vé", "J'ai perdu mon billet de train."], ["en retard", "trễ, muộn", "Le train est en retard de dix minutes."], ["la correspondance", "chuyến nối", "J'ai raté ma correspondance à Lyon."], ["le guichet", "quầy bán vé", "Demandez au guichet."],
  ["composter", "dập vé", ""], ["voyager", "đi du lịch", "J'aime voyager en train."], ["la valise", "va li", "Ma valise est trop lourde."], ["l'horaire", "giờ tàu", "Vérifiez l'horaire sur l'écran."], ["Votre attention, s'il vous plaît.", "Xin quý khách chú ý.", "Votre attention, s'il vous plaît : le train arrive."], ["Il est interdit de…", "cấm (làm gì)", ""], ["annuler", "huỷ", "Ils ont dû annuler le départ."], ["le trajet", "chặng đường", "Le trajet dure deux heures."]]
  .map(([matTruoc, matSau, viDu], i) => ({ card_id: "m" + i, matTruoc, matSau, viDu, phienAm: i === 0 ? "[kɛ]" : null, due_at: i > 11 ? "2099-01-01" : "2026-01-01", interval_days: i > 11 ? 30 : i > 8 ? 6 : 1, ease: 2.5, lapses: i === 9 ? 3 : 0, reps: i > 11 ? 5 : i > 8 ? 2 : 0 }));
function BoTheThu() {
  const cua = useTheCuaToiThu();
  const [bo, setBo] = React.useState(() => (new URLSearchParams(window.location.search).has("hoc") ? BO_THE_THU2[2] : null));
  return bo ? <LuyenBoThe key={bo.id} bo={bo} theMau={THE_THU2} dsBo={BO_THE_THU2} onDoiBo={setBo} onThoat={() => setBo(null)} />
    : <><div className="px-4 pt-4"><HocTapTab /></div><ThuVienBoThe apiDau={API_DAU_THU} ds={BO_THE_THU2} tuMau={TU_MAU_THU} daThuoc={new Map([["b2", 6], ["b3", 21]])} {...cua} onOnSoTu={() => setBo({ id: "so", ten: "Sổ từ của tôi", soTu: true })} onMo={(b) => (b.khoa ? alert("khoá") : setBo(b))} /></>;
}
import HocTapTab from "./screens/student/HocTapTab.jsx";
import NeoNguLieu from "./screens/student/NeoNguLieu.jsx";
import ChonDoanVan from "./screens/teacher/ChonDoanVan.jsx";
import TeamSection from "./screens/public/TeamSection.jsx";
import TroChoiMan from "./screens/student/TroChoiMan.jsx";
import { sinhLuot } from "./shared/troChoiThe.js";
import Builder from "./screens/teacher/Builder.jsx";
import XemDeThu from "./screens/teacher/XemDeThu.jsx";
/* Một ải có đủ chín trò, mỗi trò một câu, để xem hết trong một lượt (?tro=go: chỉ xem một trò). */
const AI_THU = (() => {
  const { chuDe, kho } = LO_TRINH_THU.lt, c = chuDe[0], the = c.man.flatMap((m) => m.tu), du = new Map();
  for (let n = 0; n < 80 && du.size < 9; n++) for (const x of sinhLuot(the, { soCau: 12, kho, coNghe: true })) if (!du.has(x.kieu)) du.set(x.kieu, x);
  const mot = new URLSearchParams(window.location.search).get("tro");
  return { tieuDe: `${c.tenVi}: ${c.man[0].ten}`, mau: c.mau, so: 1, the, luotThu: mot ? [du.get(mot), du.get("nghia")] : ["nghia", "ve", "nghe", "phap", "toa", "ghep", "cum", "chu", "go"].map((k) => du.get(k)) };
})();
import LoiNgheBai from "./screens/practice/LoiNgheBai.jsx";
import { NhanXetVietLuyen } from "./screens/practice/LoiVietAI.jsx";
import XemKhieuNai from "./screens/teacher/XemKhieuNai.jsx";
import DuyetGoiY from "./screens/teacher/DuyetGoiY.jsx";
import BaoLoiBaiLuyen from "./screens/teacher/BaoLoiBaiLuyen.jsx";
import DuyetNhanCau from "./screens/teacher/DuyetNhanCau.jsx";
import DuyetNhap from "./screens/teacher/DuyetNhap.jsx";
import DatNeo from "./screens/teacher/DatNeo.jsx";
import SoanBoThe from "./screens/teacher/SoanBoThe.jsx";
import ExamComposer from "./screens/teacher/ExamComposer.jsx";
import GuiThongBaoThu from "./screens/teacher/GuiThongBao.jsx";
import DanhSachDenThu from "./screens/teacher/DanhSachDen.jsx";
import TinLienHe from "./screens/teacher/TinLienHe.jsx";
import { Teacher as TrangBaiTapGV, Accounts as TrangHocSinhGV } from "./screens/teacher/TeacherScreens.jsx";
import BaoLoiNguPhap from "./screens/teacher/BaoLoiNguPhap.jsx";
import TangTruong from "./screens/teacher/TangTruong.jsx";
import HoSoHocTap from "./screens/teacher/HoSoHocTap.jsx";
import OnHomNay from "./screens/student/OnHomNay.jsx";
import KiemTraDinhKy from "./screens/student/KiemTraDinhKy.jsx";
import KetQuaKiemTraGV from "./screens/teacher/KetQuaKiemTraGV.jsx";
import { TAT_CA as NP_TAT_CA, chiaPhan as npChiaPhan } from "./content/nguPhap/index.js";
import { KhoiTroiChay } from "./screens/exam/GhiAmBaiNoi.jsx";
import TienBoVip from "./screens/student/TienBoVip.jsx";
/* Dữ liệu giả cho Tiến độ học tập (06/11): ngày tính lùi từ hôm nay để lịch 12 tuần luôn có nội dung. */
const hocThu = () => ({
  capHoSo: "A2", baiHoc: [...NP_TAT_CA.filter((b) => b.cap === "A1"), ...NP_TAT_CA.filter((b) => b.cap === "A2").slice(0, 4)].map((b) => b.ma).concat("tv-do-an"),
  man: Array.from({ length: 40 }, (_, i) => ({ id: "m" + i, cap: ["A1", "A2", "B1", "B2"][i % 4], bat: true })), sao: [1, 5, 9].map((i) => ({ ma_man: "man:m" + i, sao: 2 })),
  bai: ["A2-CO-1", "A2-CO-1", "A2-CE-1", "TCF-CO-1", "TCF-CO-1"].map((kyNang, i) => ({ id: "bt" + i, title: "Bài " + i, level: "A2", kyNang, thuTu: i })),
  hist: { bt0: { best: 8, max: 10, tries: 1 }, bt3: { best: 8, max: 10, tries: 1 } },
});
const tienBoThu = () => {
  const ngay = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString("en-CA"); };
  const lich = {};
  [0, 1, 2, 4, 5, 6, 9, 10, 12, 13, 16, 17, 18, 19, 20, 24, 26, 27, 31, 34, 38, 39, 44, 45, 48, 53, 55, 59, 62, 66, 67, 73, 76, 80].forEach((n, i) => { lich[ngay(n)] = (i * 7) % 6 + 1; });
  [3, 11, 25].forEach((n) => { lich[ngay(n)] = 0; }); // có học mà không nộp bài
  const vip = !/[?&]vip=0/.test(window.location.search);   // &vip=0: xem như tài khoản thường
  if (!vip) return { ngay: lich, baoCao: { ok: false, ma: "CAN_VIP" }, cauSai: { ok: false, ma: "CAN_VIP" }, hoc: hocThu() };
  return {
    hoc: hocThu(),
    ngay: lich,
    baoCao: { ok: true, tu: ngay(6), den: ngay(0), so_bai: 14, giay: 15840, ngay_hoc: 5,
      ky_nang: [
        { sk: "Écoute", tuan_nay: 78, tuan_truoc: 71, so_bai: 5 },
        { sk: "Lecture", tuan_nay: 64, tuan_truoc: 70, so_bai: 4 },
        { sk: "Production écrite", tuan_nay: 72, tuan_truoc: 72, so_bai: 2 },
        { sk: "Grammaire", tuan_nay: 85, tuan_truoc: null, so_bai: 3 },
      ],
      sai_lap: [
        { prompt: "Pourquoi le trafic est-il interrompu sur la ligne 4 ?", title: "Annonces dans le métro", exercise_id: "x1", so_lan: 3 },
        { prompt: "Selon l'article, combien de personnes ont participé au festival ?", title: "Un festival de quartier", exercise_id: "x2", so_lan: 2 },
      ],
      goi_y: [{ id: "g1", title: "Lire une petite annonce", level: "A2" }, { id: "g2", title: "Un courriel d'invitation", level: "A2" }, { id: "g3", title: "Le programme du musée", level: "B1" }] },
    cauSai: { ok: true, da_sua: 12, cau: [
      { question_id: 1, prompt: "Le magasin ouvre à quelle heure le dimanche ?", title: "Horaires d'un magasin", level: "A1", store: "exam", exercise_id: "x3", so_lan_sai: 2, loi_giai: "Văn bản ghi « le dimanche : de 10 h à 13 h », nên giờ mở cửa là 10 h." },
      { question_id: 2, prompt: "Qu'est-ce que Julie propose à Marc ?", title: "Un message vocal", level: "A2", store: "practice", exercise_id: "x4", so_lan_sai: 1, loi_giai: null },
    ] },
    nguPhap: [],
    /* 09/11: hồ sơ lỗi viết, dữ liệu GIẢ (ngày tính lùi từ hôm nay). */
    loiViet: { level: "A2", dongs: [
      { created_at: new Date(Date.now() - 2 * 864e5).toISOString(), loi: [{ trich: "les nourriture", sua: "la nourriture", loai: "article", giai_thich: "« Nourriture » là danh từ giống cái số ít." }, { trich: "délicieux", sua: "délicieuse", loai: "accord", giai_thich: "Tính từ hợp giống cái với « nourriture »." }, { trich: "nous avon", sua: "nous avons", loai: "conjugaison", giai_thich: "« avoir » với « nous » là « avons »." }] },
      { created_at: new Date(Date.now() - 9 * 864e5).toISOString(), loi: [{ trich: "une film", sua: "un film", loai: "article", giai_thich: "« Film » là danh từ giống đực." }, { trich: "je suis allé à le cinéma", sua: "je suis allé au cinéma", loai: "preposition", giai_thich: "« à + le » viết thành « au »." }] },
      { created_at: new Date(Date.now() - 38 * 864e5).toISOString(), loi: [{ trich: "a", sua: "b", loai: "accord" }, { trich: "c", sua: "d", loai: "accord" }, { trich: "e", sua: "f", loai: "accord" }, { trich: "g", sua: "h", loai: "temps" }] },
    ] },
  };
};
const CAU_NGHE_THU = [
  { prompt: "Dialogue 1 : la personne achète…", explanation: "« Un aller simple pour Lyon » : aller simple là vé một chiều, nên chọn « un billet aller simple »." },
  { prompt: "Le billet coûte…", explanation: "« quarante euros » = 40 €. Bẫy: 14 € (quatorze)." },
  { prompt: "Dialogue 2 : la personne demande…", explanation: "« ce bus va à la mairie ? » : hỏi xe buýt có đi qua toà thị chính không." },
];
const LOI_NGHE_THU = {
  loi: [{ giong: "alloy", chu: "Dialogue un." }, { giong: "shimmer", chu: "Un aller simple pour Lyon, s'il vous plaît." }, { giong: "onyx", chu: "Ça fait quarante euros." }, { giong: "alloy", chu: "Dialogue deux." }, { giong: "echo", chu: "Pardon, ce bus va à la mairie ?" }],
  phan_tich: { loai: "Bốn đoạn hội thoại ngắn", chu_de: "Hỏi đường và đi lại bằng tàu, xe buýt, taxi.", y_chinh: ["Hội thoại 1: mua vé tàu một chiều đi Lyon, 40 euro.", "Hội thoại 2: hỏi xe buýt có đến toà thị chính không."] },
};
import { LuyenTheoCap, ChiTietKyNho, MeoKyNho, capDelfDaXem } from "./screens/practice/LuyenTheoCap.jsx";
import { TrangFAQ as TrangFAQThu } from "./screens/public/TrangPhapLy.jsx";
import BangGiaThu from "./screens/public/BangGia.jsx";
import { PhienCongKhai as PhienThu } from "./screens/public/KhungCongKhai.jsx";
import DoiTacThu from "./screens/public/DoiTacGiaoVien.jsx";
import ThachDauThu from "./screens/student/ThachDau.jsx";
/* Máy chủ Thách đấu giả: gửi thì thêm một trận chờ mình chơi, chơi xong thì trận đổi trạng thái. Chỉ trên bộ nhớ. */
const API_DAU_THU = (() => {
  const CD = [["moi-truong", "tu_vung", "Môi trường"], ["di-lai-so", "tu_vung", "Đi lại, con số và thời gian"], ["truyen-thong", "tu_vung", "Truyền thông và phỏng vấn"], ["lt-cong-nghe-so", "tu_vung", "Công nghệ số và trí tuệ nhân tạo"], ["lt-giao-duc", "tu_vung", "Giáo dục"], ["lt-du-lich", "tu_vung", "Du lịch và văn hoá"], ["lt-suc-khoe", "tu_vung", "Sức khoẻ, thể thao và ăn uống"], ["lt-viec-lam", "tu_vung", "Việc làm và làm việc từ xa"], ["tu-noi", "ngu_phap", "Từ nối và lập luận"], ["y-kien", "ngu_phap", "Bày tỏ ý kiến"], ["thu-tu", "ngu_phap", "Thư trang trọng"], ["ke-chuyen", "ngu_phap", "Kể chuyện ở quá khứ"]]
    .map(([ma, nhom, ten], i) => ({ ma, nhom, ten_vi: ten, ten_fr: ten, ten_en: ten, so_the: 48 + i * 4, so_bo: 2 }));
  const BAN = ["Minh Anh", "Quốc Bảo", "Thu Trang", "Nguyễn Hoàng Bảo Châu", "Gia Hân", "Đức Long"].map((name, i) => ({ id: "u" + i, name, username: "ban" + i, avatar: "" }));
  const tran = (id, cd, ban, x) => ({ id, bo: CD[cd].ten_vi, chu_de: CD[cd].ma, chu_de_ten: { vi: CD[cd].ten_vi, fr: CD[cd].ten_fr, en: CD[cd].ten_en }, tong: 10, toi_thach: false, doi_phuong: BAN[ban], toi_xong: false, ho_xong: false, ...x });
  let ds = [tran("t1", 0, 0, { ho_xong: true }), tran("t2", 5, 3, { toi_thach: true }), tran("t3", 8, 2, { toi_thach: true, toi_xong: true, toi_dung: 7, toi_giay: 64 }),
    tran("t4", 1, 1, { toi_xong: true, toi_dung: 9, toi_giay: 58, ho_xong: true, ho_dung: 7, ho_giay: 71 }), tran("t5", 6, 4, { toi_thach: true, toi_xong: true, toi_dung: 6, toi_giay: 80, ho_xong: true, ho_dung: 8, ho_giay: 66 }), tran("t6", 3, 5, { toi_xong: true, toi_dung: 8, toi_giay: 60, ho_xong: true, ho_dung: 8, ho_giay: 60 })];
  const xong = (x) => Promise.resolve(x);
  return { ds: () => xong([...ds]), ban: () => xong(BAN), chuDe: () => xong(CD),
    tao: (b, c) => { const id = "m" + ds.length; ds = [tran(id, CD.findIndex((x) => x.ma === c), +b.slice(1), { toi_thach: true }), ...ds]; return xong({ id }); },
    layDe: () => xong({ cau: DAU_MAU.cau.map(({ chieu, de, luaChon }) => ({ chieu, de, luaChon })) }),
    nop: (id, tl) => { const dung = DAU_MAU.cau.filter((c, i) => c.dapAn === tl[i]).length, tong = DAU_MAU.cau.length; ds = ds.map((d) => (d.id === id ? { ...d, toi_xong: true, toi_dung: dung, toi_giay: 21, tong } : d)); return xong({ dung, tong, giay: 21 }); },
    xemLai: () => xong(DAU_MAU) };
})();
import GiaoTrinhA1 from "./screens/giaoTrinh/GiaoTrinhA1.jsx";
import { MungXongA1 } from "./screens/giaoTrinh/ChungNhanA1.jsx";
import { GIAO_TRINH_A1, moiBai as moiBaiA1 } from "./content/giaoTrinh/a1/index.js";
import { NoiDungGT } from "./screens/giaoTrinh/KhoiGiaoTrinh.jsx";
import { GIAO_TRINH_A2, moiBai as moiBaiA2 } from "./content/giaoTrinh/a2/index.js";
import { GIAO_TRINH_B1, moiBai as moiBaiB1 } from "./content/giaoTrinh/b1/index.js";
import { locKhoiTheoBan } from "./shared/locBan.js";
import { CapGT } from "./screens/giaoTrinh/capGT.js";
import { KHOI_CD1 } from "./content/giaoTrinh/a1/docCd1.js";
import { KHOI_CD2 } from "./content/giaoTrinh/a1/docCd2.js";
import { KHOI_CD3 } from "./content/giaoTrinh/a1/docCd3.js";
import { KHOI_CD4 } from "./content/giaoTrinh/a1/docCd4.js";
import { KHOI_CD5 } from "./content/giaoTrinh/a1/docCd5.js";
import { KHOI_CD6 } from "./content/giaoTrinh/a1/docCd6.js";
import { KHOI_CD7 } from "./content/giaoTrinh/a1/docCd7.js";
import { KHOI_CD8 } from "./content/giaoTrinh/a1/docCd8.js";
import { KHOI_CD9 } from "./content/giaoTrinh/a1/docCd9.js";
import { KHOI_KT2 } from "./content/giaoTrinh/a1/docKt2.js";
import { KHOI_KT3 } from "./content/giaoTrinh/a1/docKt3.js";
import ChonKyThi from "./screens/practice/ChonKyThi.jsx";
import ThanhTuu from "./screens/practice/ThanhTuu.jsx";
import { KY_NANG } from "./content/luyenTap/kyNang.js";
import { Lightbulb, PenLine } from "lucide-react";
import { Avatar, DS_AVATAR } from "./shared/avatars.jsx";
import NhanXetCauNgan from "./screens/student/NhanXetCauNgan.jsx";
import NhanXetTCF from "./screens/exam/NhanXetTCF.jsx";
import XemLaiBaiThi from "./screens/exam/XemLaiBaiThi.jsx";
import { BaoCaoChanDoan, DongTongKet, TomTatLiemChinh } from "./screens/exam/BaoCaoThi.jsx";
import { DanhSachKetQua, DaiDauKetQua } from "./screens/student/ExamResults.jsx";
import { BangKetLuan } from "./screens/exam/KetQuaVisual.jsx";
import PaymentModal from "./screens/student/PaymentModal.jsx";
import SanhThi from "./screens/exam/SanhThi.jsx";
import HoiLeon from "./shared/HoiLeon.jsx";
import NhacGiongPhap from "./shared/NhacGiongPhap.jsx";
import { goiVip } from "./shared/vip.js";
import MungChuoi from "./screens/dashboard/MungChuoi.jsx";
import MungHoanThanh from "./screens/practice/MungHoanThanh.jsx";
import ShareCardModal from "./shared/ShareCardModal.jsx";

const VI = {
  /* Phải khớp đủ các khoá mà navItems.js dùng. Thiếu khoá nào thì t() trả về
     chính tên khoá, và thanh bên hiện "nav.todo" thay vì "Cần làm" — trang
     xem thử khi đó nói dối về diện mạo thật. */
    path: {
      subtitle_topics: "{c} tuyến métro là {c} chủ đề xã hội, {n} trạm từ vựng. Chọn một tuyến rồi qua từng trạm.",
      topics: "Chủ đề",
      subtitle: "Mỗi màn là một bộ flashcard. Qua màn để mở màn tiếp theo.",
      stars: "{sao}/{tong} sao",
      chapter: "Chương {ky}",
      chapter_count: "{xong}/{n} trạm đã qua",
      sk_CO: "Nghe",
      sk_CE: "Đọc",
      sk_PE: "Viết",
      sk_PO: "Nói",
      boss: "Thử thách cuối chương",
      boss_of: "Thử thách chương {ky}",
      boss_hint: "Qua hết các trạm của chương để mở",
      locked: "Qua trạm trước để mở",
      start: "Bắt đầu",
      cards_n: "{n} thẻ",
      empty_title: "Lộ trình còn trống",
      empty_body: "Chưa có bộ flashcard công khai nào đủ 4 thẻ, nên chưa dựng được màn chơi. Lộ trình sẽ hiện ra khi giáo viên công khai bộ đầu tiên.",
      load_error: "Không đọc được lộ trình. Kiểm tra mạng rồi tải lại trang.",
      g_meaning: "Cụm này nghĩa là gì?",
      g_french: "Chọn cách nói bằng tiếng Pháp",
      g_match: "Ghép từng cụm với nghĩa của nó",
      g_correct: "Chính xác!",
      g_wrong: "Chưa đúng. Đáp án đúng:",
      g_continue: "Tiếp tục",
      g_quit: "Thoát",
      g_win: "Qua màn!",
      g_lose: "Hết tim rồi",
      g_lose_body: "Chơi lại để qua màn — câu hỏi sẽ được xáo mới.",
      g_mistakes: "Sai {n} lần",
      g_retry: "Chơi lại",
      g_back: "Về lộ trình",
      g_saving: "Đang lưu kết quả…",
      g_saved: "Đã lưu kết quả",
      g_save_err: "Chưa lưu được kết quả: {msg}",
      g_too_few: "Màn này có ít hơn 4 thẻ nên chưa đủ để chơi.",
      g_combo: "Chuỗi {n}",
    },
  nav: { gvHome: "Tổng quan", gvClasses: "Lớp học của tôi", gvAssign: "Giao bài & Kho đề", gvMarks: "Sổ điểm & Chấm bài", gvPartner: "Mã Đại sứ & Hoa hồng", xpShop: "Tiệm Quà Léon", dashboard: "Trang chủ", exercises: "Thư viện bài tập", students: "Theo dõi học sinh",
    practice: "Giáo trình", speak: "Nghe & Nói", grammar: "Học ngữ pháp", progress: "Tiến độ học tập", calendar: "Lịch", settings: "Cài đặt",
    todo: "Cần làm", done: "Đã nộp", assigned: "Bài tập được giao", account: "Tài khoản", stats: "Thống kê", exam: "Thi thử", delf: "DELF-DALF", tcf: "TCF Canada", tcf_tp: "TCF Pháp", exams: "Đề thi thử", results: "Kết quả thi", decks: "Flashcard",
    explanations: "Câu cần lời giải",
    anchors: "Neo ngữ liệu",
    leads: "Câu hỏi liên hệ", notify: "Thông báo",
    cards: "Thẻ ghi nhớ",
    primary: "Điều hướng chính", collapse: "Thu gọn thanh bên", expand: "Mở rộng thanh bên",
    menu: "Menu", people: "Lớp của bạn", close: "Đóng menu", open_menu: "Mở menu", tips: "Sổ tay lớp",
    path: "Lộ trình học tập", learn: "Học tập", review: "Ôn hôm nay", dict: "Từ điển", duel: "Thách đấu", games: "Trò chơi", myCards: "Flashcard của tôi", faq: "Câu hỏi thường gặp", drafts: "Duyệt nháp", grammarReports: "Báo lỗi & góp ý", scoreAppeals: "Khiếu nại điểm AI", hints: "Duyệt gợi ý", questionTags: "Nhãn câu hỏi", contactMsgs: "Tin liên hệ", blocklist: "Danh sách đen", growth: "Tăng trưởng", partners: "Giáo viên & Hoa hồng" },
  search: { exercises: "Bài tập", students: "Học sinh", empty: "Không tìm thấy kết quả.", error: "Không tìm được — kiểm tra kết nối rồi thử lại.", need_login: "Đăng nhập để tìm kiếm." },
  tour: { tc1_title: "Tổng quan việc học", tc1_body: "Số bài đã nộp, điểm trung bình và số bài đang chờ — cập nhật mỗi khi bạn nộp bài.", tc2_title: "Chuỗi ngày học", tc2_body: "Mỗi ngày nộp ít nhất một bài thì chuỗi tăng một ngày. Hôm nay chưa học thì chuỗi vẫn giữ tới nửa đêm.", tc3_title: "Theo dõi bạn học", tc3_body: "Nhập @username của bạn học để xem hôm nay họ đã học chưa, và so XP ở tab Xếp hạng.", tc4_title: "Giờ học", tc4_body: "Thời gian thật từ lúc mở bài tới lúc nộp, trong 7 ngày gần nhất.", tc5_title: "Kỹ năng", tc5_body: "Điểm theo từng kỹ năng DELF — nhìn cột thấp nhất để biết nên luyện gì tiếp.", gd1_title: "Nền tối và cài đặt", gd1_body: "Bấm vào ảnh đại diện để bật chế độ nền tối cho dịu mắt khi học buổi tối, vào trang Tài khoản, hoặc xem lại các hướng dẫn này bất cứ lúc nào.", gd2_title: "Sổ tay lớp", gd2_body: "Mẹo và cấu trúc hay quên do giáo viên ghi lại — mở ra tra nhanh ngay trong lúc làm bài.", xp1_title: "Điểm kinh nghiệm (XP)", xp1_body: "Đây là ví XP của bạn. Lần đầu hoàn thành một bài, bạn nhận 10 XP cộng 1 XP cho mỗi điểm đạt được.", xp2_title: "Đổi XP lấy bài trả phí", xp2_body: "Một số bài nâng cao là bài trả phí. Nếu giáo viên cho phép đổi bằng XP, bạn có thể dùng XP của mình để mở khoá chúng thay vì trả tiền.", xp3_title: "Bắt đầu tích XP!", xp3_body: "Chọn một kỹ năng và hoàn thành bài đầu tiên để nhận những XP khởi đầu nhé. Chúc bạn học tốt!", pf1_title: "Hoàn thiện hồ sơ", pf1_body: "Chào mừng bạn đến với FRACILE! Hãy dành 1 phút điền đầy đủ thông tin để có trải nghiệm học tập tốt nhất.", pf2_title: "Tên định danh (username)", pf2_body: "Tạo một @username duy nhất cho riêng bạn. Giáo viên dùng tên này để tìm và nhận ra bạn.", pf3_title: "Lộ trình học tập", pf3_body: "Chọn trình độ hiện tại và mục tiêu DELF/DALF của bạn, để giáo viên nắm được bạn đang ở đâu và muốn đi tới đâu.", pf4_title: "Lưu thông tin", pf4_body: "Điền xong thì bấm lưu lại để bắt đầu hành trình chinh phục tiếng Pháp cùng FRACILE nhé!", fc1_title: "Lọc theo kỹ năng", fc1_body: "Phân loại các bộ thẻ theo từng kỹ năng Nghe, Đọc, Viết, Nói để tập trung ôn luyện hiệu quả hơn.", fc2_title: "Nội dung chuẩn xác", fc2_body: "Toàn bộ flashcard trên FRACILE đều do giáo viên trực tiếp biên soạn. Bấm vào một bộ để bắt đầu ôn tập ngay!", fc3_title: "Nắm rõ khối lượng", fc3_body: "Mỗi bộ hiển thị rõ số lượng thẻ. Ôn một ít mỗi ngày — lịch ôn sẽ đưa lại đúng những thẻ bạn sắp quên.", skip: "Bỏ qua", next: "Tiếp theo", back: "Quay lại", finish: "Hoàn thành", cal1_title: "Tự động đồng bộ hạn nộp", cal1_body: "Mọi bài tập giáo viên giao sẽ tự động xuất hiện tại đây, để bạn không bỏ lỡ hạn nộp nào.", cal2_title: "Chủ động lên lịch học", cal2_body: "Bạn có thể tự thêm các khung giờ tự học, ôn thi DELF hoặc nhắc nhở cá nhân để quản lý thời gian hiệu quả.", cal3_title: "Theo dõi tiến trình", cal3_body: "Dễ dàng chuyển đổi giữa các tuần để xem lại lịch sử học tập hoặc lên kế hoạch cho tương lai." },
  network: { open: "Mạng lưới", title: "Mạng lưới học tập", followers: "Người theo dõi", following: "Đang theo dõi", follow_back: "Theo dõi lại", mutual: "Theo dõi nhau", empty_followers: "Chưa ai theo dõi bạn. Chia sẻ @username của bạn với bạn học nhé.", err: "Không thực hiện được — kiểm tra kết nối rồi thử lại." },
  follow: { tab_today: "Hôm nay", tab_week: "XP Tuần này", tab_rank: "Tổng XP", you: "bạn", rank_hint: "Theo dõi thêm bạn học để có bảng xếp hạng.", title: "Đang theo dõi", follow: "Theo dõi", unfollow: "Bỏ theo dõi", studied: "Đã học hôm nay", not_yet: "Chưa học", empty: "Chưa theo dõi ai. Bấm « Tìm bạn » để tìm theo tên, hoặc theo dõi một gợi ý bên dưới.", error: "Không tải được danh sách — thử tải lại trang.", modal_title: "Theo dõi bạn học", modal_help: "Nhập @username của người bạn muốn theo dõi.", err_khong_thay: "Không tìm thấy @username này.", err_chinh_minh: "Bạn không thể tự theo dõi chính mình.", err_chua_dang_nhap: "Phiên đăng nhập đã hết hạn.", err_mang: "Không gửi được — kiểm tra kết nối." },
  xp: { topbar_title: "Điểm kinh nghiệm (XP)", balance: "Số dư XP", balance_hint: "XP có được khi hoàn thành bài lần đầu: 10 XP + 1 XP mỗi điểm.", unlock_btn: "Đổi {n} XP", confirm_title: "Đổi {n} XP để mở khóa bài tập này?", cancel: "Hủy", err_khong_du_xp: "Bạn có {n} XP, cần {gia} XP.", err_khong_doi_duoc: "Bài này không đổi bằng XP được.", err_khong_co_ho_so: "Chưa tìm thấy hồ sơ của bạn.", err_chua_dang_nhap: "Phiên đăng nhập đã hết hạn.", err_mang: "Không đổi được — kiểm tra kết nối rồi thử lại.", con_thieu: "Còn thiếu {n} XP, ít nhất {ngay} ngày học nữa.", cach_kiem: "Kiếm XP: nộp bài mới, qua màn Lộ trình, điểm danh mỗi ngày." },
  notif: { title: "Thông báo", mark_all: "Đánh dấu đã đọc", empty_title: "Không có thông báo mới", empty_subtitle: "Bạn đã xem hết mọi thứ!", bell_unread: "Thông báo, {n} chưa đọc" },
  suivi: { tab_library: "Thư viện", tab_tracking: "Theo dõi học sinh", summary: "{n} lượt luyện tập · {hs} học sinh", tries: "{n} lần làm", tries_label: "Số lần làm", best: "Điểm cao nhất", last: "Lần gần nhất", skills: "Kỹ năng", deleted: "Bài đã bị xoá", empty_title: "Chưa có lượt luyện tập nào", empty_body: "Khi học sinh làm xong một bài trong thư viện, kết quả sẽ hiện ở đây.", note: "Luyện tập được chấm ngay: chỉ lưu điểm cao nhất, số lần làm và thời điểm — không lưu từng câu trả lời." },
  bd: {"save_failed":"Không lưu được bài.","edit_title":"Chỉnh sửa bài tập","new_title":"Bài tập mới","type_label":"Loại sử dụng","type_homework":"Bài tập về nhà","type_practice":"Luyện tập tự do","practice_note":"Bài này sẽ nằm trong Thư viện luyện tập, mọi học sinh đều làm được.","vocab_label":"Từ vựng (tuỳ chọn) — hiện trong menu « Luyện tập ▾ »","tips_label":"Giải thích / Mẹo (tuỳ chọn)","title_label":"Tiêu đề","instruction_label":"Đề bài / Hướng dẫn (tuỳ chọn)","level_label":"Trình độ","skills_label":"Kỹ năng (chọn nhiều)","deadline_label":"Hạn nộp (tuỳ chọn)","time_limit_label":"Thời gian làm bài (phút)","image_label":"Ảnh minh hoạ (tuỳ chọn)","remove_image":"Bỏ ảnh","audio_label":"Đường dẫn audio cho nghe hiểu (tuỳ chọn — URL mp3)","audio_hint":"Mẹo: tải mp3 lên Supabase Storage (bucket công khai) rồi dán URL công khai vào đây.","reading_label":"Văn bản đọc hiểu (tuỳ chọn) — học sinh sẽ thấy bố cục hai cột: văn bản | câu hỏi","reading_ph":"Dán bài báo hoặc văn bản cần đọc vào đây…","assignees_label":"Người nhận","assignees_all":"Giao cho toàn bộ học sinh","by_class":"Theo lớp","no_class":"Chưa có lớp nào — tạo ở mục Theo dõi học sinh.","by_student":"Theo từng học sinh","via_class":"Đã có trong lớp được chọn","duplicate":"Nhân bản","remove":"Xoá","q_prompt_ph":"Nội dung câu hỏi…","q_open_ph":"Đề bài (vd. câu cần dịch)…","correct":"Đáp án đúng","del_option":"Xoá phương án này","min_options":"Tối thiểu 2 phương án","qcm_hint":"2–6 phương án · tích đáp án đúng ở bên trái.","accepted_label":"Đáp án chấp nhận — ngăn cách bằng |","explain_label":"Giải thích khi làm sai (tuỳ chọn)","ordre_ph":"Gõ cả câu, vd. Je vais à l'école tous les jours.","gen_blocks":"Tách thành khối","merge_block":"Gộp với khối trước","del_block":"Xoá khối này","ordre_hint":"⇤ = gộp với khối trước (vd. « à » + « l'école »). Thứ tự trên là đáp án — học sinh sẽ nhận các khối đã xáo.","add_column":"+ Thêm đối tượng so sánh","add_criterion":"+ Thêm tiêu chí","criterion":"Tiêu chí","tableau_hint":"Tích CÓ hoặc KHÔNG ở mỗi ô để đặt đáp án.","justif_label":"Căn cứ cần trích (từ bài đọc)","model_label":"Đáp án mẫu / Gợi ý trả lời (tuỳ chọn)","t_qcm":"Trắc nghiệm","t_fill":"Điền vào chỗ trống","t_conj":"Chia động từ","t_open":"Tự luận","t_vf":"Đúng / Sai / ?","t_tableau":"Bảng CÓ/KHÔNG","t_ordre":"Sắp xếp câu","publish":"Xuất bản bài","cancel":"Huỷ","json_title":"Nhập JSON","json_load":"Chọn tệp .json","json_or":"hoặc dán nội dung vào ô trên","json_import":"Nhập","fill_hint":"Viết câu với ______ cho chỗ trống. Đáp án chấp nhận ngăn cách bằng | (vd. « vais|me rends »).","conj_hint":"Vd. đề: « Hier, nous (aller) ______ au cinéma. » Đáp án chấp nhận ngăn cách bằng | (vd. « sommes allés|sommes allées »).","sk_grammar":"Ngữ pháp","sk_vocab":"Từ vựng","sk_listening":"Nghe hiểu","sk_reading":"Đọc hiểu","sk_writing":"Viết","sk_speaking":"Nói","sk_translation":"Dịch","sk_communication":"Giao tiếp","sk_other":"Khác"},
  header: { replay_tours: "Xem lại hướng dẫn", teacher: "Giáo viên", student: "Học sinh", logout: "Đăng xuất",
    search: "Tìm bài tập, học sinh…", dark_mode: "Chuyển sang nền tối", light_mode: "Chuyển sang nền sáng",
    dark_mode_label: "Nền tối", settings: "Cài đặt" },
  identity: {
    display_name: "Tên hiển thị", display_name_ph: "Tên bạn muốn mọi người thấy",
    display_name_help: "Được trùng với người khác. Đổi lúc nào cũng được.",
    username: "Tên người dùng", username_ph: "vidu_2026",
    username_help: "Chữ thường, số và gạch dưới. Giáo viên tìm bạn bằng tên này.",
    checking: "Đang kiểm tra…", free: "Dùng được", taken: "Tên này đã có người dùng",
    unknown: "Chưa kiểm tra được — kiểm tra lại kết nối mạng",
    bad_ngan: "Quá ngắn — cần ít nhất 3 ký tự",
    bad_dai: "Quá dài — tối đa 20 ký tự",
    bad_bat_dau_so: "Không được bắt đầu bằng chữ số",
    bad_ky_tu_la: "Chỉ dùng chữ thường không dấu, số và gạch dưới",
    avatar_pick: "Chọn ảnh đại diện", avatar_help: "Năm con vật, hoặc chữ cái đầu tên bạn.",
    avatar_letter: "Chữ cái đầu", avatar_google: "Ảnh Google", avatar_change: "Đổi ảnh đại diện", close: "Đóng",
    identity_title: "Danh tính",
  },
  empty: { no_submission: "Hiện tại chưa có bài nộp nào." },
  tips: {
    title: 'Sổ tay lớp', subtitle: 'Mẹo hiện trong sổ tay của học sinh',
    add: 'Thêm mẹo', edit: 'Sửa', delete: 'Xoá', cancel: 'Huỷ', save: 'Lưu',
    confirm_delete: 'Xoá hẳn mẹo này?',
    move_up: 'Đưa lên trên', move_down: 'Đưa xuống dưới',
    f_title: 'Tiêu đề', f_title_ph: 'Ví dụ: à cause de / grâce à',
    f_body: 'Nội dung', f_body_ph: 'Viết ngắn gọn. Mỗi dòng ở đây là một dòng trong sổ tay.',
    need_title: 'Hãy nhập tiêu đề.',
    err_save: 'Không lưu được. Kiểm tra mạng rồi thử lại.',
    empty_title: 'Chưa có mẹo nào',
    empty_body: 'Thêm mẹo đầu tiên — nó sẽ hiện trong sổ tay của mọi học sinh.',
  },
  carnet: {
    title: 'Sổ tay của tôi', subtitle: 'Mẹo và cấu trúc hay quên',
    open: 'Mở sổ tay', close: 'Đóng sổ tay',
    search: 'Tìm trong sổ tay…',
    empty_title: 'Sổ tay còn trống',
    empty_body: 'Giáo viên chưa thêm mẹo nào. Chúng sẽ hiện ở đây.',
    no_result_title: 'Không tìm thấy gì',
    no_result_body: 'Thử một từ khoá khác, hoặc xoá ô tìm kiếm.',
    count: '{n} mẹo',
  },
  msg: {
    title: "Tin nhắn", title_unread: "Tin nhắn, {n} chưa đọc", new: "Soạn tin mới",
    soon: "Nhắn tin chưa mở",
    empty_title: "Chưa có tin nhắn nào",
    empty_body: "Phần nhắn tin với giáo viên đang được làm. Sẽ mở ở đây.",
  },
  cal: {
    title: "Lịch", week_of: "Tuần của {date}", today: "Hôm nay",
    prev_week: "Tuần trước", next_week: "Tuần sau",
    d1: "Thứ 2", d2: "Thứ 3", d3: "Thứ 4", d4: "Thứ 5", d5: "Thứ 6", d6: "Thứ 7", d0: "CN",
    s1: "T2", s2: "T3", s3: "T4", s4: "T5", s5: "T6", s6: "T7", s0: "CN",
    m1: "Tháng 1", m2: "Tháng 2", m3: "Tháng 3", m4: "Tháng 4", m5: "Tháng 5", m6: "Tháng 6",
    m7: "Tháng 7", m8: "Tháng 8", m9: "Tháng 9", m10: "Tháng 10", m11: "Tháng 11", m12: "Tháng 12",
    new_event: "Sự kiện mới", f_title: "Tiêu đề", f_date: "Ngày", f_time: "Giờ",
    f_title_ph: "Ví dụ: Ôn thi DELF", add: "Thêm vào lịch",
    kind_devoir: "Bài phải nộp", kind_custom: "Cá nhân",
    empty_week: "Tuần này chưa có gì.",
    empty_week_body: "Hạn nộp bài sẽ tự hiện ở đây. Bạn cũng có thể tự thêm sự kiện.",
    deadline_at: "Hạn nộp {time}", saved: "Đã thêm vào lịch.",
    need_title: "Hãy nhập tiêu đề.", delete: "Xoá sự kiện",
  },
  /* Chân thanh bên đổi sang lối "Đăng nhập" khi session là null — trạng thái
     chỉ xuất hiện từ khi có chế độ khách, nên khoá này trước đây chưa cần. */
  login: { signin: "Đăng nhập", err_google_disabled: "Đăng nhập bằng Google chưa được bật cho hệ thống này. Hãy dùng email và mật khẩu.", err_facebook_disabled: "Đăng nhập bằng Facebook chưa được bật cho hệ thống này. Hãy dùng Google hoặc email và mật khẩu." },
  auth: { or: "Hoặc", continue_with_google: "Tiếp tục với Google", continue_with_facebook: "Tiếp tục với Facebook", google_failed: "Không mở được cửa đăng nhập Google. Thử lại sau nhé.", facebook_failed: "Không mở được cửa đăng nhập Facebook. Thử lại sau nhé." },
  lang_label: "Ngôn ngữ",
  dash: {
    hello: "Xin chào", goal: "Mục tiêu", no_goal: "Bạn chưa đặt mục tiêu. Vào Cài đặt để chọn.",
    no_exercise_yet: "Chưa có bài tập nào được giao cho bạn.",
    completion: "Bài đã hoàn thành", submitted: "Đã nộp", of_assigned: "trên {n} bài được giao",
    profile_completion: "Hồ sơ hoàn thiện {pct}%",
    profile_hint: "Điền nốt để giáo viên hiểu rõ trình độ và mục tiêu của bạn.",
    avg_score: "Điểm trung bình", avg_empty: "Chưa có bài nào được chốt điểm",
    pending: "Đang chờ làm", overdue: "{n} bài đã quá hạn",
    streak: "Chuỗi ngày học",
    streak_unit: "ngày", streak_days: "ngày",
    streak_loading: "Đang tính…",
    streak_error: "Không đọc được — thử tải lại trang",
    streak_zero: "Làm một bài hôm nay là bắt đầu chuỗi",
    streak_empty: "Chưa tính được — hệ thống chưa ghi hoạt động theo ngày",
    skills: "Mức độ đồng đều theo kỹ năng",
    skills_note: "Tính từ các bài được giao đã chốt điểm.",
    skills_note_practice: "Tính từ điểm tốt nhất của bạn ở phần luyện tập.",
    skills_note_both: "Tính từ bài được giao đã chốt điểm và điểm tốt nhất ở phần luyện tập. Điểm luyện tập là lần làm tốt nhất, nên thường cao hơn.",
    skills_empty_title: "Chưa đủ dữ liệu để vẽ",
    skills_empty_body: "Hãy làm một bài trong phần Luyện tập, hoặc chờ giáo viên chốt điểm một bài được giao.",
    continue: "Học tiếp", continue_empty_title: "Không còn bài nào đang chờ",
    continue_empty_body: "Bạn đã nộp hết bài được giao.",
    questions: "{n} câu", due: "Hạn nộp", was_due: "Đã quá hạn",
    recent_submissions: "Bài nộp gần đây",
    recent_empty_body: "Bài nộp của học sinh sẽ hiện ở đây.", awaiting: "Chưa chấm",
    nothing_assigned_title: "Chưa được giao bài nào",
  },
  home: {
    welcome_back: "Chào mừng trở lại, {name}!",
    welcome_guest: "Chào mừng tới FRACILE",
    hero_sub_user: "Tiếp tục chỗ bạn đang dở, hoặc thử một bài mới ra.",
    hero_sub_guest: "Học tiếng Pháp qua bài tập có chấm điểm. Xem thử không cần tài khoản.",
    discover: "Khám phá bài mới",
    todo_title: "Cần làm",
    start: "Bắt đầu",
    new_practice: "Mới ra · Luyện tập",
    see_all: "Xem tất cả",
    questions: "{n} câu",
    minutes: "{n} phút",
    no_practice_title: "Chưa có bài luyện tập nào",
    no_practice_body: "Giáo viên chưa đăng bài luyện tập nào. Quay lại sau nhé.",
    guest_promo_title: "Tạo tài khoản để lưu tiến độ",
    guest_promo_body: "Không có tài khoản thì điểm và bài đã làm sẽ không được ghi lại.",
    signup: "Đăng ký",
    hours_title: "Giờ học",
    hours_empty: "Đăng nhập để theo dõi giờ học của bạn.", hours_none: "Chưa có giờ học nào được ghi — làm và nộp một bài để bắt đầu đếm.", hours_error: "Không đọc được giờ học — thử tải lại trang.", hours_week: "7 ngày gần nhất", hours_hm: "{h} giờ {m} phút", hours_m: "{m} phút", hours_note: "Tính từ lúc mở bài tới lúc nộp (tối đa 3 giờ mỗi lượt). Đọc bài mà chưa nộp thì chưa được tính.",
    activity_title: "Hoạt động gần đây",
    activity_empty: "Bài bạn nộp sẽ hiện ở đây.",
    scroll_prev: "Xem thẻ trước",
    scroll_next: "Xem thẻ sau",
  },
};
/* Thử trình soạn thang: giữ state thật để bấm được, như màn giáo viên. */
function GrilleThu() {
  const [g, setG] = React.useState(null);
  return <div className="mx-auto max-w-6xl py-6">
    <GrilleEditor level="B2" grille={g} onChange={setG} />
    <div className="mt-10 border-t border-line pt-8" id="mat-hoc-sinh">
      <PESelfEvaluation level="B2" rubric={g} />
    </div>
  </div>;
}

/* Một phần thi để xem thử.
 *
 * Màn thi nằm sau đăng nhập VÀ sau một lượt thi đang mở, nên không có đường nào
 * khác để nhìn thấy nó. Mà đúng ở đây mới có hai thứ từng hỏng lặng lẽ:
 *
 *   · `consigne` là HTML — dựng bằng chữ thuần thì học sinh đọc `<div style=…>`
 *   · `imageUrl` — với bài đọc hiểu, ảnh thường CHÍNH LÀ ngữ liệu
 *
 * Ảnh là data URI, không phải link Supabase: fixture không được phụ thuộc vào
 * mạng hay vào dữ liệu thật của lớp học. */
const ANH_MAU =
  "data:image/svg+xml;utf8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340">
       <rect width="600" height="340" fill="#EEF2FF"/>
       <text x="300" y="150" font-family="sans-serif" font-size="26" font-weight="700"
             fill="#2563EB" text-anchor="middle">Document de l'exercice</text>
       <text x="300" y="190" font-family="sans-serif" font-size="15"
             fill="#6E7280" text-anchor="middle">affiche · ticket · annonce</text>
     </svg>`);

/* Phiếu nhận xét AI mẫu (08/10): dữ liệu GIẢ chỉ để xem bố cục. */
const NHAN_XET_MAU = { model: "gpt-6-luna", goiY: {
  tong: 15.5, tong_toi_da: 25, so_cham_duoc: 6, so_tieu_chi: 6,
  tong_quat: "Bài viết đáp ứng được yêu cầu cơ bản của đề: bạn mời bạn sang chơi và nêu được hoạt động. Câu ngắn, dễ hiểu nhưng còn lỗi chia động từ và thiếu từ nối.",
  nhan_dinh_trinh_do: "Gần đạt trình độ A1: giao tiếp được ý chính, cần chắc hơn về chia động từ ở thì hiện tại.",
  tieu_chi: {
    consigne: { diem: 2, nhan_xet: "Đúng loại văn bản và đủ số từ.", diem_manh: "Bạn viết đúng thể loại thư mời, có người nhận rõ ràng.", can_cai_thien: "Thiếu ngày hẹn cụ thể mà đề yêu cầu.", trich_dan: "Viens chez moi en juillet !" },
    fiche: { diem: 7, nhan_xet: "Phiếu điền gần đủ.", diem_manh: "Các ô tên, quốc tịch, nghề nghiệp đúng.", can_cai_thien: "Ô ngày sinh viết sai định dạng.", trich_dan: "" },
    sociolang: { diem: 2, nhan_xet: "Có lời chào và ký tên, dùng tu đúng với bạn.", diem_manh: "Mở đầu « Salut Léa ! » hợp người nhận.", can_cai_thien: "Kết thư bằng một lời hẹn, ví dụ « À samedi ! ».", trich_dan: "Salut Léa !" },
    lexique: { diem: 2, nhan_xet: "Từ vựng đủ dùng ở A1.", diem_manh: "Dùng đúng từ chỉ địa điểm.", can_cai_thien: "Lặp lại « aller » nhiều lần.", trich_dan: "" },
    morpho: { diem: 2, nhan_xet: "Còn lỗi chia động từ.", diem_manh: "Mạo từ dùng đúng.", can_cai_thien: "Chia sai động từ với « nous ».", trich_dan: "Nous visiter le musée" },
    coherence: { diem: 0.5, nhan_xet: "Ý rời rạc.", diem_manh: "Có lời chào đầu thư.", can_cai_thien: "Thiếu từ nối giữa các câu.", trich_dan: "" },
  },
  uu_tien: ["Chia đúng động từ nhóm 1 ở ngôi « nous »", "Thêm lời chào và kết thư đúng kiểu thư thân mật", "Dùng « et », « mais » để nối hai câu ngắn"],
  cau_mau: [{ goc: "Nous visiter le musée", sua: "Nous visitons le musée.", vi_sao: "Động từ phải chia theo ngôi « nous »." }],
  /* 06/11: lỗi tô trong bài, yêu cầu của đề, số từ máy đếm. */
  kiem_tra: { so_tu: 38, toi_thieu: 40, toi_da: null, thieu_tu: true, thua_tu: false },
  yeu_cau: [
    { y: "Mời bạn sang chơi vào kỳ nghỉ", dat: "co", ghi_chu: "« Viens chez moi en juillet ! »" },
    { y: "Nêu các hoạt động sẽ làm cùng nhau", dat: "co", ghi_chu: "Biển và bảo tàng." },
    { y: "Hẹn ngày đến cụ thể", dat: "khong", ghi_chu: "Chỉ ghi « en juillet », chưa có ngày." },
    { y: "Chào và kết thư thân mật", dat: "mot_phan", ghi_chu: "Có lời chào, thiếu câu kết." },
  ],
  loi: [
    { trich: "Nous visiter", sua: "Nous visitons", loai: "conjugaison", giai_thich: "Động từ nhóm 1 với « nous » thêm đuôi -ons." },
    { trich: "la musée", sua: "le musée", loai: "article", giai_thich: "« musée » là danh từ giống đực." },
    { trich: "tres", sua: "très", loai: "orthographe", giai_thich: "« très » có dấu huyền." },
    { trich: "On va à la plage", sua: "On ira à la plage", loai: "temps", giai_thich: "Kế hoạch tương lai nên dùng futur simple hoặc futur proche." },
  ],
} };
const BAI_LAM_MAU = "Salut Paul,\nViens chez moi en juillet ! On va à la plage et au musée. Nous visiter la musée d'Orsay, c'est tres beau. Le soir, on mange une glace.\nBisous,\nLéa";
/* 06/11 bản 2: bài luyện viết CÓ điểm theo thang A1 không có « fiche » (15 điểm, từ 20/12), gợi ý tăng điểm, bài viết lại. */
const NHAN_XET_LUYEN_MAU = (() => {
  const { fiche, ...tieu_chi } = NHAN_XET_MAU.goiY.tieu_chi;
  return { ...NHAN_XET_MAU.goiY, loai: "luyen", tieu_chi, tong: 13.5, tong_toi_da: 22, so_cham_duoc: 5, so_tieu_chi: 5,
    loi_leon: "Thư mời của bạn vui lắm! Allez, sửa lại vài động từ là hoàn hảo.",
    tang_diem: [
      { tieu_chi: "consigne", viec: "Thêm ngày giờ cụ thể cho từng hoạt động, ví dụ « samedi matin, on va à la plage ».", them: 1 },
      { tieu_chi: "morpho", viec: "Chia lại « Nous visiter » thành « Nous visitons » và kiểm mọi động từ đi với « nous ».", them: 1 },
      { tieu_chi: "coherence", viec: "Nối các câu ngắn bằng « et », « puis », « après ».", them: 1.5 },
    ],
    bai_sua: "Salut Paul,\nViens chez moi en juillet ! Samedi matin, on va à la plage, puis l'après-midi, nous visitons le musée d'Orsay. C'est très beau ! Le soir, on mange une glace ensemble.\nÀ bientôt,\nLéa" };
})();
/* Tờ đề TCF (14/11): hàng kẻ khung như bản PDF luyện thi, nút nghe nhỏ cạnh từng câu. */
const AU = "https://cdszvnuaibnnkrvynyck.supabase.co/storage/v1/object/public/nghe/tcf-ca-de1-co-";
const PHAN_THI_TCF = { code: "CO", label: "Compréhension orale", minutes: 35, points: 699, exercises: [{
  id: "xem-tcf", title: "TCF Canada : Compréhension orale", level: "TCF", consigne: "<p>Chaque document est diffusé <strong>une seule fois</strong>.</p>", readingText: "", audioUrl: "",
  questions: [
    { id: "t1", ord: 1, type: "qcm", audio: AU + "01.mp3", anh: "https://ouch-prod-var-cdn.icons8.com/rh/illustrations/previews/faWP68YLZ2-CC9Ih.webp", prompt: "Écoutez les quatre propositions. Choisissez celle qui correspond à l'image.", options: ["", "", "", ""] },
    { id: "t2", ord: 2, type: "qcm", audio: AU + "03.mp3", prompt: "Écoutez l'extrait sonore et les quatre propositions. Choisissez la bonne réponse.", options: ["", "", "", ""] },
    { id: "t3", ord: 3, type: "qcm", audio: AU + "09.mp3", prompt: "Écoutez le document sonore et la question. Choisissez la bonne réponse.", options: ["D'apporter un document.", "D'acheter des médicaments.", "D'appeler leur mère.", "D'aller chez le médecin."] },
    { id: "t4", ord: 4, type: "qcm", doc: "<p>Léa,</p><p>Je suis au supermarché. Il n'y a plus de lait à la maison.</p><p>Je rentre à 18 h.</p><p>Papa</p>", prompt: "Où est le père de Léa ?", options: ["Au magasin.", "Au travail.", "À la maison.", "À l'école."] },
  ] }] };
const PHAN_THI_MAU = {
  code: "CE", label: "Activité 1 — les musées de Paris", minutes: 45, points: 25,
  exercise: {
    id: "xem-thu", title: "Activité 1", level: "B1",
    consigne: '<div style="text-align: center;"><span style="color: var(--mcf-ink);">'
      + "Vous êtes en vacances avec vos parents&nbsp;à Paris.</span></div>"
      + "<div><i>Vous cherchez un musée qui intéresse les adolescents.</i></div>",
    imageUrl: ANH_MAU, readingText: "", audioUrl: "",
    questions: [
      { id: "q1", ord: 0, type: "qcm", prompt: "Quel musée convient le mieux ?",
        options: ["Palais de la découverte", "Grande Galerie", "Arts et Métiers"] },
    ],
  },
};
/* Phần có HAI bài: để xem thanh chuyển bài và hộp « chưa làm xong » (08/10). */
PHAN_THI_MAU.exercises = [PHAN_THI_MAU.exercise, {
  id: "xem-thu-2", title: "Activité 2", level: "B2", consigne: "<p>Lisez le document puis répondez.</p>",
  imageUrl: "", audioUrl: "",
  readingText: "<p><strong>Un musée ouvert la nuit</strong></p><p>Depuis le mois de mai, le musée des Arts et Métiers reste ouvert jusqu&#39;à 22 heures le vendredi. Les visiteurs peuvent y découvrir les collections dans une ambiance plus calme.</p><p>Selon la direction, la fréquentation du soir a doublé en trois mois, surtout chez les jeunes actifs qui ne peuvent pas venir en semaine.</p>",
  questions: [
    { id: "q2", ord: 0, type: "qcm", prompt: "Le musée ouvre à quelle heure ?", options: ["9 h", "10 h", "11 h"] },
    { id: "q3", ord: 1, type: "vf", prompt: "Le musée est gratuit le dimanche." },
    /* Câu trả lời ngắn (lô 43, C1 Đọc): AI chấm ở grade. */
    { id: "q4", ord: 2, type: "court", heSo: 4, prompt: "Pourquoi le musée a-t-il décidé d'ouvrir le vendredi soir ?" },
    /* TCF (lô 44): câu có tài liệu riêng (q.doc) và câu tả tranh (q.anh, lựa chọn chỉ nghe). */
    { id: "q5", ord: 3, type: "qcm", doc: "<p><strong>PISCINE MUNICIPALE</strong></p><p>Fermée le lundi.</p><p>Du mardi au dimanche : de 7 h à 20 h.</p>", prompt: "Quand la piscine est-elle fermée ?", options: ["Le lundi.", "Le dimanche.", "Le matin.", "Le soir."] },
    { id: "q6", ord: 4, type: "qcm", anh: "https://ouch-prod-var-cdn.icons8.com/rh/illustrations/previews/faWP68YLZ2-CC9Ih.webp", prompt: "Écoutez les quatre propositions. Choisissez celle qui correspond à l'image.", options: ["", "", "", ""] },
  ],
}, {
  /* 17/11: bảng OUI/NON như đề B1 format mới, mỗi tài liệu một khung (ToDe.jsx › BangOuiNon). */
  id: "xem-thu-3", title: "Activité 3", level: "B1", imageUrl: "", audioUrl: "", readingText: "",
  consigne: "<p>Vous voulez suivre un cours. Vous choisissez en fonction des critères suivants :</p><p>• cours le soir ou le week-end ;<br>• moins de 100 € au total ;<br>• petit groupe ;<br>• possibilité d'essayer.</p><p>Pour chaque annonce, cochez (☒) OUI ou NON.</p>",
  questions: [{ id: "q7", ord: 0, type: "tableau", prompt: "",
    colonnes: [
      { id: "c1", titre: "Atelier de photographie", texte: "<p>" + "Vous rêvez de réussir enfin vos photos de voyage ? Notre atelier, animé par un photographe de presse, vous apprend à maîtriser la lumière, le cadrage et la retouche, avec votre propre appareil. Les séances ont lieu le mardi, de 19 h à 21 h, quand la plupart des participants ont fini leur journée de travail. Le cycle complet de dix séances revient à 120 €, sans compter les tirages papier. Comme nous tenons à ce que chacun puisse montrer ses images et poser ses questions, nous n'accueillons jamais plus de huit personnes. Attention : l'inscription vaut pour l'ensemble du cycle, et aucune séance de découverte n'est prévue." + "</p>" },
      { id: "c2", titre: "Cours de cuisine du monde", texte: "<p>" + "Chaque mois, un pays à l'honneur : le Maroc en septembre, le Japon en octobre, le Mexique en novembre. Le cours se déroule le samedi matin, de 9 h 30 à midi, dans la grande cuisine de la maison de quartier. Pour que l'ambiance reste conviviale, les participants cuisinent ensemble, à une douzaine autour du plan de travail, puis partagent le repas. Comptez 25 € la séance, ou 90 € si vous réservez d'un coup les quatre séances du trimestre. Vous hésitez ? Rien ne vous oblige à vous engager tout de suite : la première séance peut être réservée seule, et vous déciderez ensuite si vous continuez. Tablier et ingrédients fournis." + "</p>" },
      { id: "c3", titre: "Espagnol pour débutants", texte: "<p>" + "Vous partez bientôt en Espagne ou en Amérique latine ? Apprenez les bases de la langue avec Lucía, professeure native et diplômée. Les cours ont lieu en ligne, le lundi et le jeudi, de 12 h 15 à 13 h : l'idéal pour profiter de votre pause-déjeuner sans quitter le bureau. Les classes ne dépassent pas cinq élèves, ce qui laisse à chacun le temps de parler. Le trimestre complet coûte 85 €, supports de cours compris. Avant de vous décider, vous pouvez suivre un premier cours offert, sans aucune obligation de vous inscrire ensuite. Il suffit d'un ordinateur avec une caméra et un micro." + "</p>" },
      { id: "c4", titre: "Théâtre d'improvisation", texte: "<p>" + "Vous êtes timide, ou vous avez simplement envie de rire ? Le théâtre d'improvisation est fait pour vous. Rendez-vous chaque mercredi à 20 h, salle Molière, pour deux heures de jeux, d'exercices de voix et de petites scènes inventées sur le moment. Nos groupes réunissent entre quinze et vingt comédiens amateurs : plus on est nombreux, plus les scènes sont variées ! En fin d'année, un spectacle est présenté devant les familles. L'adhésion annuelle s'élève à 150 €, payables en trois fois. Pas sûr de vous ? Venez assister gratuitement à une séance en septembre, vous déciderez après." + "</p>" },
    ],
    criteres: [{ id: "h", texte: "Horaires" }, { id: "p", texte: "Prix" }, { id: "g", texte: "Groupe" }, { id: "e", texte: "Essai" }] }],
}];
/* 17/11: phần Viết trả lời một thư, thư in trong khung « Nouveau message » (ToDe.jsx › ThuDen). */
const PHAN_VIET_MAU = {
  code: "PE", label: "Production écrite", minutes: 45, points: 25,
  exercises: [{
    id: "xem-viet", title: "Production écrite", level: "A2", imageUrl: "", audioUrl: "", readingText: "",
    consigne: "<p><strong>Production écrite : 45 minutes.</strong></p>",
    questions: [{ id: "v1", ord: 0, type: "open", soTu: 60,
      prompt: "Vous ne pouvez pas venir. Vous répondez à Marie : vous la remerciez, vous expliquez pourquoi vous ne pouvez pas venir et vous proposez une autre sortie.",
      thu: { kieu: "mail", gioiThieu: "Votre collègue Marie vous envoie ce message.", de: "marie.lefort@mail.fr", objet: "Mon pot de départ",
        noiDung: "Bonjour à tous,\nJe quitte l'entreprise à la fin du mois. Je vous invite à mon pot de départ vendredi soir, à 18 h 30, dans la salle de réunion du deuxième étage. J'espère vous voir nombreux !\nMarie" } }],
  }],
};
PHAN_VIET_MAU.exercise = PHAN_VIET_MAU.exercises[0];

/* Thẻ lật 3D — chỉ dựng phần TRÌNH BÀY.
 *
 * `TheLat3D` nhận mọi thứ qua props và không chạm tới storageShim, nên đưa vào
 * trang xem thử không mở kết nối nào — đúng điều kiện duy nhất mà đầu file này
 * đặt ra cho việc đó.
 *
 * Có mặt ở đây vì hiệu ứng 3D là thứ KHÔNG bộ kiểm nào thay được: `check:css`
 * chỉ biết lớp có sinh ra CSS hay không, còn "lật xong có đọc được mặt sau
 * không, có thấy chữ ngược lúc quay không" thì phải nhìn bằng mắt. */
/* Thẻ bộ — chỉ dựng phần TRÌNH BÀY.
 *
 * `TheBoThe` nhận mọi thứ qua props và không chạm storageShim, nên đưa vào
 * trang xem thử không mở kết nối nào.
 *
 * Có mặt ở đây vì hover và active là thứ KHÔNG bộ kiểm nào thay được:
 * `check:css` chỉ biết lớp có sinh ra CSS hay không, còn "trỏ vào thì thẻ có
 * nổi lên và mũi tên có nhích không" thì phải rê chuột mới biết. */
function TheBoThu() {
  const bo = [
    { khoa: "loi_sai", ten: "Từ lỗi sai", Icon: Lightbulb,
      nen: "bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/40",
      the: new Array(9).fill(0) },
    { khoa: "tu_tao", ten: "Thẻ tự tạo", Icon: PenLine,
      nen: "bg-gradient-to-br from-pink-400 to-rose-500 shadow-lg shadow-pink-500/30 hover:shadow-2xl hover:shadow-pink-500/40",
      the: new Array(3).fill(0) },
  ];
  return (
    <div className="mx-auto max-w-3xl py-6">
      <h1 className="m-0 text-2xl font-extrabold text-ink">Thẻ ghi nhớ</h1>
      <p className="m-0 mt-1 text-sm text-soft">Rê chuột lên thẻ để xem hiệu ứng.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {bo.map((b) => <TheBoThe key={b.khoa} bo={b} onMo={() => {}} />)}
      </div>
    </div>
  );
}

/* Neo ngữ liệu — chỉ dựng phần TRÌNH BÀY.
 *
 * `NeoNguLieu` nhận mọi thứ qua props và không chạm storageShim, nên được phép
 * có mặt ở đây. Và nó PHẢI có mặt: toàn bộ giá trị của tính năng này nằm ở chỗ
 * nhìn thấy đoạn nào được tô, nên không nhìn thì không kiểm được. */
/* Bôi đen đoạn văn — chỉ dựng phần TRÌNH BÀY.
 *
 * `ChonDoanVan` chỉ import một hàm thuần, nên được phép có mặt ở đây. Và nó
 * PHẢI có mặt: `getSelection` phụ thuộc hành vi trình duyệt chứ không phải
 * logic, nên không bộ kiểm nào thay được việc bôi đen thật một lần. */
/* Đội ngũ chuyên môn — dữ liệu GIẢ, và nó chỉ sống ở đây.
 *
 * Quy tắc 1 của dự án: dữ liệu giả để xem bố cục chỉ nằm trong preview.jsx.
 * `src/screens/public/doiNgu.js` trên nhánh thật là một mảng RỖNG, nên khối
 * đội ngũ không hiện trên trang giới thiệu cho tới khi có người thật.
 *
 * Tên và bằng cấp dưới đây cố ý ghi rõ « (giả) » — để không ai chép nhầm sang
 * tệp thật rồi quên rằng chúng chưa bao giờ được kiểm chứng. */
const DOI_NGU_THU = [
  { ten: "Nguyễn Thu Hà (giả)", chucDanh: "Giáo viên · DALF C1 (giả)",
    gioiThieu: "Bảy năm luyện thi DELF B1–B2. Chuyên phần nói và phản xạ hội thoại." },
  { ten: "Trần Minh Khoa (giả)", chucDanh: "Giáo viên · DALF C2 (giả)",
    gioiThieu: "Chấm Production écrite theo thang chính thức. Từng ôn thi tại Grenoble." },
  { ten: "Lê Phương Anh (giả)", chucDanh: "Trợ giảng · DELF B2 (giả)",
    gioiThieu: "Theo sát học sinh mới bắt đầu, xây lộ trình từ A1 lên B1." },
];

function DoiNguThu() {
  return (
    <div className="mx-auto max-w-6xl py-6">
      <p className="m-0 rounded-xl bg-warn-soft p-3 text-xs font-semibold text-ink">
        Dữ liệu giả, chỉ để xem bố cục. Trên trang thật danh sách đang RỖNG nên
        khối này không hiện ra.
      </p>
      <TeamSection ds={DOI_NGU_THU} />
      <div className="mt-10">
        <p className="m-0 text-xs font-bold uppercase tracking-wide text-soft">
          Danh sách rỗng — đúng trạng thái đang chạy thật
        </p>
        <div className="mt-2 rounded-xl border border-line bg-surface p-4 text-sm text-soft">
          <TeamSection ds={[]} />
          (không dựng gì cả)
        </div>
      </div>
    </div>
  );
}

function ChonDoanThu() {
  const [chon, setChon] = useState("");
  const van = "<p>En 2019, les ventes ont fortement augmenté dans toute l'Europe.</p>"
    + "<p>Mais depuis 2023, la baisse concerne surtout les moins de 25 ans.</p>";
  return (
    <div className="mx-auto max-w-2xl py-6">
      <h1 className="m-0 text-2xl font-extrabold text-ink">Bôi đen đoạn văn</h1>
      <p className="m-0 mt-1 text-sm text-soft">
        Kéo chuột qua một đoạn bên dưới. Chuỗi lấy được hiện ở khung dưới cùng.
      </p>
      <div className="mt-4">
        <ChonDoanVan vanBan={van} onChon={setChon} />
      </div>
      <p className="m-0 mt-3 min-h-12 rounded-xl bg-surface2 p-3 text-sm text-ink">
        {chon.trim()
          ? <>Đang chọn: <em>« {chon.trim()} »</em></>
          : <span className="text-soft">Chưa chọn đoạn nào.</span>}
      </p>
      <p className="m-0 mt-3 text-xs text-soft">
        Thử bôi đen chính dòng chữ này — nó nằm NGOÀI đoạn văn, nên khung trên
        phải không đổi.
      </p>
    </div>
  );
}

function NeoThu() {
  const [chon, setChon] = useState(null);
  const vanBan = "<p>En 2019, les ventes ont fortement augmenté dans toute l'Europe.</p>"
    + "<p>Mais depuis 2023, la baisse concerne surtout les moins de 25 ans, "
    + "un renversement que les chercheurs jugent durable.</p>";
  const evidence = {
    trich: "depuis 2023, la baisse concerne surtout les moins de 25 ans",
    pieges: [
      { option: 0, trich: "En 2019, les ventes ont fortement augmenté",
        vi_sao: "Đúng số liệu, nhưng nói về năm 2019 — câu hỏi hỏi về giai đoạn từ 2023." },
      { option: 2, trich: "dans toute l'Europe",
        vi_sao: "Lặp nguyên cụm trong bài, nhưng nó gắn với vế tăng, không phải vế giảm." },
    ],
  };
  return (
    <div className="mx-auto max-w-2xl py-6">
      <h1 className="m-0 text-2xl font-extrabold text-ink">Chữa bài</h1>
      <p className="m-0 mt-1 text-sm text-soft">
        Chọn một đáp án để xem vì sao nó dụ được bạn.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {[["Chưa chọn", null], ["Chọn bẫy A", 0], ["Chọn bẫy C", 2], ["Chọn đúng", 1]].map(
          ([nhan, v]) => (
            <button key={nhan} type="button" onClick={() => setChon(v)}
              className={`rounded-full border-0 px-4 py-2 text-left text-sm font-bold ${
                chon === v ? "bg-primary text-white" : "bg-surface2 text-ink"}`}>
              {nhan}
            </button>
          ))}
      </div>
      <div className="mt-4">
        <NeoNguLieu vanBan={vanBan} evidence={evidence} chonSai={chon} />
      </div>
      <div className="mt-4">
        <NeoNguLieu vanBan={vanBan} evidence={{ trich: "một câu đã bị xoá khỏi bài" }} />
      </div>
    </div>
  );
}

function TheLatThu() {
  const [lat, setLat] = useState(false);
  return (
    <div className="mx-auto max-w-2xl py-6">
      <h1 className="m-0 text-2xl font-extrabold text-ink">Thẻ ghi nhớ</h1>
      <p className="m-0 mt-1 text-sm text-soft">Bấm vào thẻ để lật.</p>
      <TheLat3D
        truoc={{ nhan: "Câu hỏi", lang: "fr", chu: "Que montre la seconde étude américaine, parue en mai ?" }}
        sau={{ nhan: "Lời giải", lang: "vi", chu: "Đáp án đúng DIỄN ĐẠT LẠI ý của văn bản; đáp án kia lặp nguyên từ nhưng đổi chủ thể." }}
        viDu="L'étude montre que la baisse concerne surtout les moins de 25 ans."
        daLat={lat} onLat={() => setLat((v) => !v)} />
    </div>
  );
}

/* Màn mừng khi nộp xong bài Giáo trình: thử từng mức điểm; XP tới sau như trên trang thật. */
/* Thẻ chia sẻ (27/12): mọi loại thẻ, dữ liệu giả. &the=<khoá> mở thẳng một thẻ, &nguoi=1..3 đổi học viên. */
const THE_THU = {
  delf: { variant: "delf_full", de: "DELF B2 · Đề 2", level: "B2", sections: [{ code: "CO", score: 21.5, points: 25 }, { code: "CE", score: 19, points: 25 }, { code: "PE", score: 17.5, points: 25 }, { code: "PO", score: 18.5, points: 25 }] },
  chua: { variant: "delf_full", de: "DELF B1 · Đề 4", level: "B1", sections: [{ code: "CO", score: 11, points: 25 }, { code: "CE", score: 14.5, points: 25 }, { code: "PE", score: 4, points: 25 }, { code: "PO", score: null, points: 25 }] },
  tcf: { variant: "tcf_exam", de: "TCF Canada · Đề 1", level: "TCF", sections: [{ code: "CO", score: 512, points: 699 }, { code: "CE", score: 487, points: 699 }, { code: "PE", score: 12, points: 20 }, { code: "PO", score: 13, points: 20 }] },
  tcfthap: { variant: "tcf_exam", de: "TCF Canada · Đề 1", level: "TCF", sections: [{ code: "CO", score: 312, points: 699 }, { code: "CE", score: 280, points: 699 }] },
  tcftp: { variant: "tcf_exam", de: "TCF Pháp · Đề 1", level: "TCF_TP", sections: [{ code: "CO", score: 534, points: 699 }, { code: "MS", score: 498, points: 699 }, { code: "CE", score: 561, points: 699 }, { code: "PE", score: 14, points: 20 }, { code: "PO", score: 15, points: 20 }] },
  noi: { variant: "single_skill", de: "DELF B2 · Đề 3", level: "B2", code: "PO", score: 19.5, points: 25, trich: "Bạn trình bày luận điểm rõ ràng, chuyển ý tự nhiên bằng « en revanche » và « par ailleurs », phản hồi giám khảo nhanh, giữ được nhịp nói đều cho tới hết phần tranh luận.", chiSo: [{ ten: "Từ vựng", diem: 4, toiDa: 5 }, { ten: "Ngữ pháp", diem: 3.5, toiDa: 5 }, { ten: "Phát âm", diem: 4, toiDa: 5 }, { ten: "Mạch lạc", diem: 4.5, toiDa: 5 }] },
  noitcf: { variant: "single_skill", de: "TCF Canada · Đề 1", level: "TCF", code: "PO", score: 13, points: 20, trich: "Phát âm rõ, tốc độ ổn định, biết đặt câu hỏi lại cho người đối thoại." },
  nghe: { variant: "single_skill", de: "DELF A2 · Đề 1", level: "A2", code: "CO", score: 10, points: 25 },
  chuoi: { variant: "milestone", kieu: "chuoi", so: 14, tuan: [true, true, true, true, true, true, false] },
  khung: { variant: "milestone", kieu: "khung", ma: "FRAME_MAITRE" },
  cap: { variant: "milestone", kieu: "cap", tong: 1240 },
};
const NGUOI_THE_THU = [
  { ten: "Nguyễn Hoàng Bảo Quỳnh", username: "baoquynh", avatar: "chien", khung: "FRAME_LAUREAT", danhHieu: "FRAME_LAUREAT", tong: 2860 },
  { ten: "Trần Thị Ngọc Ánh Dương Đỗ Phương", username: "tranthingocanhduong1", avatar: "panda", khung: "FRAME_LEGENDE", danhHieu: "FRAME_LEGENDE", tong: 12450 },
  { ten: "Zoé Lefèvre", username: null, avatar: null, khung: null, danhHieu: null, tong: 40 },
  { ten: "Minh", username: "minh", avatar: "canard", khung: "FRAME_BERET", danhHieu: "FRAME_MAITRE", tong: 700 },
];
function TheChiaSeThu() {
  window.__THE = { the: THE_THU, nguoi: NGUOI_THE_THU }; // để script soát ảnh gọi thẳng veThe()
  const [k, setK] = useState(THAM_XT.get("the"));
  return (
    <div className="flex flex-wrap gap-2 p-4">
      {Object.keys(THE_THU).map((x) => <button key={x} type="button" onClick={() => setK(x)}>{x}</button>)}
      {THE_THU[k] && <ShareCardModal the={THE_THU[k]} nguoi={NGUOI_THE_THU[Number(THAM_XT.get("nguoi")) || 0]} onDong={() => setK(null)} />}
    </div>
  );
}
function MungBaiThu() {
  const MUC = [["Trọn vẹn", 12, 12, "S", 27], ["Tốt", 8, 10, "B", 14], ["Chưa đạt", 3, 12, "F", 0], ["Bài viết", 0, 0, null, 10]];
  const [m, setM] = useState(null);
  const [xp, setXp] = useState(0);
  return (
    <div className="flex gap-3 p-4">
      {MUC.map((x) => <button key={x[0]} type="button" onClick={() => { setXp(0); setM(x); setTimeout(() => setXp(x[4]), 900); }}>{x[0]}</button>)}
      {m && <MungHoanThanh nen={m[2] === 10 ? "linear-gradient(135deg,#2563EB,#1E40AF)" : "linear-gradient(135deg,#7C3AED,#5B21B6)"} diem={m[1]} tong={m[2]} hang={m[3]} xp={xp} onXong={() => setM(null)} />}
    </div>
  );
}
function MungChuoiThu() {
  const [moc, setMoc] = useState(0);
  return (
    <div className="mx-auto flex max-w-xl flex-wrap gap-2 py-6">
      {[3, 10, 30, 100, 200, 300, 400].map((m) => (
        <button key={m} type="button" onClick={() => setMoc(m)}
          className="cursor-pointer rounded-full border-0 bg-primary px-4 py-2 font-sans text-sm font-bold text-on-primary">{m} ngày</button>
      ))}
      {moc > 0 && <MungChuoi moc={moc} onDong={() => setMoc(0)} />}
    </div>
  );
}

function PhanThiTcfThu() {
  const [ans, setAns] = useState({});
  return (
    <div className="mx-auto max-w-4xl py-6">
      <PhanThi section={PHAN_THI_TCF} attemptId="xem-thu" answers={ans} setAnswers={setAns} xemThu onDone={() => {}} onBlur={() => {}} />
    </div>
  );
}

function PhanVietThu() {
  const [ans, setAns] = useState({});
  return (
    <div className="px-4">
      <PhanThi section={PHAN_VIET_MAU} attemptId="xem-thu" answers={ans} setAnswers={setAns} onDone={() => {}} onBlur={() => {}} onThoat={() => {}} tenDe="DELF A2 · Đề 1" examId="xem-viet" />
    </div>
  );
}

/* Phòng thi Nói (25/12): ?cap=A1 | B1 | B2 | TCF, ?gk=hong để thử khi giám khảo AI không vào được.
   Đề thật (rút gọn), giám khảo GIẢ, không ghi gì lên máy chủ. */
const BT_NOI_THU = {
  A1: { chuanBi: 10, phan: [
    { ten: "2. Échange d'informations (2 minutes environ)", cachLam: "Posez des questions à l'examinateur à l'aide des mots des cartes.", soRut: 1, sujets: ["habiter • travail • sport • week-end • musique • animal", "famille • cuisine • vacances • transport • film • anniversaire"].map((x, i) => ({ ma: "AB"[i], html: `<p>${x}</p>` })) },
    { ten: "3. Dialogue simulé (2 minutes environ)", cachLam: "Jouez la situation avec l'examinateur.", soRut: 1, sujets: [{ ma: "1", html: "<p><strong>À la boulangerie.</strong> Vous achetez du pain et des gâteaux pour un repas de famille. Vous demandez les prix et vous payez.</p>", bangGia: [{"ten": "Une baguette", "gia": "1,20 €"}, {"ten": "Un pain complet", "gia": "2,50 €"}, {"ten": "Un croissant", "gia": "1,30 €"}, {"ten": "Une tartelette aux fruits", "gia": "3,50 €"}, {"ten": "Un gâteau au chocolat (6 personnes)", "gia": "18 €"}] }] }] },
  B1: {"chuanBi": 10, "phan": [{"cachLam": "Jouez la situation. L'examinateur joue l'autre personne et n'est pas d'accord avec vous.", "soRut": 2, "sujets": [{"html": "<p>Votre entreprise propose la semaine de quatre jours, mais avec des journées plus longues. Vous en discutez avec un collègue qui n'est pas d'accord. Présentez vos arguments et répondez aux siens.</p>", "ma": "1"}, {"html": "<p>Votre colocataire veut adopter un chien. Vous pensez que l'appartement est trop petit. Vous en discutez et vous essayez de trouver une solution.</p>", "ma": "2"}], "ten": "2. Exercice en interaction (3 à 4 minutes)"}, {"cachLam": "Dégagez le thème du titre, puis présentez votre opinion sous la forme d'un exposé personnel de trois minutes environ. L'examinateur vous pose ensuite quelques questions.", "soRut": 2, "sujets": [{"html": "<p>« Les jeunes d'aujourd'hui veulent travailler moins pour vivre mieux. »</p>", "ma": "1"}, {"html": "<p>« Faut-il interdire le téléphone portable au collège et au lycée ? »</p>", "ma": "2"}], "ten": "3. Expression d'un point de vue (5 à 7 minutes)"}]},
  B2: { chuanBi: 30, phan: [{ ten: "Monologue suivi puis exercice en interaction", cachLam: "Choisissez un document.", soRut: 2, sujets: SUJET_B2_TP68.map((s) => ({ ...s, hoiLai: ["Vous semblez convaincu(e), mais n’est-ce pas un peu optimiste ?", "Dans votre pays, la situation est-elle comparable ?"] })) }] },
  TCF: {"chuanBi": 2, "phan": [{"cachLam": "Posez des questions à l'examinateur pour obtenir les informations dont vous avez besoin.", "soRut": 1, "sujets": [{"html": "<p>Je suis votre voisin(e). Je fais du ski de fond tous les week-ends en hiver. Vous voulez essayer. Posez-moi des questions (lieu, équipement, prix, niveau, etc.).</p>", "ma": "1"}, {"html": "<p>Je travaille dans une école de langues. Vous voulez suivre des cours d'anglais le soir. Posez-moi des questions (horaires, groupes, tarifs, professeurs, etc.).</p>", "ma": "2"}], "ten": "Tâche 2. Exercice en interaction (5 min 30)"}, {"cachLam": "Donnez votre opinion et justifiez-la avec des arguments et des exemples.", "soRut": 1, "sujets": [{"html": "<p>Selon vous, vaut-il mieux vivre en ville ou à la campagne ? Pourquoi ?</p>", "ma": "A"}, {"html": "<p>Les jeunes devraient-ils travailler pendant leurs études ? Donnez votre avis.</p>", "ma": "B"}], "ten": "Tâche 3. Expression d'un point de vue (4 min 30)"}]},
};
const GK_NOI_THU = ["Bonjour, installez-vous. Vous pouvez commencer.", "D'accord. Et pourquoi pensez-vous cela ?", "Je comprends. Pouvez-vous me donner un exemple ?", "Merci. Nous passons à la suite."];
let luotNoiThu = 0;
/* 1,2 giây tiếng « u » dạng WAV, chỉ để thấy trạng thái đang nói (trình duyệt đọc theo nội dung, không theo nhãn mpeg). */
const TIENG_THU = () => {
  const n = 9600, b = new window.Uint8Array(44 + n), v = new window.DataView(b.buffer), chuoi = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
  chuoi(0, "RIFF"); v.setUint32(4, 36 + n, true); chuoi(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); chuoi(36, "data"); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b[44 + i] = 128 + 18 * Math.sin(i / 9);
  return btoa(String.fromCharCode(...b));
};
const apiPhongNoiThu = async (b) => {
  await new Promise((r) => setTimeout(r, 300));
  window.__goiGk = [...(window.__goiGk ?? []), { viec: b.viec, phan: b.phan, ma: b.ma, the: b.the, coTieng: !!b.audio, chu: b.chu, tep: b.tep, tu: b.tu, het: b.het }];
  if (new URLSearchParams(window.location.search).get("gk") === "hong") return { ok: false, ma: "MANG" };
  const cap = new URLSearchParams(window.location.search).get("cap"), tiengThu = new URLSearchParams(window.location.search).get("tieng") === "0" ? "" : TIENG_THU();
  const thiSinhTruoc = { A1: [2, 3], B1: [2], TCF: [2] }[cap]?.includes(b.phan);
  if (b.viec === "bat_dau") { luotNoiThu = 0; return { ok: true, phienId: `thu-${b.phan}`, replique: thiSinhTruoc ? "" : GK_NOI_THU[0], audio: thiSinhTruoc ? "" : tiengThu }; }
  if (window.__gkHong > 0) { window.__gkHong -= 1; return { ok: false, ma: "MANG" }; }
  if (b.viec === "ket") return { ok: true, replique: "Merci. Nous passons à la partie suivante.", audio: tiengThu, fin: true };
  if (b.viec === "bu") return { ok: true };
  luotNoiThu += 1;
  return { ok: true, chep_loi: typeof b.chu === "string" ? b.chu : "Je pense que c'est une bonne idée, parce que tout le monde peut participer.", replique: GK_NOI_THU[luotNoiThu], audio: tiengThu, fin: luotNoiThu >= 3 };
};
/* Xem lại bài Nói dạng hội thoại (25/12): ?tcf cho thẻ TCF. */
const KB_THU = [
  { so: 1, luot: [{ ai: "gk", chu: "Bonjour ! Présentez-vous, s'il vous plaît." }, { ai: "hs", chu: "Bonjour, je m'appelle Linh. J'ai vingt ans et je suis étudiante. J'habite à Hanoï depuis cinq ans avec ma famille.", tep: "hs/x/gk/a-1-1.webm" }, { ai: "gk", chu: "Qu'est-ce que vous aimez faire le week-end ?" }, { ai: "hs", chu: "Le week-end, je aime jouer la guitare et je fais du sport avec mes amis.", tep: "hs/x/gk/a-1-2.webm" }] },
  { so: 3, luot: [{ ai: "hs", chu: "Bonjour madame, je veux deux baguettes, s'il vous plaît.", tep: "hs/x/gk/a-3-1.webm" }, { ai: "gk", chu: "Ah, désolée, il n'y a plus de baguettes aujourd'hui. Un pain complet, ça vous va ?" }, { ai: "hs", chu: "", tep: "hs/x/gk/a-3-2.webm" }, { ai: "gk", chu: "Merci beaucoup, l'épreuve orale est terminée. Bonne journée !" }] },
];
const LOI_KB_THU = [{ trich: "je aime", sua: "j'aime", loai: "syntaxe", giai_thich: "« je » rút gọn thành « j' » trước nguyên âm." }, { trich: "jouer la guitare", sua: "jouer de la guitare", loai: "preposition", giai_thich: "Nhạc cụ đi với « jouer de »." }];
const TN_KB_THU = [{ trich: "je aime jouer la guitare et je fais du sport avec mes amis", cau: "j'aime jouer de la guitare et faire du sport avec mes amis" }, { trich: "je veux deux baguettes", cau: "je voudrais deux baguettes" }];
function XemLaiNoiThu() {
  const nghe = async () => `data:audio/wav;base64,${TIENG_THU()}`;
  if (new URLSearchParams(window.location.search).has("tcf")) {
    return <div className="mx-auto max-w-2xl rounded-3xl bg-surface p-5"><NhanXetTCF nghe={nghe} ban={{ diem: 11, cap: "B2", nclc: 7, level: "TCF", ketQua: { tong_quat: "Bạn hoàn thành đủ ba tâche.", taches: [], loi: LOI_KB_THU, kich_ban: KB_THU, tu_nhien: TN_KB_THU } }} /></div>;
  }
  return <div className="mx-auto max-w-6xl py-6"><POSelfEvaluation po={{ attemptId: "xem-thu", cap: "A1", examId: "xem-thu", tuCham: {}, thu: true, nghe, aiGoiY: { diem: { }, ly_do: {}, tong_quat: "Bạn trả lời đủ các câu hỏi và mua được hàng.", loi: LOI_KB_THU, kich_ban: KB_THU, tu_nhien: TN_KB_THU } }} exerciseId="xem-thu" consigne="<p>Épreuve orale A1.</p>" /></div>;
}
/* Sảnh thi (26/12): xem hai chế độ khi chưa đạt mic; `window.__vao` giữ tuỳ chọn gửi đi khi vào phòng. */
function SanhThu() {
  const [mic, setMic] = useState(false);
  return <div className="mx-auto max-w-3xl px-4 pb-10"><SanhThi batGiamSat={THAM_XT.has("bat")} nhanKyThi="DELF B1" tieuDe="DELF B1 · Đề 1" kyNang="PO" tenKyNang="Nói" phut={25} coNoi micOk={mic} setMicOk={setMic} mienLuot
    chan={!mic} chanLyDo="Thử micro trước" choMic={!mic} onQuayLai={() => {}} onVao={async (o) => { window.__vao = o; return ""; }} /></div>;
}
function PhongNoiThu() {
  const cap = new URLSearchParams(window.location.search).get("cap") ?? "B2";
  return <PhanThi section={{ code: "PO", label: "Production orale", minutes: 20, points: 25, exercise: { id: `po-thu-${cap}`, level: cap, questions: [], consigne: "<p>Lisez bien le sujet avant de commencer.</p>", bocTham: BT_NOI_THU[cap] } }}
    attemptId="luot-thu" answers={{}} setAnswers={() => {}} onDone={() => { window.__daNop = true; }} onBlur={() => {}} onThoat={() => {}} examId="xem-noi" tenDe={`${cap} · Đề thử`} cheDo={new URLSearchParams(window.location.search).get("giamsat") ? "cuc_cang" : "thuong"} khongMic={new URLSearchParams(window.location.search).has("khongmic")}
    apiGiamKhao={apiPhongNoiThu} luuTep={async (x) => { window.__luuNoi = [...(window.__luuNoi ?? []), x.blob.size]; return { ok: true }; }}
    khoLuot={{ dat: async ({ attemptId, so, duoi }) => `hs/xem-noi/gk/${attemptId}-${so}-${Date.now()}.${duoi}`, tai: async (ten) => { window.__luuLuot = [...(window.__luuLuot ?? []), ten]; return true; } }} />;
}

function PhanThiThu() {
  const [ans, setAns] = useState({});
  return (
    <div className="px-4">
      <PhanThi section={PHAN_THI_MAU} attemptId="xem-thu" answers={ans} setAnswers={setAns}
        onDone={() => {}} onBlur={() => {}} onThoat={() => {}} tenDe="DELF B1 · Đề 1" examId="xem-thu" />
    </div>
  );
}

const dig = (o, k) => k.split(".").reduce((x, p) => (x == null ? undefined : x[p]), o);
const t = (key, vars) => {
  let s = dig(VI, key);
  if (typeof s !== "string") return key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
};
/* Phải khớp hình dạng của LANGS trong shared/i18n.jsx, kể cả phần tử thứ tư
   (mã ngắn). Thiếu nó thì nút chọn ngôn ngữ ở đây hiện mỗi lá cờ, và trang
   xem thử báo sai về diện mạo thật. */
const LANGS = [
  ["vi", "🇻🇳", "Tiếng Việt", "VN"],
  ["fr", "🇫🇷", "Français", "FR"],
  ["en", "🇬🇧", "English", "EN"],
];

const day = (n) => new Date(Date.now() + n * 86400000).toISOString();
const qs = (n) => Array.from({ length: n }, (_, i) => ({ id: "q" + i, type: "qcm" }));

/* Fixture: 6 bài, 4 đã nộp và chốt điểm ở 4 kỹ năng khác nhau. */
const EXERCISES = [
  { id: "e1", title: "Les articles définis", level: "A1", skills: ["Grammaire"], questions: qs(10), deadline: day(-3) },
  { id: "e2", title: "Compréhension : Le marché", level: "A2", skills: ["Lecture"], questions: qs(8), deadline: day(-1) },
  { id: "e3", title: "Dictée n°4", level: "A2", skills: ["Écoute"], questions: qs(12), deadline: day(-6) },
  { id: "e4", title: "Vocabulaire de la ville", level: "B1", skills: ["Vocabulaire"], questions: qs(15), deadline: day(-9) },
  { id: "e5", title: "Le passé composé", level: "B1", skills: ["Grammaire"], questions: qs(14), deadline: day(-2) },
  { id: "e6", title: "Rédiger une lettre formelle", level: "B2", skills: ["Production écrite"], questions: qs(6), deadline: day(5) },
];
const SUBMISSIONS = [
  { id: "s1", exerciseId: "e1", student: "Linh", autoScore: 9, autoMax: 10, graded: true, openMarks: {}, at: day(-3) },
  { id: "s2", exerciseId: "e2", student: "Linh", autoScore: 6, autoMax: 8, graded: true, openMarks: {}, at: day(-1) },
  { id: "s3", exerciseId: "e3", student: "Linh", autoScore: 7, autoMax: 12, graded: true, openMarks: {}, at: day(-6) },
  { id: "s4", exerciseId: "e4", student: "Linh", autoScore: 13, autoMax: 15, graded: true, openMarks: {}, at: day(-9) },
  { id: "s5", exerciseId: "e1", student: "Minh", autoScore: 5, autoMax: 10, graded: false, openMarks: {}, at: day(-2) },
];
const ACCOUNTS = [{ name: "Linh" }, { name: "Minh" }, { name: "Trang" }];

/* Fixture cho HomeDashboard — CHỈ sống trong trang xem thử này.

   Đây là chỗ duy nhất trong dự án được phép có bài tập bịa. Nhúng chúng vào
   chính component thì học sinh thật sẽ thấy bài không tồn tại và bấm vào là
   hỏng; ở đây thì không đường nào chạm tới người dùng.

   `createdAt` là số mili-giây như PracticeHub sinh ra, đảo lộn có chủ ý để
   thấy rõ việc sắp xếp "mới nhất trước" có thật sự chạy. */
const hoursAgo = (h) => Date.now() - h * 3600000;

const mockRecentExercises = [
  { id: "p1", title: "Les expressions de la cause", level: "B1", skills: ["Grammaire"],
    questions: qs(15), timeLimit: 20, createdAt: hoursAgo(2) },
  { id: "p2", title: "Au téléphone : prendre un rendez-vous", level: "A2", skills: ["Écoute"],
    questions: qs(10), timeLimit: 15, createdAt: hoursAgo(30) },
  { id: "p3", title: "Le subjonctif présent", level: "B2", skills: ["Grammaire"],
    questions: qs(18), timeLimit: 25, createdAt: hoursAgo(6) },
  { id: "p4", title: "Vocabulaire : la santé", level: "A1", skills: ["Vocabulaire"],
    questions: qs(12), createdAt: hoursAgo(96) },
  { id: "p5", title: "Lire un article de presse", level: "B2", skills: ["Lecture"],
    questions: qs(8), timeLimit: 30, createdAt: hoursAgo(50) },
  { id: "p6", title: "Traduire des proverbes", level: "B2+", skills: ["Traduction"],
    questions: qs(9), createdAt: hoursAgo(12) },
  { id: "p7", title: "Se présenter à l'oral", level: "A1", skills: ["Communication"],
    questions: qs(6), timeLimit: 10, createdAt: hoursAgo(72) },
];

/* Bài "Cần làm" đi qua nextUp(), vốn lọc theo người được giao và bỏ bài đã
   nộp — nên fixture phải là bài CHƯA có trong SUBMISSIONS của Linh, nếu
   không khối này sẽ rỗng và trông như hỏng. */
/* Lịch sử luyện tập của "Linh", đúng dạng PracticeHub ghi ra:
   { [exId]: { best, max, tries, at } }.

   p6 để `best: -1` có chủ ý — đó là dạng bản ghi PracticeHub tạo trước khi có
   điểm thật, và nó PHẢI bị loại khỏi biểu đồ chứ không được tính thành 0%. */
const mockPracticeHistory = {
  p1: { best: 12, max: 15, tries: 3, at: hoursAgo(1) },
  p2: { best: 6, max: 10, tries: 1, at: hoursAgo(20) },
  p5: { best: 7, max: 8, tries: 2, at: hoursAgo(40) },
  p7: { best: 3, max: 6, tries: 4, at: hoursAgo(60) },
  p6: { best: -1, max: 9, tries: 0, at: hoursAgo(70) },
};

/* Sự kiện lịch tự thêm, neo vào TUẦN HIỆN TẠI chứ không phải một ngày cố
   định — fixture ghim ngày cứng thì tuần sau mở trang xem thử sẽ trống trơn
   và trông như hỏng. */
const thisMonday = (() => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
})();
const atWeek = (dayOffset, h, m = 0) => {
  const d = new Date(thisMonday);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

const mockCalendarEvents = [
  { id: "c1", title: "Cours de Grammaire", at: atWeek(0, 9), kind: "custom" },
  { id: "c2", title: "Atelier phonétique", at: atWeek(1, 14, 30), kind: "custom" },
  { id: "c3", title: "Réviser le subjonctif", at: atWeek(2, 11), kind: "custom" },
  { id: "c4", title: "Conversation avec Camille", at: atWeek(3, 16), kind: "custom" },
  { id: "c5", title: "Examen blanc DELF B1", at: atWeek(4, 8, 30), kind: "custom" },
  /* Cố ý đặt ngoài khung 08:00–19:00 để kiểm việc kẹp vị trí: sự kiện lúc
     22:00 phải dồn xuống đáy cột, không được biến mất. */
  { id: "c6", title: "Podcast en français", at: atWeek(4, 22), kind: "custom" },
];

/* Hội thoại giả — CHỈ sống trong trang xem thử. Đường chạy thật không truyền
   `conversations`, nên bảng tin nhắn hiện trạng thái rỗng nói rõ tính năng
   chưa nối. Nhét mấy cuộc này vào component là để học sinh mở ra, thấy tên
   giáo viên, bấm vào rồi không có gì xảy ra. */
const mockConversations = [
  { id: "m1", name: "Prof. Hùng", preview: "Em nộp bài trễ hai hôm rồi nhé.", at: "09:12", unread: true },
  { id: "m2", name: "Trang", preview: "Câu 4 bài Le passé composé làm sao ạ?", at: "Hôm qua", unread: true },
  { id: "m3", name: "Prof. Camille", preview: "Bien joué pour la dictée !", at: "T3", unread: false },
  { id: "m4", name: "Minh", preview: "Mai mình ôn cùng nhau không?", at: "12/08", unread: false },
];

/* Mẹo cho sổ tay — CHỈ trong trang xem thử. Đường chạy thật đọc kho
   `mcf-tips`; chưa có mẹo nào thì hiện trạng thái rỗng. */
const mockTips = [
  { id: "t1", tag: "Méthode", title: "Connecteurs: dừng lại ở từ đảo chiều",
    body: "néanmoins · cependant · toutefois · en revanche · or\nQuan điểm thật của tác giả thường nằm NGAY SAU những từ này. Đề CE hay đặt quan điểm đối lập ở phía trước để bẫy." },
  { id: "t2", tag: "Piège", title: "à cause de / grâce à",
    body: "grâce à = nguyên nhân TỐT. à cause de = nguyên nhân XẤU.\nCả hai đi với DANH TỪ hoặc đại từ nhấn, không đi với mệnh đề." },
  { id: "t3", tag: "Grammaire", title: "Co từ bắt buộc",
    body: "de + le → du · de + les → des\nà + le → au · à + les → aux\n« à cause de les » không tồn tại." },
  { id: "t4", tag: "Grammaire", title: "parce que → parce qu’",
    body: "Élision trước nguyên âm hoặc h câm: parce qu’il, parce qu’une." },
  { id: "t5", tag: "Méthode", title: "Comme luôn mở đầu câu",
    body: "Comme il pleut, je reste. ✓\nJe reste comme il pleut. ✗\nCar thì ngược lại: không bao giờ mở đầu câu." },
  { id: "t6", tag: "Vocabulaire", title: "Đoán nghĩa, đừng tra từ",
    body: "Trong phòng thi không có từ điển. Tập đoán từ tiền tố, hậu tố và ngữ cảnh — nhanh hơn, và đó chính là kỹ năng đề thi đo." },
];

const mockPendingTasks = [
  { id: "t1", title: "Le passé composé", level: "B1", skills: ["Grammaire"],
    questions: qs(14), deadline: day(-2), createdAt: hoursAgo(120) },
  { id: "t2", title: "Rédiger une lettre formelle", level: "B2", skills: ["Production écrite"],
    questions: qs(6), deadline: day(5), createdAt: hoursAgo(20) },
];

/* Dải VIP ở cây trình độ (19/12): chép câu chữ khoá vip.* của shared/i18n.jsx để xem bố cục. */
/* Ô VIP cuối thanh bên: mặc định đang VIP, &vip=0 là tài khoản thường. */
const VIP_THU = { vip: !/[?&]vip=0/.test(window.location.search), den: "2027-03-25T00:00:00Z" };
/* Ví XP và Tiệm Quà (26/12): &vip=0 tài khoản thường, &xp=<số dư>, &da=<số đá>, &dut=1 vừa đứt chuỗi. Đổi quà chạy trên bản sao trong máy. */
const XP_THU = (() => {
  const q = new URLSearchParams(window.location.search), so = (k, m) => Number(q.get(k) ?? m);
  const vi = { lifetime_xp: 2322, spendable_xp: so("xp", 1922), streak_freezes: so("da", 1), chuoi: q.has("dut") ? 1 : 12, sua_chuoi: q.has("dut") ? { dai: 12, den: new Date(new Date().setHours(24, 0, 0, 0)).toISOString() } : null, bonus_po_credits: 1, bonus_pe_credits: 0, unlock_credits: 0,
    vip: q.get("vip") !== "0", khung: "FRAME_BERET", danh_hieu: "FRAME_BERET", da_co: ["FRAME_BERET", "FRAME_LAUREAT"], da_mua: { EXTRA_PO_1: 1, EXTRA_PE_1: 0, UNLOCK_LESSON_1: 3 } };
  const doi = async (ma) => {
    const m = MON_XP[ma];
    vi.spendable_xp -= m.gia;
    if (ma === "STREAK_FREEZE_1") vi.streak_freezes += 1;
    if (ma === "STREAK_REPAIR_24H") vi.sua_chuoi = null;
    if (m.nhom === "khung") vi.da_co = [...vi.da_co, ma];
    if (m.ky) vi.da_mua = { ...vi.da_mua, [ma]: (vi.da_mua[ma] ?? 0) + 1 };
    return { ok: true, vi: { ...vi } };
  };
  return { vi, tq: { hom_nay: 15, tuan: 135, tran_ngay: 60, tran_tuan: 300 }, avatar: "chouette", doi, deo: async () => ({ ok: true }) };
})();
const tVipThu = (k, v) => ({ "vip.b1": "Mở mọi bài trả phí", "vip.b2": "Mọi đề thi thử", "vip.b4": "Vào thẳng mọi kỹ năng nhỏ", "vip.b3": "30 ngày, gia hạn không mất ngày", "vip.cta": `Đăng ký VIP ${v?.gia}` }[k] || k);
import VipBanner from "./screens/practice/VipBanner.jsx";
import TiemQua from "./screens/student/TiemQua.jsx";
import { MON_XP } from "./shared/tiemQua.js";

/* Tab « Gói VIP & Hạn mức » (26/12): ?man=/etudiant/tai-khoan-moi?tab=vip là VIP, thêm &vip=0 là tài khoản thường. */
const VIP_TK_THU = () => {
  const mai = new Date(Date.now() + 864e5 * 3).toISOString(), den = new Date(Date.now() + 864e5 * 74).toISOString();
  const luot = (nguon, con, tran) => ({ nguon, con, tran, da_dung: tran - con, moc_moi: mai });
  if (/[?&]vip=0/.test(window.location.search)) return { vip: { vip: false, vip_den: null }, gd: [],
    han: { goi: "FREE", viet: luot("tan_thu", 2, 3), noi: luot("tuan", 0, 2), thi_ca_de: { gioi_han: 2, da_dung: 1, moc_moi: mai } } };
  return { vip: { vip: true, vip_den: den, is_founding_member: true, founding_goi: "VIP_90D" },
    han: { goi: "VIP_90D", viet: luot("ngay", 11, 15), noi: luot("ngay", 10, 10), thi_ca_de: { gioi_han: 2, da_dung: 0, khong_gioi_han: true } },
    gd: [{ id: 3, goi: "VIP_90D", so_tien: 199000, so_ngay: 90, created_at: "2026-12-10T03:00:00Z" }, { id: 2, goi: "VIP_7D", so_tien: 29000, so_ngay: 7, created_at: "2026-12-02T03:00:00Z", thu_hoi: true }, { id: 1, goi: null, so_tien: 0, so_ngay: 30, created_at: "2026-10-20T03:00:00Z" }] };
};

/* Màn làm bài: chỉ nạp khi bấm xem vì PracticeHub chạm storageShim. Chấm bằng hàm giả,
   không gọi máy chủ. Đủ dạng hay gặp: đáp án ngắn, đáp án dài, Đúng/Sai, điền từ. */
import { LUYEN_THEM } from "./content/giaoTrinh/luyenThem.js";
const PracticeWorkspaceThu = React.lazy(() => import("./PracticeHub.jsx").then((m) => ({ default: m.PracticeWorkspace })));
/* 10/12: màn làm bài được giao (Taking). Nháp, nộp đi qua storage thật: ở trang xem thử (khách) chúng hỏng im lặng. */
const DoiXpModal = React.lazy(() => import("./screens/practice/DoiXpModal.jsx"));
const TakingThu = React.lazy(() => import("./screens/student/Taking.jsx"));
const BAI_THU = {
  id: "thu-man-lam-bai", title: "Écoute A1 : quelle heure est-il ?", level: "A1", skills: ["Écoute"], skill: "Écoute", audioUrl: "/thu.mp3",
  consigne: "<p>Écoutez le document, puis répondez aux questions.</p>",
  questions: [
    { id: "c1", type: "qcm", prompt: "Phrase 1 : la chambre…", options: ["5", "50", "15"] },
    { id: "c2", type: "qcm", prompt: "Phrase 2 : le cours commence à…", options: ["19 h", "9 h", "10 h"] },
    { id: "c3", type: "qcm", prompt: "Marie téléphone à son amie pour…", options: ["l'inviter à une fête d'anniversaire", "lui demander l'adresse de la gare", "annuler le rendez-vous de demain"] },
    { id: "c4", type: "qcm", prompt: "Le billet coûte…", options: ["2 €", "12 €", "20 €", "22 €"] },
    { id: "c4b", type: "qcm", prompt: "Image 1 :", doc: '<img src="https://img.icons8.com/?id=12834&format=png&size=192" alt="" width="96" height="96" />', options: ["l'hôtel", "l'hôpital", "la poste"] },
    { id: "c5", type: "vf", prompt: "Le magasin ouvre le dimanche.", answer: 1 },
    { id: "c6", type: "fill", prompt: "Il arrive à ______ heures.", accepted: "huit" },
    { id: "c6b", type: "fill", prompt: "Le train part à ______ heures.", accepted: "neuf" },
    { id: "c7", type: "ordre", prompt: "Remettez les mots en ordre.", elements: [{ id: "a", texte: "J'aime" }, { id: "b", texte: "le thé" }, { id: "c", texte: "mais" }, { id: "d", texte: "je préfère" }, { id: "e", texte: "le café." }] },
    { id: "c8", type: "open", prompt: "Écrivez votre message.", model: "Salut Thomas ! Samedi, c'est mon anniversaire." },
  ],
};
/* 16/11: bài Nghe TCF, mỗi câu một audio riêng (q.audio), câu « chỉ nghe » có ô A, B, C, D. */
const BAI_TCF_THU = {
  id: "thu-nghe-tcf", title: "Écoute TCF : petites phrases du quotidien", level: "TCF", skills: ["Écoute"], skill: "Écoute", audioUrl: "",
  consigne: "<p><strong>Comme au TCF :</strong> chaque document est diffusé <strong>une seule fois</strong>.</p>",
  questions: [
    { id: "t1", type: "qcm", prompt: "Écoutez l'extrait et les quatre réponses proposées. Choisissez la bonne réponse.", options: ["A", "B", "C", "D"], audio: "/thu.mp3" },
    { id: "t2", type: "qcm", prompt: "Pourquoi Thomas appelle-t-il Léa ?", options: ["Il veut apprendre le piano.", "Il ne peut pas aller au cours.", "Il a perdu son téléphone.", "Il invite Léa au concert."], audio: "/thu.mp3" },
    /* Câu Đọc TCF (lô 51): tài liệu riêng của câu ở `doc`. */
    { id: "t3", type: "qcm", prompt: "Qu'est-ce qui est interdit dans le parc ?", options: ["Venir avec un chien.", "Rouler à vélo sur l'herbe.", "Entrer le matin.", "Se promener le soir."],
      doc: "<p><strong>PARC DES CYGNES</strong></p><p>Chiens acceptés en laisse.</p><p>Vélos interdits sur les pelouses.</p><p>Ouvert de 8 h à 19 h.</p>" },
    /* Câu Viết TCF kiểu bài ba tâche (lô 52): đề của tâche ở `doc`. */
    { id: "t4", type: "open", prompt: "Tâche 1 : écrivez votre texte (60 à 120 mots).", tache: 1,
      doc: "<p><strong>Sujet</strong> : Un(e) ami(e) francophone va passer un week-end dans votre ville. Vous lui écrivez un message pour lui proposer un programme : lieux à visiter, restaurant, activité. (60 mots minimum, 120 mots maximum)</p>" },
  ],
};
const BAI_DOC_THU = {
  id: "thu-bai-doc", title: "Lecture A1 : pour aller à la poste", level: "A1", skills: ["Lecture"], skill: "Lecture",
  consigne: "<p>Lisez ce plan et ces indications, puis répondez aux questions.</p>",
  readingText: '<p><img src="/images/doc-a1/ville.svg" alt="Plan" /></p><p><img src="/images/doc-a1/immeuble.svg" alt="Plan" /></p><p><img src="/images/doc-a1/chemins.svg" alt="Plan" /></p><div class="mcf-bang"><table><thead><tr><th>Heure</th><th>Lundi</th><th>Mardi</th></tr></thead><tbody><tr><td>8 h</td><td>maths</td><td>français</td></tr></tbody></table></div>',
  questions: [
    { id: "d1", type: "qcm", prompt: "La poste, c'est le bâtiment…", options: ["A", "B", "C"] },
    { id: "d2", type: "tableau", prompt: "Le mardi, Emma a ce cours ?", colonnes: [{ id: "k", titre: "Mardi" }], criteres: [{ id: "a", texte: "français" }, { id: "b", texte: "anglais" }] },
    /* 12/12: một câu mỗi dạng như bài xếp lớp mới (gợi ý ở GOI_Y_GIA). */
    { id: "d3", type: "fill", prompt: "Je ___ étudiante à Hanoï. (être)" },
    { id: "d4", type: "ordre", prompt: "Remettez les mots dans l'ordre.", elements: [{ id: "e2", texte: "ne" }, { id: "e1", texte: "Je" }, { id: "e4", texte: "pas" }, { id: "e3", texte: "parle" }] },
    { id: "d5", type: "apparier", prompt: "Associez chaque nombre à son écriture.", items: [{ id: "i1", texte: "12" }, { id: "i2", texte: "20" }, { id: "i3", texte: "70" }], choix: [{ id: "k1", texte: "soixante-dix" }, { id: "k2", texte: "douze" }, { id: "k3", texte: "vingt" }] },
    { id: "d6", type: "qcm", prompt: "(Văn bản) La poste est à côté de l'école.", options: ["Vrai", "Faux"] },
  ],
};
/* 09/12: bài Đọc dài để xem màn chia đôi (ManDoc). Văn bản tự soạn cho trang xem thử. */
const BAI_DOC_DAI = {
  id: "thu-bai-doc-dai", title: "Lecture B1 : des arbres pour rafraîchir la ville", level: "B1", skills: ["Lecture"], skill: "Lecture", timeLimit: 20,
  consigne: "<p>Lisez l'article, puis répondez aux questions.</p>",
  readingText: "<p>Chaque été, les grandes villes deviennent de véritables fours. Le béton et l'asphalte absorbent la chaleur pendant la journée et la rendent la nuit, si bien que la température ne baisse presque plus après le coucher du soleil. Les spécialistes appellent ce phénomène « îlot de chaleur urbain ».</p>"
    + "<p>Pour lutter contre ce problème, de nombreuses municipalités ont choisi une solution simple : planter des arbres. Un arbre adulte peut faire baisser la température de l'air de deux à trois degrés autour de lui, grâce à son ombre mais aussi à l'eau qu'il rejette par ses feuilles. À Lyon, par exemple, la ville a planté plus de dix mille arbres en cinq ans, surtout dans les cours d'école et sur les places.</p>"
    + "<p>Cependant, planter ne suffit pas. Les jeunes arbres ont besoin de beaucoup d'eau pendant leurs trois premières années, et beaucoup meurent faute d'entretien. Certains habitants se plaignent aussi des feuilles qui tombent en automne ou des racines qui abîment les trottoirs. Les services municipaux doivent donc choisir avec soin les espèces : on préfère aujourd'hui des arbres qui résistent à la sécheresse plutôt que des espèces décoratives.</p>"
    + "<p>Les chercheurs rappellent enfin que les arbres ne remplaceront jamais une réflexion plus large sur la ville. Moins de voitures, des toits clairs qui renvoient la lumière et des bâtiments mieux isolés restent indispensables. Mais pour les habitants, l'effet est immédiat : une rue ombragée redevient un lieu où l'on a envie de marcher.</p>",
  questions: [
    { id: "dd1", type: "qcm", prompt: "Selon l'article, pourquoi fait-il encore chaud la nuit en ville ?", options: ["Parce que le vent ne souffle pas.", "Parce que les matériaux rendent la chaleur stockée le jour.", "Parce que les habitants utilisent la climatisation."] },
    { id: "dd2", type: "qcm", prompt: "Un arbre adulte peut faire baisser la température de…", options: ["un degré", "deux à trois degrés", "cinq degrés"] },
    { id: "dd3", type: "qcm", prompt: "Où Lyon a-t-elle surtout planté ses arbres ?", options: ["Le long des autoroutes", "Dans les cours d'école et sur les places", "Dans les jardins privés"] },
    { id: "dd4", type: "vf", prompt: "Les jeunes arbres ont besoin de peu d'eau.", answer: 1 },
    { id: "dd5", type: "vf", prompt: "Tous les habitants sont satisfaits des nouveaux arbres.", answer: 1 },
    { id: "dd6", type: "vf", prompt: "La ville de Lyon a dépensé dix millions d'euros pour ce projet.", answer: 2 },
    { id: "dd7", type: "fill", prompt: "Les spécialistes parlent d'« îlot de ______ urbain ».", accepted: "chaleur" },
  ],
};
/* Bài đọc nhiều tài liệu (17/12): mỗi Document một thẻ ở cột trái ManDoc. */
/* 28/12: ?bang=1 đổi bài « nhiều tài liệu » thành bảng OUI / NON (Đọc bài 1 của B1). */
const BANG_THU = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("bang");
const BAI_DOC_TL = {
  ...BAI_DOC_DAI, id: "thu-bai-doc-tl", title: "Chặng 1 · Kiểm tra giữa chặng: Đọc (tout public)", level: "A1",
  readingText: (BANG_THU ? "<p>Vous cherchez une activité pour votre famille. Vous n'avez pas de voiture et vous êtes libre le samedi.</p>" : "") + "<p><strong>Document 1.</strong> <em>Vous recevez ce courriel d'une amie française.</em></p><p>Salut ! Je suis maintenant à Bordeaux pour mon nouveau travail : je suis professeure d'anglais dans un lycée. J'habite avec mon copain, Romain. Il est italien, il est cuisinier dans un restaurant. Bises, Camille</p>"
    + "<p><strong>Document 2.</strong> <em>Vous recevez ce message.</em></p><p>Bonjour, c'est Martine, votre voisine. Je suis à l'hôpital jusqu'à jeudi. Mon fils Julien arrive de Marseille demain à 16 h 50, gare Saint-Jean. Merci beaucoup ! Martine</p><p><img src=\"/images/gt-a1/kb-plan-tp.svg\" alt=\"Plan du quartier\" /></p>"
    + "<p><strong>Document 3.</strong> <em>Vous lisez cette affiche dans votre quartier.</em></p><p>Centre sportif « Forme et Santé ».<br>Horaires :<br>du lundi au vendredi de 6 h 30 à 22 h<br>le samedi de 8 h à 20 h<br>fermé le dimanche.</p><p>Abonnement : 35 € par mois. Première séance gratuite !</p>",
  questions: BANG_THU ? [{ id: "tlb", type: "tableau", prompt: "Cochez OUI ou NON pour chaque critère et chaque document.", colonnes: [1, 2, 3, 4].map((n) => ({ id: `d${n}`, titre: `Document ${n}` })), criteres: ["Moins de 100 euros la nuit pour quatre", "Accessible sans voiture", "Activité pour les enfants sur place", "Annulation gratuite la veille"].map((texte, k) => ({ id: `c${k}`, texte })) }] : [
    { id: "tl1", type: "qcm", prompt: "Document 1. Camille est :", options: ["étudiante", "professeure", "cuisinière"] },
    { id: "tl2", type: "fill", prompt: "Document 1. Quelle est la nationalité de Romain ? ______", accepted: "italien" },
    { id: "tl2b", type: "qcm", prompt: "Document 2. Quel est le bon chemin ?", options: ["A", "B", "C"], heSo: 2, optionImages: ["a", "b", "c"].map((x) => `/images/gt-a1/kb-plan-tp-${x}.svg`) },
    { id: "tl3", type: "qcm", prompt: "Document 2. Julien arrive à quelle heure ?", options: ["16 h 50", "6 h 50", "18 h 50"] },
    { id: "tl4", type: "qcm", prompt: "Document 3. Le centre est fermé :", options: ["le samedi", "le dimanche", "le lundi"] },
  ],
};
const chamDocThu = async (tl) => ({
  score: 5, max: 7,
  results: Object.fromEntries(BAI_DOC_DAI.questions.map((q, i) => [q.id, { correct: i % 3 !== 2 && tl[q.id] != null, expected: q.type === "qcm" ? q.options[1] : q.type === "vf" ? q.answer : q.accepted ?? null }])),
});
const BAI_NOI_THU = {
  id: "thu-bai-noi", title: "Oral A1 : à la boulangerie", level: "A1", skills: ["Production orale"], ghiAm: true, kyNang: "A1-PO-3",
  consigne: "<p>Vous jouez le client. Regardez les prix. Enregistrez-vous : dites chaque phrase de votre rôle.</p>",
  readingText: '<div class="mcf-bang"><table><thead><tr><th>Produit</th><th>Prix</th></tr></thead><tbody><tr><td>une baguette</td><td>1 €</td></tr><tr><td>un croissant</td><td>1,20 €</td></tr></tbody></table></div>',
  questions: [
    { id: "n1", type: "open", prompt: "Saluez la vendeuse et demandez une baguette.", model: "Bonjour madame, je voudrais une baguette, s'il vous plaît." },
    { id: "n2", type: "open", prompt: "Tu as vu la rue ?", audioMau: "/thu.mp3" },
    { id: "n3", type: "qcm", prompt: "Vous entrez dans un magasin le matin.", options: ["Bonjour madame.", "Au revoir madame."] },
  ],
};
/* Ghép hội thoại nghe được với tình huống (31/12): nộp xong, làm đúng vẫn thấy lời thoại. */
const BAI_GHEP_THU = {
  id: "thu-ghep-nghe", title: "Ghép hội thoại với tình huống", level: "A2", skills: ["Écoute"], skill: "Écoute", audioUrl: "/thu.mp3",
  consigne: "<p>Écoutez l'enregistrement une seule fois, sans pause : chaque dialogue est lu deux fois. Associez chaque dialogue à une situation.</p>",
  questions: [{ id: "g1", type: "apparier", prompt: "Quelle situation correspond à chaque dialogue ?",
    items: [1, 2].map((n) => ({ id: "i" + n, texte: "Dialogue " + n })), choix: ["S'excuser", "Présenter quelqu'un", "Inviter quelqu'un"].map((texte, i) => ({ id: "k" + i, texte })), answers: { i1: "k1", i2: "k2" },
    explanation: "Lời thoại\nDialogue 1 : « Maman, voici Louis. » « Bonjour Louis, entre ! »\nDialogue 2 : « Tu es libre samedi ? » « Oh oui, avec plaisir ! »" }],
};
const chamGhepThu = async (tl) => { const ok = tl.g1?.i1 === "k1" && tl.g1?.i2 === "k2"; return { score: ok ? 1 : 0, max: 1, results: { g1: { correct: ok, expected: null } } }; };
/* Bốc hai đề, chọn một (31/12): như Kiểm tra giữa chặng 1 A2, Nói phần 2. */
const BAI_BOC_THU = {
  id: "thu-boc-de", title: "Oral A2 : partie 2", level: "A2", skills: ["Production orale"], ghiAm: true, bocThe: { tien: "Partie 2.", so: 2, chon: 1 },
  consigne: "<p>Partie 2 : tirez deux sujets, choisissez-en un et parlez seul pendant deux minutes environ.</p>",
  questions: [
    { id: "b1", type: "open", prompt: "Partie 1. Présentez-vous." },
    { id: "b2", type: "open", prompt: "Partie 2. Parlez de votre quartier. Comment est-il ? Qu'est-ce que vous y faites ?" },
    { id: "b3", type: "open", prompt: "Partie 2. Parlez d'un voyage que vous n'avez pas oublié. Où étiez-vous ? Avec qui ?" },
    { id: "b4", type: "open", prompt: "Partie 2. Parlez d'une personne importante dans votre vie. Qui est-ce ?" },
    { id: "b5", type: "open", prompt: "Partie 3. « Bonjour ! Vous venez pour la chambre ? » Répondez." },
  ],
};
/* Giám khảo AI giả (10/12): đủ ba bước của Edge Function giam-khao, không gọi mạng, không có giọng đọc. */
const GK_LOI = ["Boulangerie Martin, bonjour ! Qu'est-ce que je vous sers ?", "Ah, désolée, il n'y a plus de baguettes. Vous voulez autre chose ?", "D'accord. Un croissant, c'est 1,20 €. Et avec ça ?", "Voilà. Merci, au revoir !"];
const apiGkThu = async (b) => {
  await new Promise((r) => setTimeout(r, 400));
  if (b.viec === "bat_dau") { apiGkThu.n = 0; return { ok: true, phienId: "thu", kieu: "nhap_vai", cap: "A1", replique: GK_LOI[0], audio: TIENG_THU(), fin: false }; }
  if (b.viec === "luot") { apiGkThu.n += 1; return { ok: true, chep_loi: b.chu ?? "Bonjour madame, je voudrais une baguette.", replique: GK_LOI[Math.min(apiGkThu.n, 3)], audio: TIENG_THU(), fin: apiGkThu.n >= 3 }; }
  return { ok: true, ket_qua: {
    diem: { dialogue: 2.5, lexique: 3, morpho: 2.5, phono: 2.5 }, tong: { tong: 10.5, toiDa: 17 },
    ly_do: { dialogue: "Bạn hỏi mua được và đổi sang món khác khi hết bánh, chào, cảm ơn, tạm biệt đầy đủ.", lexique: "Đủ từ cho tình huống, còn lặp « je veux ».", morpho: "Thiếu mạo từ ở « je voudrais croissant ».", phono: "Một vài từ máy chép lệch, có thể do phát âm chưa rõ." },
    tong_quat: "Bạn giữ được cuộc mua bán tới cuối và lịch sự. Lần sau dùng « je voudrais » thay cho « je veux » và nhớ mạo từ.",
    loi: [{ trich: "je voudrais croissant", sua: "je voudrais un croissant", loai: "article", giai_thich: "Danh từ đếm được cần mạo từ." }],
    cau_hay: [{ cau: "Alors, je vais prendre un croissant, s'il vous plaît.", khi_nao: "khi người bán báo hết món bạn muốn" }],
    cham_doi: { so_luot: 2, chua_chac: false },
  } };
};
/* Bài Viết (màn chia đôi, 10/12): đề bên trái, khung viết bên phải. */
/* 22/12: bài Ngữ pháp, dạng « khung chung » (đề ngắn bên trái, câu hỏi bên phải). */
const BAI_NGU_PHAP_THU = {
  id: "thu-ngu-phap", title: "Se présenter · Tu hay vous?", level: "A1", skills: ["Grammaire"], skill: "Grammaire", audioUrl: "",
  consigne: "<p>Choisissez « tu » ou « vous ».</p>",
  questions: [
    ...["Bạn hỏi tên một bạn mới trong lớp", "Bạn hỏi đường một bà cụ", "Bạn nói chuyện với giám khảo DELF", "Bạn nhắn tin cho anh trai"].map((p, i) => ({ id: `n${i}`, type: "qcm", prompt: p, options: ["tu", "vous"] })),
    { id: "n4", type: "fill", prompt: "Je (travailler) _____ dans un restaurant." },
    { id: "n5", type: "fill", prompt: "Nous (étudier) _____ le français." },
    { id: "n6", type: "fill", prompt: "Il est portugais et il est avocat. → Elle ___" },
    { id: "n7", type: "fill", prompt: "Où est le rendez-vous ?" },
    { id: "n8", type: "qcm", prompt: "Paul habite à Lyon.", options: ["Vrai", "Faux"] },
  ],
};
/* Đáp án mẫu của bài ngữ pháp thử: chấm theo chữ, câu sai trả kèm đáp án như máy chủ. */
const DAP_AN_NP = { n0: "tu", n1: "vous", n2: "vous", n3: "tu", n4: "travaille", n5: "étudions", n6: "est portugaise et elle est avocate.", n7: "devant la gare|à la gare", n8: "Vrai" };
const chamNpThu = async (tl) => {
  const results = Object.fromEntries(BAI_NGU_PHAP_THU.questions.map((q) => {
    const lam = q.options ? q.options[tl[q.id]] : tl[q.id];
    const correct = DAP_AN_NP[q.id].split("|").includes(lam);
    return [q.id, { correct, expected: correct ? null : DAP_AN_NP[q.id] }];
  }));
  return { score: Object.values(results).filter((r) => r.correct).length, max: 9, results };
};
const BAI_VIET_GOC = {
  id: "thu-bai-viet", title: "Résilier un abonnement", level: "B2", skills: ["Production écrite"], skill: "Production écrite", timeLimit: 30,
  consigne: "<p>Vous habitez l'étranger et vous vouliez vous abonner à un hebdomadaire français. Vous avez envoyé un virement mais vous n'avez jamais reçu le journal.</p><p><strong><em>Vous envoyez un courrier pour résilier votre abonnement et demander le remboursement des 146 € que vous avez payés. (Entre 160 et 180 mots).</em></strong></p>",
  questions: [{ id: "v1", type: "open", prompt: "Écrivez ici :" }],
};
/* 25/12: xem thử khung viết của các dạng đề, ?viet=1…5 trên địa chỉ. */
const VIET_KHAC = [null,
  ["A1", "Logement · Nhà của em", "Écrivez 6 phrases sur votre logement : le type de logement, l'étage, les pièces, un meuble, une couleur, un adjectif."],
  ["A1", "Un nouvel appartement", "Vous écrivez un message à votre ami français, Paul. Vous décrivez l'appartement et vous l'invitez samedi. (40 mots minimum)"],
  ["A1", "Au club de sport", "Vous vous inscrivez dans un club de sport. Complétez la fiche : nom, prénom, âge, nationalité, adresse, sport préféré, jours libres."],
  ["B2", "Le télétravail", "Rédigez votre article argumenté pour le journal de votre ville (250 mots minimum)."],
  ["B1", "Les phrases", "Réécrivez en une seule phrase : « Lyon est une ville. J'ai étudié dans cette ville. » (10 mots minimum)"],
  ["A1", "Viết hồ sơ", "Prénom: Sofia • Âge: 28 ans • Nationalité: italienne • Profession: architecte", "Lisez la fiche et écrivez une présentation de 3 phrases (il / elle)."],
][Number(new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("viet") || 0)];
const BAI_VIET_THU = !VIET_KHAC ? BAI_VIET_GOC : { ...BAI_VIET_GOC, id: `thu-viet-${VIET_KHAC[1]}`, level: VIET_KHAC[0], title: VIET_KHAC[1], consigne: `<p>${VIET_KHAC[3] ?? VIET_KHAC[2]}</p>`, questions: [{ id: "v1", type: "open", prompt: VIET_KHAC[2] }] };
const chamThu = async (tl) => ({
  score: 4, max: 6,
  results: Object.fromEntries(BAI_THU.questions.map((q, i) => [q.id, { correct: i % 3 !== 1 && tl[q.id] != null, expected: q.options?.[1] ?? null }])),
});

/* Luyện theo trình độ: bài lấy theo id trong cây, lịch sử giả đủ các trạng thái
   (đạt, làm lại, đang làm, khoá phí). Dữ liệu giả chỉ sống ở trang này. */
const NOI_PHAN = BAI_NOI_PHAN_THU[new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("noi")];
function LuyenCapThu() {
  const [cap, setCap] = useState("B1");
  const [ma, setMa] = useState(null);
  const [baoKhoa, setBaoKhoa] = useState(null);
  const [vipThu, setVipThu] = useState(false);
  const [lamBai, setLamBai] = useState(!!NOI_PHAN);
  const [baiDoc, setBaiDoc] = useState(false);
  const [baiTcf, setBaiTcf] = useState(false);
  const [baiNoi, setBaiNoi] = useState(false);
  const [baiBoc, setBaiBoc] = useState(false);
  const [baiGhep, setBaiGhep] = useState(false);
  const [baiDocDai, setBaiDocDai] = useState(false);
  const [baiDocTL, setBaiDocTL] = useState(false);
  const [baiViet, setBaiViet] = useState(false);
  const [baiNp, setBaiNp] = useState(false);
  const [baiGiao, setBaiGiao] = useState(false);
  const [baiGiaoNoi, setBaiGiaoNoi] = useState(false);
  const moBuoc = (o) => (o.buoc === "khoa" ? setBaoKhoa("Làm xong bước trước để mở bước này.") : (setBaoKhoa(null), setMa(o.kn.ma)));
  const ids = Object.values(KY_NANG).flatMap((c) => Object.values(c).flat()).flatMap((k) => k.bai.map((id) => ({ id, level: k.ma.slice(0, 2), title: "Écoute " + k.ma.slice(0, 2) + " : bài mẫu " + id.slice(-4), questions: [{}, {}, {}, {}, {}], price: 19000, vong: "hoc" })));
  for (const [i, v] of [[1, "on"]]) { const e = ids.find((x) => x.id === KY_NANG.B1.CO[1].bai[i]); if (e) e.vong = v; }
  const b1 = KY_NANG.B1;
  const hist = {
    [b1.CO[0].bai[0]]: { best: 4, max: 4, tries: 1, at: 2 }, [b1.CO[0].bai[1]]: { best: 4, max: 5, tries: 1, at: 2 },
    [b1.CO[1].bai[0]]: { best: 2, max: 5, tries: 1, at: 3 }, [b1.CO[1].bai[1]]: { best: 5, max: 12, tries: 1, at: 3 },
    [b1.CE[0].bai[0]]: { best: 1, max: 1, tries: 1, at: 1 },
  };
  const biKhoa = (ex) => ex.id === b1.CE[1].bai[0];
  /* Màn Thành tựu: A1 làm đủ mỗi kỹ năng một bài, điểm trải đủ các hạng, Viết và Nói không điểm. */
  const [thanhTuu, setThanhTuu] = useState(false);
  const [kyThi, setKyThi] = useState(NOI_PHAN ? "delf" : null);
  const [loiNghe, setLoiNghe] = useState(false);
  const a1 = Object.values(KY_NANG.A1).flat().map((k) => ({ id: "tt" + k.ma, level: "A1", kyNang: k.ma, questions: [] }));
  const histTt = Object.fromEntries(a1.map((e, i) => [e.id, /-(PE|PO)-/.test(e.kyNang) ? { best: 0, max: 0, tries: 1, at: Date.now() } : { best: [20, 18, 15, 19, 17][i % 5], max: 20, tries: 1, at: Date.now() }]));
  if (thanhTuu) return <div className="mx-auto max-w-5xl p-4"><ThanhTuu exercises={a1} hist={histTt} biKhoa={() => false} ten="Linh Nguyễn" onVe={() => setThanhTuu(false)} /></div>;
  if (!kyThi) return <div className="mx-auto max-w-5xl p-4"><ChonKyThi onChon={(k) => { setKyThi(k); setCap(k === "tcf" ? "TCF" : capDelfDaXem("B1")); }} lanTruoc="delf" /></div>;
  const the = (ex) => <div className="flex h-44 items-end rounded-3xl border border-solid border-line bg-surface p-4 text-sm font-bold text-ink">{ex.title}</div>;
  return (
    <div className="mx-auto max-w-5xl p-4">
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={vipThu} onChange={(e) => setVipThu(e.target.checked)} /> Xem như VIP</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={lamBai} onChange={(e) => setLamBai(e.target.checked)} /> Xem màn làm bài</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiDoc} onChange={(e) => setBaiDoc(e.target.checked)} /> Bài đọc</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiNp} onChange={(e) => setBaiNp(e.target.checked)} /> Bài ngữ pháp</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiDocDai} onChange={(e) => setBaiDocDai(e.target.checked)} /> Bài đọc dài (màn chia đôi)</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiDocTL} onChange={(e) => setBaiDocTL(e.target.checked)} /> Bài đọc nhiều tài liệu (thẻ Document)</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiTcf} onChange={(e) => setBaiTcf(e.target.checked)} /> Bài nghe TCF</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiNoi} onChange={(e) => setBaiNoi(e.target.checked)} /> Bài nói</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiBoc} onChange={(e) => setBaiBoc(e.target.checked)} /> Bài nói bốc hai đề</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiGhep} onChange={(e) => setBaiGhep(e.target.checked)} /> Bài nghe ghép hội thoại</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiViet} onChange={(e) => setBaiViet(e.target.checked)} /> Bài viết (màn chia đôi)</label>
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiGiao} onChange={(e) => setBaiGiao(e.target.checked)} /> Bài viết được giao (Taking)</label>
      {baiGiao && <React.Suspense fallback={null}><TakingThu ex={{ ...BAI_VIET_THU, id: "giao-thu" }} name="Linh" setSubmissions={() => {}} done={() => setBaiGiao(false)} /></React.Suspense>}
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={baiGiaoNoi} onChange={(e) => setBaiGiaoNoi(e.target.checked)} /> Bài nói được giao (Taking)</label>
      {baiGiaoNoi && <React.Suspense fallback={null}><TakingThu ex={{ ...BAI_NOI_THU, id: "giao-noi-thu" }} name="Linh" apiGiamKhao={apiGkThu} setSubmissions={() => {}} done={() => setBaiGiaoNoi(false)} /></React.Suspense>}
      <label className="mb-4 flex items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={loiNghe} onChange={(e) => setLoiNghe(e.target.checked)} /> Lời nghe và phân tích</label>
      {loiNghe && <LoiNgheBai key={String(vipThu)} exId="thu" onMuaVip={() => {}} thu={vipThu ? LOI_NGHE_THU : { khoa: "vip" }} cau={CAU_NGHE_THU} />}
      {lamBai && <React.Suspense fallback={null}><PracticeWorkspaceThu key={`${baiGhep}${baiBoc}${baiDoc}${baiNoi}${baiTcf}${baiDocDai}${baiDocTL}${baiViet}${baiNp}`} ex={NOI_PHAN ? NOI_PHAN : baiGhep ? BAI_GHEP_THU : baiBoc ? BAI_BOC_THU : baiNp ? BAI_NGU_PHAP_THU : baiViet ? BAI_VIET_THU : baiDocTL ? BAI_DOC_TL : baiDocDai ? BAI_DOC_DAI : baiTcf ? BAI_TCF_THU : baiNoi ? BAI_NOI_THU : baiDoc ? BAI_DOC_THU : BAI_THU} back={() => setLamBai(false)} mungXong onFinish={() => {}} chamBang={baiGhep ? chamGhepThu : baiNp ? chamNpThu : baiDocDai ? chamDocThu : chamThu}
        apiBaoLoi={async () => ({ ok: true })}
        apiGiamKhao={apiGkThu}
        loiNgheThu={baiGhep ? { khoa: "vip" } : !baiNp && !baiViet && !baiDocDai && !baiTcf && !baiNoi && !baiDoc ? LOI_NGHE_THU : undefined} apiGoiY={API_GOI_Y_GIA} kyNho={baiNp ? null : "A1-CO-1"} baiTiep={{ title: "Bài thử tiếp theo", mo: () => setLamBai(false) }} /></React.Suspense>}
      {lamBai ? null :      <>
      {ma && <div className="mb-4"><MeoKyNho ma={ma} /></div>}
      {ma ? <ChiTietKyNho ma={ma} exercises={ids} hist={hist} biKhoa={biKhoa} onBack={() => { setBaoKhoa(null); setMa(null); }} onMoKyNho={moBuoc} canhBao={baoKhoa} laVip={vipThu} onMuaVip={() => {}} onLam={() => {}} renderThe={the} />
        : <LuyenTheoCap cap={cap} capHoSo="B1" onDoiCap={setCap} exercises={ids} hist={hist} biKhoa={biKhoa} canhBao={baoKhoa} laVip={vipThu} onMuaVip={() => {}} onThanhTuu={() => setThanhTuu(true)} onDoiKyThi={() => setKyThi(null)}
            dangVip={vipThu ? null : <VipBanner vipDen={null} toanQuyen={false} t={tVipThu} onMua={() => {}} />}
            onMoKyNho={moBuoc} />}
      </>}
    </div>
  );
}

/* Giáo trình A1 (08/12): khung và phần đọc THẬT (GIAO_TRINH_A1, Phần 0 và Chủ đề 1 đã nhập), bài tập GIẢ
   gắn vào vài bài để xem luật khoá. Ô chọn: chưa chọn bản / chưa xếp lớp / đang học chủ đề 1, VIP, Junior. */
const BT_KB = [["a1ce0106z04j", "Un message de Camille"], ["a1ce0207204k", "Peux-tu m'aider ?"], ["gta1kbdoc4tp", "Le marché de nuit"], ["gta1kbdocdotp", "Bài đo Đọc"], ["a1pe12psg055", "Je t'invite"], ["gta1kbviet2y", "Đủ ý của đề chưa?"], ["gta1kbvietdotp", "Bài đo Viết"], ["a1po077kp04a", "Est-ce que ?"], ["gta1kbnoi2tp", "Sáu thẻ, sáu câu hỏi"], ["gta1kbnoidotp", "Bài đo Nói"], ["a1co01t4105i", "Les nombres"], ["gta1kbnghe1tel", "Số điện thoại"], ["gta1kbnghedotp", "Bài đo Nghe"]].map(([id, title]) => ({ id, level: "A1", title, questions: [{}, {}, {}] }));
const BT_GT = ["gt-xl", "gt-chao-1", "gt-chao-2", "gt-kt1", "gt-ol1"].map((id) => ({ id, level: "A1", title: { "gt-xl": "Test de positionnement (40 questions)", "gt-chao-1": "Saluer et prendre congé : associer", "gt-chao-2": "Tu ou vous ? Choisir la bonne formule", "gt-kt1": "Évaluation du thème 1", "gt-ol1": "Nourriture · Ôn tổng hợp Chủ đề 1 đến 3" }[id], questions: Array.from({ length: id === "gt-ol1" ? 23 : 3 }, () => ({})) }));
function gtThu() {
  const gt = structuredClone(GIAO_TRINH_A1);
  gt.phan0.bai[7].baiTap = ["gt-xl"];
  const cd1 = gt.chang[0].chuDe[0].bai;
  cd1[1].baiTap = ["gt-chao-1", "gt-chao-2"];
  (cd1.find((b) => /-kiem-tra$/.test(b.ma)) || cd1[cd1.length - 3]).baiTap = ["gt-kt1"];   // 17/12: thứ tự bài đổi, tìm theo mã
  /* Bài chỉ có bài tập: « Ôn lại » của Chủ đề 4; &trong=1 bỏ phần đọc của bài kiểm tra chặng (giống B1). */
  gt.chang[1].chuDe[0].bai.find((b) => /-on-lai$/.test(b.ma)).baiTap = ["gt-ol1"];
  if (THAM_XT.get("trong")) for (const ch of gt.chang) ch.kiemTra.khoi = [];
  return gt;
}
/* Xem thẳng phần đọc của một bài, không qua khoá tiến trình (bài từ vựng có tranh Gemini 17/12). */
function BaiDocThu() {
  const [ma, setMa] = useState(() => new URLSearchParams(window.location.search).get("bai") || "a1-cd2-tv-vat-nuoi");
  const [jr, setJr] = useState(false);
  const cd = Number(ma.slice(5, 6));
  const a2 = ma.startsWith("a2-") ? moiBaiA2().find((b) => b.ma === ma) : ma.startsWith("b1-") ? moiBaiB1().find((b) => b.ma === ma) : null, dt = jr ? "JR" : "TP";
  const khoi = a2 ? locKhoiTheoBan(a2.khoi.filter((k) => !k.doiTuong || k.doiTuong === dt), dt).khoi : KHOI_KT2[ma] || KHOI_KT3[ma] || ({ 1: KHOI_CD1, 2: KHOI_CD2, 3: KHOI_CD3, 4: KHOI_CD4, 5: KHOI_CD5, 6: KHOI_CD6, 7: KHOI_CD7, 8: KHOI_CD8, 9: KHOI_CD9 })[cd]?.[ma] || [];
  const ds = [
    ["a1-cd2-tv-vat-nuoi", "TV vật nuôi"], ["a1-cd4-tv-rau-qua", "TV rau quả"],
    ["a1-cd4-tv-do-uong", "TV đồ uống"], ["a1-cd5-tv-phuong-tien", "TV phương tiện"],
    ["a1-cd7-tv-thoi-tiet", "CĐ7 thời tiết"], ["a1-cd7-np-cau-hoi", "CĐ7 câu hỏi"], ["a1-cd7-giao-tiep", "CĐ7 giao tiếp"], ["a1-cd7-de-viet-2", "CĐ7 viết"], ["a1-cd7-de-noi-2", "CĐ7 nói"], ["a1-cd7-tong-ket", "CĐ7 tổng kết"],
    ["a1-cd8-tv-co-the", "CĐ8 cơ thể"], ["a1-cd8-np-dai-tu", "CĐ8 đại từ"], ["a1-cd8-giao-tiep", "CĐ8 giao tiếp"], ["a1-cd8-de-nghe-4", "CĐ8 nghe 4"], ["a1-cd8-de-noi-3", "CĐ8 nói"], ["a1-cd8-tong-ket", "CĐ8 tổng kết"],
    ["a1-cd9-tv-hanh-ly", "CĐ9 hành lý"], ["a1-cd9-np-futur-proche", "CĐ9 futur proche"], ["a1-cd9-np-passe-etre", "CĐ9 être"], ["a1-cd9-giao-tiep", "CĐ9 giao tiếp"], ["a1-cd9-de-viet-2", "CĐ9 viết"], ["a1-cd9-de-doc", "CĐ9 đọc"], ["a1-cd9-tong-ket", "CĐ9 tổng kết"], ["a1-c2-kiem-tra", "KT chặng 2"], ["a1-c3-kiem-tra", "KT chặng 3"],
    ["a1-cd6-tv-phong", "CĐ6 phòng"], ["a1-cd6-np-gioi-tu", "CĐ6 giới từ"], ["a1-cd6-giao-tiep", "CĐ6 giao tiếp"], ["a1-cd6-de-viet-2", "CĐ6 viết"], ["a1-cd6-tong-ket", "CĐ6 tổng kết"], ["a1-cd1-tv-chao-hoi", "CĐ1 chào hỏi"], ["a1-cd1-np-dai-tu", "CĐ1 đại từ"], ["a1-cd1-giao-tiep", "CĐ1 giao tiếp"], ["a1-cd1-ngu-am", "CĐ1 ngữ âm"], ["a1-cd1-doc-hieu", "CĐ1 đọc hiểu"], ["a1-cd2-np-cest", "CĐ2 c'est"],
    ["a1-cd1-tu-danh-gia", "CĐ1 tự đánh giá"], ["a1-cd1-tong-ket", "CĐ1 tổng kết"], ["a1-cd4-np-so-luong", "CĐ4 số lượng"], ["a1-cd3-tv-ngay", "CĐ3 trong ngày"], ["a1-cd2-tv-ngoai-hinh", "CĐ2 ngoại hình"],
  ];
  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-3 flex flex-wrap gap-3 text-sm font-bold text-ink">
        {ds.map(([m, t]) => <label key={m} className="flex items-center gap-1.5"><input type="radio" checked={ma === m} onChange={() => setMa(m)} /> {t}</label>)}
      </div>
      {/* 27/12: mọi bài Giáo trình A2 trong một danh sách; ?bai=a2-cd1-np-tinh-tu mở thẳng một bài. */}
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm font-bold text-ink">
        <label className="flex items-center gap-1.5">Bài A2, B1 <select className="w-56 min-w-0" value={a2 ? ma : ""} onChange={(e) => setMa(e.target.value || "a1-cd2-tv-vat-nuoi")}>
          <option value="">(đang xem A1)</option>
          {[...moiBaiA2(), ...moiBaiB1()].filter((b) => b.khoi.length).map((b) => <option key={b.ma} value={b.ma}>{b.ma} {b.ten}</option>)}
        </select></label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={jr} onChange={(e) => setJr(e.target.checked)} /> Junior</label>
      </div>
      <CapGT.Provider value={a2 ? ma.slice(0, 2).toUpperCase() : "A1"}><div className="grid gap-4"><NoiDungGT key={ma + dt} khoi={khoi} ma={ma} tuVung={/-tv-/.test(ma)} /></div></CapGT.Provider>
    </div>
  );
}

/* Giáo trình A2 (27/12): khung thật, bài tập chỉ có tên (id thật) để xem luật mở bài và hộp gợi ý ôn A1. */
const BT_GT_A2 = moiBaiA2().flatMap((b) => (Array.isArray(b.baiTap) ? b.baiTap : [...b.baiTap.TP, ...b.baiTap.JR])).map((id) => ({ id, level: "A2", title: `Bài tập ${id}`, questions: [{}, {}, {}] }));
function GiaoTrinhA2Thu() {
  const [kieu, setKieu] = useState("dang");
  const [jr, setJr] = useState(false);
  const [vip, setVip] = useState(false);
  const [nhap, setNhap] = useState(false);   // 27/12: Chủ đề 3 trở đi còn là nháp
  const p0 = GIAO_TRINH_A2.phan0.bai.map((b) => b.ma), dt = jr ? "JR" : "TP";
  const du = {
    chua: { hocVien: null, daDoc: new Set(), tuDanhGia: {} },
    dang: { hocVien: { doi_tuong: dt, bat_dau_tu: "a2-cd1" }, daDoc: new Set(p0), tuDanhGia: {}, nenA1: 10 },
    yeu: { hocVien: { doi_tuong: dt, bat_dau_tu: "a2-cd1" }, daDoc: new Set(p0), tuDanhGia: {}, nenA1: 5 },
  }[kieu];
  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-4 flex flex-wrap gap-3 text-sm font-bold text-ink">
        {[["chua", "Chưa chọn bản"], ["dang", "Đang học Chủ đề 1"], ["yeu", "Hổng nền A1"]].map(([k, ten]) => <label key={k} className="flex items-center gap-1.5"><input type="radio" checked={kieu === k} onChange={() => { try { sessionStorage.removeItem("mcf-gt-a2"); } catch { /* bỏ qua */ } setKieu(k); }} /> {ten}</label>)}
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={jr} onChange={(e) => setJr(e.target.checked)} /> Junior</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} /> VIP</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={nhap} onChange={(e) => setNhap(e.target.checked)} /> Chủ đề 3 trở đi còn nháp</label>
      </div>
      <GiaoTrinhA1 key={kieu + dt + vip + nhap} gt={GIAO_TRINH_A2} exercises={nhap ? BT_GT_A2.filter((e) => /^gta2(p0|cd[12])/.test(e.id)) : BT_GT_A2} hist={kieu === "chua" ? {} : { gta2p0xl: { best: 14, max: 40, tries: 1, at: 1 }, gta2p01: { best: 5, max: 5, tries: 1, at: 1 }, gta2p02: { best: 5, max: 5, tries: 1, at: 1 } }} biKhoa={() => false} laVip={vip} onMoBai={() => alert("Mở bài tập")} onMoCap={(c) => alert(`Mở giáo trình ${c}`)} duLieu={du} />
    </div>
  );
}

/* Giáo trình B1 (28/12): như A2 ở trên, hộp gợi ý ôn A2. */
const BT_GT_B1 = moiBaiB1().flatMap((b) => (Array.isArray(b.baiTap) ? b.baiTap : [...b.baiTap.TP, ...b.baiTap.JR])).map((id) => ({ id, level: "B1", title: `Bài tập ${id}`, questions: [{}, {}, {}] }));
function GiaoTrinhB1Thu() {
  const [kieu, setKieu] = useState("dang");
  const [jr, setJr] = useState(false);
  const [vip, setVip] = useState(false);
  const p0 = GIAO_TRINH_B1.phan0.bai.map((b) => b.ma), dt = jr ? "JR" : "TP";
  const du = {
    chua: { hocVien: null, daDoc: new Set(), tuDanhGia: {} },
    dang: { hocVien: { doi_tuong: dt, bat_dau_tu: "b1-cd1" }, daDoc: new Set(p0), tuDanhGia: {}, nenA1: 10 },
    yeu: { hocVien: { doi_tuong: dt, bat_dau_tu: "b1-cd1" }, daDoc: new Set(p0), tuDanhGia: {}, nenA1: 5 },
  }[kieu];
  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-4 flex flex-wrap gap-3 text-sm font-bold text-ink">
        {[["chua", "Chưa chọn bản"], ["dang", "Đang học Chủ đề 1"], ["yeu", "Hổng nền A2"]].map(([k, ten]) => <label key={k} className="flex items-center gap-1.5"><input type="radio" checked={kieu === k} onChange={() => { try { sessionStorage.removeItem("mcf-gt-b1"); } catch { /* bỏ qua */ } setKieu(k); }} /> {ten}</label>)}
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={jr} onChange={(e) => setJr(e.target.checked)} /> Junior</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} /> VIP</label>
      </div>
      <GiaoTrinhA1 key={kieu + dt + vip} gt={GIAO_TRINH_B1} exercises={BT_GT_B1} hist={kieu === "chua" ? {} : { gtb1p0xl: { best: 14, max: 40, tries: 1, at: 1 }, gtb1p01: { best: 5, max: 5, tries: 1, at: 1 }, gtb1p02: { best: 5, max: 5, tries: 1, at: 1 } }} biKhoa={() => false} laVip={vip} onMoBai={() => alert("Mở bài tập")} onMoCap={(c) => alert(`Mở giáo trình ${c}`)} duLieu={du} />
    </div>
  );
}

const KT_KY = ["gta1kt1doctp", "gta1kt1viettp", "gta1kt1noitp"].map((id) => ({ id, level: "A1", title: id, questions: [{}] }));
/* « Luyện thêm » (01/01/2027): bài học chín chủ đề A1, A2 có bài thêm và ảnh. ?bai=<mã bài>, ?jr=1, ?xb=1 là học viên khi chưa xuất bản.
   public/_lt.json (không commit) có bài thật thì mở làm thử được; không có thì chỉ dựng tên bài. */
function LuyenThemThu() {
  const t = new URLSearchParams(window.location.search), ma = t.get("bai") || "a1-cd5-tv-noi-cong-cong", dt = t.has("jr") ? "JR" : "TP";
  const [that, setThat] = useState(null);
  const [mo, setMo] = useState(null);
  const [hist, setHist] = useState({});
  useEffect(() => { fetch("/_lt.json").then((r) => r.json()).then((d) => { setThat(d); setMo(d.find((e) => e.id === t.get("mo")) || null); }).catch(() => setThat([])); }, []);
  useState(() => sessionStorage.setItem(`mcf-gt-${ma.slice(0, 2)}`, JSON.stringify({ trang: "bai", ma, tu: ma.slice(0, 6) })));
  if (!that) return null;
  const id = Object.values(LUYEN_THEM).flatMap((x) => [...x.TP, ...x.JR]);
  const lt = that.length ? that : [...new Set(id)].map((x) => ({ id: x, level: x.slice(2, 4).toUpperCase(), title: `[NHÁP] Ville · Luyện thêm: Bài ${x}`, questions: [{}] }));
  const ds = [...[...moiBaiA1(), ...moiBaiA2()].flatMap((b) => (Array.isArray(b.baiTap) ? b.baiTap : [...b.baiTap.TP, ...b.baiTap.JR])).map((x) => ({ id: x, level: ma.slice(0, 2).toUpperCase(), title: `Bài tập ${x}`, questions: [{}, {}] })), ...(t.has("xb") ? [] : lt)];
  if (mo) return <React.Suspense fallback={null}><PracticeWorkspaceThu key={mo.id} ex={mo} back={() => setMo(null)} chamBang={mo.soMau ? async () => ({ score: 0, max: 0, results: [] }) : null} onFinish={(d, m) => setHist((h) => ({ ...h, [mo.id]: { best: d, max: m, tries: 1, at: 1 } }))} /></React.Suspense>;
  return (
    <PhienThu.Provider value={{ vaiThat: "admin", role: "eleve", name: "Minh Anh" }}>
      <GiaoTrinhA1 gt={ma.startsWith("a2-") ? GIAO_TRINH_A2 : GIAO_TRINH_A1} exercises={ds} hist={hist} biKhoa={() => false} onMoBai={(ex) => setMo(ex)} duLieu={{ hocVien: { doi_tuong: dt, bat_dau_tu: `${ma.slice(0, 2)}-cd1` }, daDoc: new Set(), tuDanhGia: {} }} />
    </PhienThu.Provider>
  );
}

function GiaoTrinhThu() {
  const [kieu, setKieu] = useState("dang");
  const [vip, setVip] = useState(false);
  const [toiKhoi, setToiKhoi] = useState(false);   // 25/12: bắt đầu ở « khoi » để xem Khối B đã mở
  const [diemKy, setDiemKy] = useState(false);   // 25/12: có điểm kiểm tra chặng, Viết thấp nhất
  const [jr, setJr] = useState(false);
  const [moHet, setMoHet] = useState(false);
  const [xongHet, setXongHet] = useState(false);   // 17/12: thẻ chúc mừng + chứng nhận cả Giáo trình A1   // đọc xong cả Chủ đề 1: để thử bài nhỏ ở mọi bài (10/12)
  const gt = useMemo(gtThu, []);
  const p0 = GIAO_TRINH_A1.phan0.bai.slice(0, 7).map((b) => b.ma);
  const dt = jr ? "JR" : "TP";
  const du = {
    chua: { hocVien: null, daDoc: new Set(), tuDanhGia: {} },
    xepLop: { hocVien: { doi_tuong: dt, bat_dau_tu: null }, daDoc: new Set(p0.slice(0, 7)), tuDanhGia: {} },
    dang: { hocVien: { doi_tuong: dt, bat_dau_tu: toiKhoi ? "khoi" : "a1-cd1" }, daDoc: new Set([...p0, "a1-cd1-khoi-dong", ...(moHet ? gt.chang[0].chuDe[0].bai.map((b) => b.ma) : []), ...(xongHet ? gt.chang.flatMap((ch) => ch.chuDe.flatMap((c) => c.bai.map((b) => b.ma))) : [])]), tuDanhGia: {} },
  }[kieu];
  const hist = kieu === "dang" ? { "gt-xl": { best: 14, max: 40, tries: 1, at: 1 }, "gt-chao-1": { best: 8, max: 10, tries: 1, at: 2 }, ...(moHet ? { "gt-chao-2": { best: 9, max: 10, tries: 1, at: 3 }, "gt-kt1": { best: 20, max: 20, tries: 1, at: 4 } } : {}) } : {};
  /* « Xong cả giáo trình » tính cả bài kiểm tra chặng; ?cong=1 thì chỉ qua cổng Chặng 1 (xem đường nối « đã xong »). */
  const ktCh = xongHet ? gt.chang.slice(0, Number(THAM_XT.get("cong") ?? 9)).flatMap((ch) => Object.values(ch.kiemTra?.baiTap || {}).flat()) : [];
  if (THAM_XT.get("ol")) hist["gt-ol1"] = { best: Number(THAM_XT.get("ol")), max: 23, tries: 1, at: 6 };   // &ol=8: bài ôn đã làm
  for (const id of ktCh) hist[id] = { best: 18, max: 20, tries: 1, at: 5 };
  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-4 flex flex-wrap gap-3 text-sm font-bold text-ink">
        {[["chua", "Chưa chọn bản"], ["xepLop", "Tới bài xếp lớp"], ["dang", "Đang học Chủ đề 1"]].map(([k, ten]) => (
          <label key={k} className="flex items-center gap-1.5"><input type="radio" checked={kieu === k} onChange={() => { try { sessionStorage.removeItem("mcf-gt-a1"); } catch { /* bỏ qua */ } setKieu(k); }} /> {ten}</label>
        ))}
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} /> VIP</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={toiKhoi} onChange={(e) => setToiKhoi(e.target.checked)} /> Mở Khối B</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={diemKy} onChange={(e) => setDiemKy(e.target.checked)} /> Có điểm kiểm tra chặng</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={jr} onChange={(e) => setJr(e.target.checked)} /> Junior</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={moHet} onChange={(e) => setMoHet(e.target.checked)} /> Đã đọc cả Chủ đề 1</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={xongHet} onChange={(e) => setXongHet(e.target.checked)} /> Xong cả giáo trình</label>
        {/* Xem lại hiệu ứng mở khoá: quên danh sách đã mừng, về « Tới bài xếp lớp » rồi mở Chủ đề 1. */}
        <button type="button" onClick={() => {
          try { sessionStorage.removeItem("mcf-gt-a1"); localStorage.setItem("mcf-gt-a1-da-mo", "[]"); } catch { /* bỏ qua */ }
          setKieu("xepLop"); setTimeout(() => setKieu("dang"), 900);
        }} className="cursor-pointer rounded-full border-0 bg-primary px-3 py-1 font-sans text-xs font-extrabold text-on-primary">Xem lại hiệu ứng mở khoá</button>
      </div>
      {xongHet && <div className="mb-5"><MungXongA1 thu={{ ma: "FR-A1-7K2M9Q", phut: 4110 }} chuDe={gt.chang.flatMap((ch) => ch.chuDe.map((x) => ({ ma: x.ma, ten: x.ten, tenVi: x.tenVi })))} /></div>}
      <GiaoTrinhA1 key={kieu + dt + moHet + xongHet + toiKhoi + diemKy} onOnKyNang={() => alert("Ôn theo kỹ năng")} gt={gt} exercises={[...BT_GT, ...BT_KB, ...(diemKy ? KT_KY : []), ...ktCh.map((id) => ({ id, level: "A1", title: id, questions: [{}] }))]} hist={diemKy ? { ...hist, gta1kt1doctp: { best: 16, max: 20, tries: 1 }, gta1kt1noitp: { best: 60, max: 100, tries: 1 } } : hist} biKhoa={() => false} laVip={vip} duLieu={diemKy ? { ...du, diemViet: { gta1kt1viettp: 0.4 } } : du} onMoBai={(ex) => alert("Mở bài: " + ex.title)} />
    </div>
  );
}

/* 17/11 (hồ sơ bản quyền): chụp màn hình tự động bằng trình duyệt chạy ẩn.
   ?man=/etudiant/tu-vung mở thẳng màn đó, ?vai=prof dựng vỏ giáo viên, ?chup ẩn thanh điều khiển xem thử. */
const THAM_XT = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
const MAN_DAU_XT = THAM_XT.get("man");
const CHUP_XT = THAM_XT.has("chup");

function Preview() {
  const [dark, setDark] = useState(false);
  const [lang, setLang] = useState("vi");
  const [role, setRole] = useState({ prof: "admin", gv: "teacher" }[THAM_XT.get("vai")] ?? "eleve");
  const [empty, setEmpty] = useState(false);
  /* Hai công tắc riêng cho trang chủ chung: mở nó ra, và xem nó dưới con mắt
     người chưa đăng nhập — đó là trạng thái dễ quên kiểm nhất. */
  const [home, setHome] = useState(false);
  /* ?man=… chỉ áp cho lần dựng đầu; đổi vai hay đổi màn hình chung thì về trang chủ như cũ. */
  const daDoiVai = useRef(false);
  const lanDau = useRef(true);
  useEffect(() => { if (lanDau.current) { lanDau.current = false; return; } daDoiVai.current = true; }, [role, home]);
  const [guest, setGuest] = useState(false);

  const toggleDark = () =>
    setDark((d) => { document.documentElement.classList.toggle("mcf-dark-root", !d); return !d; });
  /* Nút « Bản tối » của màn làm bài Đọc phát sự kiện này, như ở App. */
  useEffect(() => {
    window.addEventListener("mcf-doi-giao-dien", toggleDark);
    return () => window.removeEventListener("mcf-doi-giao-dien", toggleDark);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const exercises = empty ? [] : EXERCISES;
  const submissions = empty ? [] : SUBMISSIONS;
  const session = { role, vaiThat: THAM_XT.get("that") ?? role, name: role === "admin" ? "" : role === "teacher" ? "Cô Lan Anh" : "Linh" };

  /* ── Màn hình KHÔNG có trong thanh bên ──
   *
   * Bốn màn này mở ra từ trong luồng (kết quả thi, soạn thang chấm, trang tài
   * khoản) chứ không phải từ menu, nên trước đây trang xem thử khai route cho
   * chúng mà KHÔNG có gì dẫn tới — muốn xem phải sửa `initialEntries` rồi tải
   * lại. Một màn hình xem thử được mà không ai tới được thì cũng như không có.
   *
   * MemoryRouter không đọc thanh địa chỉ, nên phải đi bằng `navigate`. */
  const MAN_PHU = [
    ["", "— màn hình phụ —"],
    ["/etudiant/danh-tinh", "Danh tính (avatar + @username)"],
    ["/etudiant/tu-vung", "Học từ vựng theo chủ đề"],
    ["/etudiant/lo-trinh", "Lộ trình: bản đồ métro"],
    ["/etudiant/thong-bao", "Bảng thông báo"],
    ["/etudiant/auto-evaluation", "Tự chấm Production écrite"],
    ["/etudiant/tu-cham-noi", "Tự chấm Production orale"],
    ["/etudiant/tu-cham-noi-c1", "Tự chấm Production orale C1 (chưa chọn tiêu chí)"],
    ["/etudiant/boc-tham", "Phần nói: bốc thăm + chuẩn bị"],
    ["/etudiant/sanh-thi", "Sảnh thi: phần Nói, chưa thử mic"],
    ["/etudiant/tham-tu", "Thám tử Léon (mức khó)"],
    ["/etudiant/mot-nam", "Một năm ở Paris"],
    ["/etudiant/do-vui", "Đố vui nước Pháp"],
    ["/etudiant/phien-toa", "Phiên toà ngữ pháp"],
    ["/etudiant/tro-choi/dung_sai", "Màn chọn mức trò chơi"],
    ["/etudiant/sanh-tro-choi", "Sảnh trò chơi"],
    ["/etudiant/tham-tu-mau", "Thám tử Léon (mức vừa)"],
    ["/etudiant/tham-tu-de", "Thám tử Léon (mức dễ)"],
    ["/etudiant/hoan-ho-so", "Hoàn thiện hồ sơ (mới đăng ký)"],
    ["/etudiant/bao-cao-liem-chinh", "Kết quả Phòng thi giám sát (báo cáo liêm chính)"],
    ["/etudiant/tai-khoan-moi", "Trang Tài khoản"],
    ["/etudiant/boutique-xp", "Tiệm Quà Léon"],
    ["/etudiant/faq-thu", "Câu hỏi thường gặp (trong app)"],
    ["/etudiant/bang-gia-thu", "Bảng giá công khai (đã đăng nhập)"],
    ["/etudiant/doi-tac-thu", "Trang mời giáo viên hợp tác"],
    ["/etudiant/nghe-noi", "Nghe & Nói"],
    ["/etudiant/thach-dau", "Thách đấu"],
    ["/etudiant/phan-nghe", "Phần nghe 2 bài (thi thử)"],
    ["/etudiant/phan-thi", "Một phần thi thử"],
    ["/etudiant/phan-viet", "Phần Viết (khung thư)"],
    ["/etudiant/phan-thi-tcf", "Một phần thi TCF"],
    ["/etudiant/cham-tcf", "Phiếu AI chấm TCF"],
    ["/etudiant/xem-lai-thi", "Xem lại bài thi"],
    ["/etudiant/bao-cao-thi", "Kết quả thi: báo cáo chẩn đoán + kế hoạch 7 ngày"],
    ["/etudiant/ket-qua-luat", "Kết quả thi: luật đầu thẻ DELF, DALF, TCF Pháp, TCF Canada"],
    ["/etudiant/mua-vip", "Mua VIP (chuyển khoản, MoMo)"],
    ["/etudiant/hoi-leon", "Hỏi Léon: khung trống có gợi ý"],
    ["/etudiant/hoi-leon-ls", "Hỏi Léon: có lịch sử"],
    ["/etudiant/hoi-leon-nut", "Hỏi Léon: nút mở và bóng thoại chào"],
    ["/etudiant/mung-chuoi", "Mừng mốc chuỗi"],
    ["/etudiant/the-chia-se", "Thẻ chia sẻ thành tích"],
    ["/etudiant/mung-bai", "Mừng nộp xong bài Giáo trình"],
    ["/etudiant/nhan-xet-ngan", "Nhận xét AI câu trả lời ngắn"],
    ["/etudiant/nhan-xet-ai", "Phiếu nhận xét AI"],
    ["/professeur/dashboard", "GV đối tác: tổng quan"], ["/professeur/classes", "GV đối tác: lớp học"], ["/professeur/classes/l1", "GV đối tác: một lớp"], ["/professeur/devoirs", "GV đối tác: giao bài"], ["/professeur/notes", "GV đối tác: sổ điểm"], ["/professeur/partenaire", "GV đối tác: đại sứ"], ["/admin/giao-vien", "QT: giáo viên đối tác"],
    ["/admin/khieu-nai-diem", "GV: Khiếu nại điểm AI"],
    ["/admin/bao-loi-bai", "GV: Báo lỗi / góp ý bài luyện"],
    ["/admin/goi-y", "GV: Duyệt gợi ý (một bước lộ đáp án)"],
    ["/admin/nhan-cau", "GV: Nhãn câu hỏi"],
    ["/admin/tang-truong", "GV: Tăng trưởng"],
    ["/admin/thong-ke-mau", "GV: Thống kê lớp (dữ liệu giả)"],
    ["/admin/vip-mau", "GV: Quản lý VIP (dữ liệu giả)"],
    ["/admin/ho-so-hoc-tap", "GV: Hồ sơ học tập (chỉ số học sinh)"],
    ["/etudiant/on-hom-nay", "Ôn hôm nay: một phiên"],
    ["/etudiant/on-hom-nay-xong", "Ôn hôm nay: không có mục đến hạn"],
    ["/etudiant/kiem-tra", "Kiểm tra định kỳ: làm bài"],
    ["/etudiant/kiem-tra-chua-toi", "Kiểm tra định kỳ: chưa tới lượt"],
    ["/admin/kiem-tra-gv", "GV: Kết quả kiểm tra định kỳ"],
    ["/etudiant/the-lat", "Thẻ ghi nhớ — lật 3D"],
    ["/etudiant/the-bo", "Thẻ ghi nhớ — danh sách bộ"],
    ["/etudiant/neo", "Neo đáp án vào ngữ liệu"],
    ["/admin/chon-doan", "Đặt neo — bôi đen đoạn văn"],
    ["/etudiant/bo-the", "Thư viện bộ thẻ — tab dọc"],
    ["/etudiant/the-cua-toi", "Flashcard của tôi"],
    ["/etudiant/luyen-the", "Luyện Flashcard (thẻ mẫu)"],
    ["/etudiant/xem-lai-dau", "Thách đấu: xem lại câu sai"],
    ["/etudiant/ngu-phap", "Học ngữ pháp"],
    ["/etudiant/luyen-cap", "Luyện tập theo trình độ"],
    ["/etudiant/giao-trinh-a1", "Giáo trình DELF A1"],
    ["/etudiant/giao-trinh-a2", "Giáo trình DELF A2"],
    ["/etudiant/giao-trinh-b1", "Giáo trình DELF B1"],
    ["/etudiant/gt-bai-doc", "Giáo trình: phần đọc của bài"],
    ["/etudiant/luyen-them", "Giáo trình: « Luyện thêm »"],
    ["/admin/theo-doi-thu", "Giáo viên: theo dõi học sinh (31 HS)"],
    ["/admin/soan-bai-thu", "Giáo viên: soạn bài (Builder)"],
    ["/admin/xem-de-thu", "Giáo viên: xem đề như học sinh"],
    ["/gioi-thieu/doi-ngu", "Đội ngũ chuyên môn"],
    ["/admin/grille", "Soạn thang chấm"],
    ["/etudiant/tro-choi", "Màn chơi Lộ trình"],
  ];

  const ChonManPhu = () => {
    const di = useNavigate();
    const oDau = useLocation().pathname;
    return (
      <select
        value={MAN_PHU.some(([v]) => v === oDau) ? oDau : ""}
        onChange={(e) => e.target.value && di(e.target.value)}
        className="rounded-md border border-solid border-line bg-surface px-3 py-2 text-sm font-bold text-ink shadow-sm"
      >
        {MAN_PHU.map(([v, l]) => <option key={v || "x"} value={v}>{l}</option>)}
      </select>
    );
  };

  const Controls = () => (CHUP_XT ? null :
    <div className="mb-4 flex flex-wrap gap-2">
      <button type="button" onClick={() => setRole((r) => ({ eleve: "teacher", teacher: "admin", admin: "eleve" }[r]))}
        className="rounded-md border border-solid border-line bg-surface px-4 py-2 text-sm font-bold text-ink shadow-sm">
        Vai trò: {role}
      </button>
      <button type="button" onClick={() => setEmpty((e) => !e)}
        className="rounded-md border border-solid border-line bg-surface px-4 py-2 text-sm font-bold text-ink shadow-sm">
        Dữ liệu: {empty ? "rỗng" : "có"}
      </button>
      <button type="button" onClick={() => setHome((h) => !h)}
        className="rounded-md border border-solid border-line bg-surface px-4 py-2 text-sm font-bold text-ink shadow-sm">
        Màn hình: {home ? "Trang chủ chung" : "Dashboard"}
      </button>
      <ChonManPhu />
      {home && (
        <button type="button" onClick={() => setGuest((g) => !g)}
          className="rounded-md border border-solid border-line bg-surface px-4 py-2 text-sm font-bold text-ink shadow-sm">
          Phiên: {guest ? "khách" : "đã đăng nhập"}
        </button>
      )}
    </div>
  );

  const Stub = ({ label }) => (
    <>
      <Controls />
      <div className="rounded-md border border-solid border-line bg-surface p-6 shadow-sm">
        <p className="text-sm text-soft">Mục « {label} » — màn hình cũ sẽ render ở đây.</p>
      </div>
    </>
  );

  /* Thanh bên phải theo đúng trạng thái đang xem. Để nguyên session khi bật
     chế độ khách thì trang xem thử nói dối: khách sẽ thấy tên và nút Đăng
     xuất của người khác. */
  const shell = (
    <AppLayout
      session={home && guest ? null : session}
      t={t} lang={lang} langs={LANGS} onLang={setLang}
      dark={dark} onToggleDark={toggleDark} onLogout={() => {}} bell={null}
      conversations={empty ? [] : mockConversations}
      tips={empty ? [] : mockTips}
      vipThu={VIP_THU}
      xpThu={XP_THU}
    />
  );

  return (
    <PhienThu.Provider value={THAM_XT.has("that") ? session : null}>
    <MemoryRouter initialEntries={[MAN_DAU_XT && !daDoiVai.current ? MAN_DAU_XT : home ? "/decouvrir" : ROLE_HOME[role]]} key={`${role}-${home}`}>
      <Routes>
        <Route element={shell}>
          {/* Trang chủ chung. `practice` truyền thẳng fixture nên component
              không gọi mạng; `onOpen` rỗng để bấm thẻ không rời trang xem
              thử. Khách = session null, đúng thứ App.jsx đưa vào lúc chạy. */}
          <Route path="/decouvrir" element={
            <><Controls />
              <HomeDashboard
                session={guest ? null : { role: "eleve", name: "Linh" }}
                exercises={empty ? [] : mockPendingTasks}
                submissions={[]}
                practice={empty ? [] : mockRecentExercises}
                t={t}
                onOpen={() => {}}
                onRequireLogin={() => {}}
              />
            </>
          } />
          <Route path="/professeur/dashboard" element={<><Controls /><TongQuanGVThu /></>} />
          <Route path="/professeur/classes" element={<><Controls /><LopHocThu /></>} />
          <Route path="/professeur/classes/:id" element={<><Controls /><LopHocThu /></>} />
          <Route path="/professeur/devoirs" element={<><Controls /><GiaoBaiThu /></>} />
          <Route path="/professeur/notes" element={<><Controls /><SoDiemThu /></>} />
          <Route path="/professeur/partenaire" element={<><Controls /><DaiSuThu /></>} />
          <Route path="/admin/giao-vien" element={<><Controls /><QuanLyGiaoVienThu /></>} />
          <Route path="/admin/dashboard" element={
            <><Controls /><TeacherDashboard exercises={empty ? [] : [...exercises, { id: "nhap-thu", title: "[NHÁP] Bài thử" }]} submissions={submissions} accounts={ACCOUNTS} t={t} thu={HANG_DOI_THU[THAM_XT.get("hang") ?? "co"]} /></>
          } />
          {ADMIN_NAV.filter((i) => !PREVIEW_CO_SAN.includes(i.to)).map((i) => (
            <Route key={i.to} path={i.to} element={<Stub label={t(i.labelKey)} />} />
          ))}
          <Route path="/admin/carnet" element={
            <><Controls /><TipsEditor t={t} initialTips={empty ? [] : mockTips.map((x,i)=>({...x, ord:(i+1)*10}))} /></>
          } />

          <Route path="/etudiant/dashboard" element={
            <><Controls /><StudentDashboard name="Linh" exercises={exercises} submissions={submissions}
              practice={empty ? [] : mockRecentExercises}
              practiceHistory={empty ? {} : mockPracticeHistory}
              bxhFixture={empty ? [] : [{ hang: 1, id: "a", name: "Minh Anh", avatar: "chouette", xp: 3200, tuan: 95, hang_tuan: 3, khung: "FRAME_LEGENDE", danh_hieu: "FRAME_LEGENDE" }, { hang: 2, id: "me", name: "Linh", avatar: "", xp: 1850, tuan: 135, hang_tuan: 2, la_toi: true, khung: "FRAME_MAITRE", danh_hieu: "FRAME_LAUREAT" }, { hang: 3, id: "b", name: "Tuấn", avatar: "", xp: 900, tuan: 210, hang_tuan: 1, khung: "FRAME_BERET" }, { hang: 4, id: "c", name: "Mai", avatar: "renard", xp: 820, tuan: 0, hang_tuan: 4, khung: "FRAME_LAUREAT" }]}
              gioHocFixture={empty ? { co_du_lieu: false } : { co_du_lieu: true, tong_phut: 185, ngay: [["2026-09-21",20],["2026-09-22",0],["2026-09-23",45],["2026-09-24",30],["2026-09-25",0],["2026-09-26",60],["2026-09-27",30]].map(([d, phut]) => ({ d, phut })) }}
              moiFixture={{ referral_url: "https://www.fracile.vn/r/linh_delf", pending_friends_count: 1, rewarded_friends_count: 2, vip_days_earned: 6, vip_friends_left: 8, xp_earned: 200, friends: [{ id: "a", name: "Minh Anh", username: "minh_anh", avatar: "chouette", status: "rewarded" }, { id: "b", name: "Tuấn", username: "tuan_b1", avatar: "", status: "pending" }] }}
              theoDoiFixture={empty ? [] : [{ id: "a", name: "Minh Anh", username: "minh_anh", avatar: "chouette", has_studied_today: true }, { id: "b", name: "Tuấn", username: "tuan_b1", avatar: "", has_studied_today: false }]}
              chuoiFixture={empty ? { chuoi: 0, tuan: Array(7).fill(false), homNay: 4 } : { chuoi: 4, tuan: [false, false, true, true, true, false, false], bang: [false, true, false, false, false, false, false], homNay: 5, conLaiBang: 1, bangMoiThang: 3 }}
              profile={{ goal: "DELF B1" }} t={t} /></>
          } />
          {/* Lịch: hạn nộp lấy từ EXERCISES nên có sẵn nội dung; `events`
              truyền vào để không đụng kho thật khi chỉ xem bố cục. */}
          <Route path="/etudiant/calendrier" element={
            <><Controls />
              <CalendarView name="Linh" t={t}
                exercises={empty ? [] : EXERCISES}
                events={empty ? [] : mockCalendarEvents} />
            </>
          } />
          {/* Màn tự chấm PE — nằm ngoài STUDENT_NAV vì nó mở ra từ trang kết
              quả thi thử, không phải từ thanh bên. Đặt ở đây để xem được bố cục
              chia đôi mà không cần đăng nhập và không cần thi thử trước. */}
          <Route path="/admin/grille" element={<><Controls /><GrilleThu /></>} />
          <Route path="/admin/soan-bai-thu" element={<><Controls /><SoanBaiThu /></>} />
          <Route path="/admin/xem-de-thu" element={<XemDeThu kho={PHAN_THI_MAU.exercises} dong={() => history.back()}
            exam={{ id: "thu", title: "DELF B1 · Đề thử", sections: [
              { code: "CE", exercise_id: "xem-thu", minutes: 45, points: 25, ord: 0 },
              { code: "CE", exercise_id: "xem-thu-2", minutes: 0, points: 0, ord: 1 },
              { code: "PO", exercise_id: "xem-thu", minutes: 15, points: 25, ord: 2 }] }} />} />
          <Route path="/etudiant/phan-thi" element={<><Controls /><PhanThiThu /></>} />
          <Route path="/etudiant/phan-viet" element={<><Controls /><PhanVietThu /></>} />
          <Route path="/etudiant/phan-thi-tcf" element={<><Controls /><PhanThiTcfThu /></>} />
          {/* 14/11: mừng mốc chuỗi, bấm các nút để xem từng mốc. */}
          {/* 17/11: hộp mua VIP có thẻ « Ví MoMo » (bấm nút sẽ gọi máy chủ thật và báo lỗi vì chưa đăng nhập). */}
          {/* 18/11: khung chat Hỏi Léon (dữ liệu giả, trả lời giả, không gọi máy chủ). */}
          <Route path="/etudiant/hoi-leon" element={<><Controls /><HoiLeon thu={{ mo: true, tin: [], level: "B1", conLai: 7, traLoi: "**Passé composé** dùng cho hành động đã xong, có mốc rõ: *Hier, j'ai mangé une pizza.*\n**Imparfait** tả bối cảnh, thói quen trong quá khứ: *Quand j'étais petit, je mangeais souvent des pizzas.*\n- Mẹo: hỏi « hành động này kết thúc chưa, hay đang làm nền? »" }} /></>} />
          <Route path="/etudiant/hoi-leon-nut" element={<><Controls /><HoiLeon thu={{ mo: false, chao: true, tin: [], level: "B1", conLai: 7, traLoi: "Bonjour !" }} /></>} />
          <Route path="/etudiant/hoi-leon-ls" element={<><Controls /><HoiLeon thu={{ mo: true, level: "B2", conLai: null, traLoi: "Très bien !", tin: [
            { ai: "hs", chu: "Giải thích subjonctif: khi nào bắt buộc, khi nào không?" },
            { ai: "leon", cam: "hoc", chu: "**Subjonctif** đi sau các động từ, cụm từ diễn tả mong muốn, cảm xúc, nghi ngờ, bắt buộc:\n- *Il faut que tu viennes.*\n- *Je veux qu'il parte.*\nSau *penser que, croire que* ở thể khẳng định thì dùng **indicatif**." },
          ] }} /></>} />
          <Route path="/etudiant/mua-vip" element={<><Controls /><PaymentModal ex={goiVip("Gói VIP 1 tháng")} student="Hoc Sinh Thu" config={{ bank: "MB", account: "0000000000", accountName: "FRACILE" }} onClose={() => {}} /></>} />
          <Route path="/etudiant/mung-chuoi" element={<><Controls /><MungChuoiThu /></>} />
          <Route path="/etudiant/the-chia-se" element={<><Controls /><TheChiaSeThu /></>} />
          <Route path="/etudiant/mung-bai" element={<><Controls /><MungBaiThu /></>} />
          {/* 14/11: xem lại bài thi (dữ liệu giả). */}
          {/* 22/12 (Phần 4): báo cáo chẩn đoán + kế hoạch 7 ngày + Studio, cùng dữ liệu giả. */}
          <Route path="/etudiant/bao-cao-thi" element={<><Controls /><BaoCaoThu /></>} />
          <Route path="/etudiant/ket-qua-luat" element={<><Controls /><KetQuaLuatThu /></>} />
          <Route path="/etudiant/xem-lai-thi" element={<><Controls /><XemLaiBaiThi tieuDe="DELF B1 · Đề 1" onDong={() => {}} duLieu={XEM_LAI_MAU} /></>} />
          {/* 14/11: phiếu AI chấm Viết TCF (dữ liệu giả, không gọi máy chủ). */}
          <Route path="/etudiant/cham-tcf" element={<><Controls /><div className="mx-auto max-w-2xl rounded-3xl bg-surface p-5"><NhanXetTCF ban={{ diem: 11, cap: "B2", nclc: 7, level: "TCF", ketQua: {
            tong_quat: "Bạn hoàn thành đủ ba tâche, bài 3 có lập luận rõ nhưng phần tóm tắt hai tài liệu còn chép lại câu gốc.",
            so_tu: [94, 138, 171], cham_doi: { so_luot: 2, chua_chac: false },
            taches: [
              { so: 1, niveau: "B1", linguistique: "Từ vựng đủ cho tin nhắn, vài lỗi hoà hợp giống.", pragmatique: "Đủ thông tin ngày, giờ, giá.", sociolinguistique: "Giọng thân mật hợp với bạn bè." },
              { so: 2, niveau: "B2", linguistique: "Câu phức đa dạng, dùng thì quá khứ đúng.", pragmatique: "Kể theo trình tự, có nêu cảm nghĩ.", sociolinguistique: "Phù hợp một bài blog." },
              { so: 3, niveau: "B2", linguistique: "Từ nối phong phú.", pragmatique: "Tóm tắt còn chép câu tài liệu.", sociolinguistique: "Văn phong trang trọng phù hợp." },
            ],
            loi: [{ trich: "les gens est contents", sua: "les gens sont contents", giai_thich: "Chủ ngữ số nhiều thì động từ chia số nhiều." }],
            conseils: ["Tóm tắt tài liệu bằng lời của bạn, đừng chép nguyên câu.", "Giữ bài 1 trong khoảng 60 đến 120 từ."] } }} /></div></>} />
          {/* 12/11: nhận xét AI câu trả lời ngắn ở trang Kết quả thi (lô 43). */}
          <Route path="/etudiant/nhan-xet-ngan" element={<><Controls /><div className="mx-auto max-w-2xl py-6"><NhanXetCauNgan ds={[
            { answerId: "a1", ord: 5, prompt: "Pourquoi l'ennui est-il, pour les entreprises du numérique, « un concurrent à éliminer » ?", raw: "Parce qu'elles gagnent de l'argent avec la publicité : plus on reste, plus elles gagnent.", score: 1, max: 1.5, nhanXet: "Đúng ý doanh thu quảng cáo, nhưng thiếu ý người buồn chán không dùng ứng dụng nên không mang lại tiền.", mau: "Parce que leur modèle d'affaires repose sur notre attention : plus nous restons sur leurs applications, plus elles vendent d'espaces publicitaires. Quelqu'un qui s'ennuie sans écran ne leur rapporte rien." },
            { answerId: "a2", ord: 9, prompt: "Que gagne un enfant qui s'ennuie, si personne ne vient le distraire avec un écran ?", raw: "Il invente un jeu et devient autonome.", score: 2, max: 2, nhanXet: "Đủ hai ý: tự sáng tạo trò chơi và học tính tự chủ.", mau: "…" },
            { answerId: "a3", ord: 13, prompt: "Que reproche la philosophe aux cures de « détox numérique » ?", raw: "", score: 0, max: 2, nhanXet: "", mau: "Ce sont des produits de consommation dont l'effet ne dure pas." },
          ]} /></div></>} />
          <Route path="/admin/eleves" element={<><Controls /><TrangHocSinhGV refresh={() => {}} accounts={TK_HS} setAccounts={() => {}} classes={[]} setClasses={() => {}} thu={HS_QT_THU} /></>} />
          <Route path="/admin/thong-bao" element={<><Controls /><GuiThongBaoThu thu={TB_THU} /></>} />
          <Route path="/admin/lien-he" element={<><Controls /><TinLienHe thu={LIEN_HE_THU} /></>} />
          <Route path="/admin/danh-sach-den" element={<><Controls /><DanhSachDenThu thu={DEN_THU} /></>} />
          <Route path="/admin/statistiques" element={<><Controls /><ThongKe accounts={TK_HS} thu={thongKeMau()} /></>} />
          <Route path="/admin/vip-mau" element={<><Controls /><div className="py-4"><QuanLyVip thu={TK_HS.map((h, i) => ({ id: h.id, name: h.name, display_name: i % 5 === 1 ? "bi" + i : null, vip_den: i % 4 === 0 ? new Date(Date.now() + (i * 3 + 2) * 86400000).toISOString() : i % 4 === 1 ? new Date(Date.now() - i * 86400000).toISOString() : null }))} /></div></>} />
          <Route path="/admin/thong-ke-mau" element={<><Controls /><div className="py-4"><ThongKe accounts={TK_HS} thu={thongKeMau()} /></div></>} />
          <Route path="/admin/tang-truong" element={<><Controls /><TangTruong thu={TANG_TRUONG_MAU} /></>} />
          <Route path="/etudiant/on-hom-nay" element={<><Controls /><OnHomNay key="phien" duLieu={onHomNayMau()} api={ON_API_GIA} kiemTra={{ ok: true, duoc_lam: true }} /></>} />
          <Route path="/etudiant/kiem-tra" element={<><Controls /><KiemTraDinhKy key="lam" api={ktApiGia({ ok: true, duoc_lam: true, cap: "A2", can_chon_cap: false })} /></>} />
          <Route path="/etudiant/kiem-tra-chua-toi" element={<><Controls /><KiemTraDinhKy key="dung" api={ktApiGia({ ok: true, duoc_lam: false, cap: "A2", muc_cuoi: { CO: "can_luyen", CE: "dang_len" } })} /></>} />
          <Route path="/admin/kiem-tra-gv" element={<><Controls /><div className="mx-auto max-w-4xl py-6"><KetQuaKiemTraGV duLieu={KT_GV_MAU} /></div></>} />
          <Route path="/etudiant/on-hom-nay-xong" element={<><Controls /><OnHomNay key="trong" duLieu={{ muc: [], conNua: false }} api={ON_API_GIA} /></>} />
          <Route path="/admin/ho-so-hoc-tap" element={<><Controls /><div className="mx-auto max-w-4xl py-6"><HoSoHocTap duLieu={CHI_SO_MAU} /></div></>} />
          <Route path="/admin/bao-loi-bai" element={<><Controls /><div className="mx-auto max-w-4xl px-4 py-6"><BaoLoiBaiLuyen thu={BAO_LOI_BAI_MAU} /></div></>} />
          <Route path="/admin/neo" element={<><Controls /><DatNeo thu={KHO_MAU.filter((x) => x.readingText)} /></>} />
          <Route path="/admin/bo-the" element={<><Controls /><SoanBoThe thu={{ ds: BO_MAU, the: THE_BO_MAU }} /></>} />
          <Route path="/admin/examens" element={<><Controls /><ExamComposer thu={{ kho: KHO_MAU, de: DE_MAU }} /></>} />
          <Route path="/admin/exercices" element={<><Controls /><TrangBaiTapGV routeView="list" exercises={GIAO_MAU} setExercises={() => {}} accounts={HS_GIA} setAccounts={() => {}} classes={[]} setClasses={() => {}} setSubmissions={() => {}} refresh={() => {}} khoThu={KHO_THU}
            submissions={[1, 2, 3].flatMap((h) => ["gm0", "gm1", "gm3"].map((e) => ({ id: e + h, exerciseId: e, student: `Học sinh ${h}`, graded: h === 1 })))} /></>} />
          <Route path="/admin/duyet-nhap" element={<><Controls /><DuyetNhap thu={NHAP_MAU} /></>} />
          <Route path="/admin/bao-loi-ngu-phap" element={<><Controls /><BaoLoiNguPhap thu={{ nguPhap: BAO_LOI_NP_MAU, bai: BAO_LOI_BAI_MAU }} /></>} />
          <Route path="/admin/goi-y" element={<><Controls /><DuyetGoiY thu={GOI_Y_GV_MAU} /></>} />
          <Route path="/admin/nhan-cau" element={<><Controls /><DuyetNhanCau thu={NHAN_CAU_MAU} /></>} />
          <Route path="/admin/khieu-nai-diem" element={<><Controls /><XemKhieuNai thu={[
            { id: 1, trang_thai: "cho", ly_do: "Em đã hẹn ngày rõ ràng ở câu cuối nhưng tiêu chí « Tôn trọng đề » vẫn bị chấm thấp.", tieu_chi: ["consigne"], tao_luc: new Date().toISOString(), ket_qua: { ...NHAN_XET_LUYEN_MAU, cham_doi: { so_luot: 3, tong_cac_luot: [13.5, 17, 10], chua_chac: true } }, raw: BAI_LAM_MAU, consigne: "<p>Vous invitez un ami à passer des vacances chez vous. (40 mots minimum)</p>", prompt: "Écrivez votre message.", level: "A1", tieu_de: "Écriture A1 : une invitation", che_do: "practice", hoc_sinh: "Học sinh A" },
            { id: 2, trang_thai: "da_cham_lai", ly_do: "Bài em đủ số từ.", tieu_chi: [], tao_luc: new Date(Date.now() - 864e5).toISOString(), diem_gv: { consigne: 2.5, informer: 4, lexique: 3, morpho: 2.5, coherence: 2 }, tong_gv: 14, ghi_chu_gv: "Bài đủ ý, đã cộng thêm ở tiêu chí nội dung.", ket_qua: NHAN_XET_LUYEN_MAU, raw: BAI_LAM_MAU, consigne: "", prompt: "Écrivez votre message.", level: "A1", tieu_de: "Écriture A1 : une invitation", che_do: "exam", hoc_sinh: "Học sinh B" },
            { __po: true, __thu: true, attempt_id: "po1", trang_thai: "cho", ly_do: "Em đã nói đủ phần tranh luận ở cuối bản ghi.", tieu_chi: ["interaction"], tao_luc: new Date(Date.now() - 3600e3).toISOString(), cap: "B2", tieu_de: "DELF B2 · Đề 2", hoc_sinh: "Học sinh C", de_boc: [{ phan: "Monologue", ma: "S2", html: "<p>La photographie argentique fait son retour chez les jeunes.</p>" }], ai_goi_y: { diem: { monologue: 3, interaction: 1, lexique: 3, morpho: 3, phono: 3 }, ly_do: { interaction: "Bản ghi chỉ có phần độc thoại." }, tep: "x.m4a", chep_loi: "Je pense que les jeunes il cherche quelque chose de plus authentique.", loi: [{ trich: "les jeunes il cherche", sua: "les jeunes cherchent", loai: "accord", giai_thich: "Chủ ngữ số nhiều." }], cham_doi: { so_luot: 3, tong_cac_luot: [13, 9, 16], chua_chac: true }, troi_chay: { du_lieu: true, muc: { toc_do: "hoi_cham", ngap_ngung: "nhieu", tu_dem: "vua", lap_tu: "it" } } } },
          ]} /></>} />
          <Route path="/etudiant/nhan-xet-ai" element={<><Controls /><div className="mx-auto max-w-2xl py-6"><NhanXetAI level="A1" rubric={grilleToRubric("A1")} mau={NHAN_XET_MAU} baiLam={BAI_LAM_MAU} /><p className="m-0 mt-8 text-sm font-bold text-soft">Câu viết tự do ở màn Luyện tập:</p><NhanXetVietLuyen baiLam={BAI_LAM_MAU} level="A1" thu={NHAN_XET_LUYEN_MAU} thuLan={1} batBuoc onVietLai={() => {}} /><p className="m-0 mt-8 text-sm font-bold text-soft">Bản sửa (viết lại bắt buộc, lần 2):</p><NhanXetVietLuyen baiLam={BAI_LAM_MAU} level="A1" thu={NHAN_XET_LUYEN_MAU} thuLan={2} batBuoc onVietLai={() => {}} banTruoc={{ goiY: { tong: 10, tong_toi_da: 22, loi: [{ trich: "Nous visiter", sua: "Nous visitons" }, { trich: "c'est tres", sua: "c'est très" }, { trich: "on mange la glace", sua: "on mange une glace" }] } }} /><p className="m-0 mt-8 text-sm font-bold text-soft">Độ trôi chảy bài nói (dữ liệu giả):</p><div className="rounded-xl bg-surface2 p-4"><KhoiTroiChay tc={{ du_lieu: true, muc: { toc_do: "hoi_cham", ngap_ngung: "nhieu", tu_dem: "vua", lap_tu: "it" } }} nx="Bạn nói còn chậm và dừng khá nhiều để tìm từ. Hãy chuẩn bị sẵn vài cụm mở đầu như « Je pense que… », « Ce que j'aime, c'est… » rồi luyện nói liền một mạch." /></div></div></>} />
          <Route path="/etudiant/tro-choi" element={<TroChoiMan {...AI_THU} onXong={async (sao) => ({ sao, xp: 15 })} onDong={() => history.back()} t={t} />} />
          <Route path="/etudiant/mo-bai" element={<><Controls /><React.Suspense fallback={null}><DoiXpModal ex={{ id: "mau", title: "Le marché de nuit", isPremium: true }} xp={Number(new URLSearchParams(window.location.search).get("xp") ?? 240)} viThu={{ unlock_credits: Number(new URLSearchParams(window.location.search).get("ve") ?? 0), da_mua: { UNLOCK_LESSON_1: Number(new URLSearchParams(window.location.search).get("mua") ?? 0) } }} t={t} onClose={() => {}} onVip={() => {}} onDone={() => {}} /></React.Suspense></>} />
          <Route path="/etudiant/the-lat" element={<><Controls /><TheLatThu /></>} />
          <Route path="/etudiant/the-bo" element={<><Controls /><TheBoThu /></>} />
          <Route path="/etudiant/neo" element={<><Controls /><NeoThu /></>} />
          <Route path="/etudiant/luyen-cap" element={<><Controls /><LuyenCapThu /></>} />
          <Route path="/etudiant/giao-trinh-a1" element={<><Controls /><GiaoTrinhThu /></>} />
          <Route path="/etudiant/giao-trinh-a2" element={<><Controls /><GiaoTrinhA2Thu /></>} />
          <Route path="/etudiant/giao-trinh-b1" element={<><Controls /><GiaoTrinhB1Thu /></>} />
          <Route path="/etudiant/luyen-them" element={<LuyenThemThu />} />
          <Route path="/etudiant/gt-bai-doc" element={<><Controls /><BaiDocThu /></>} />
          <Route path="/admin/chon-doan" element={<><Controls /><ChonDoanThu /></>} />
          <Route path="/etudiant/ngu-phap" element={<><Controls /><NguPhap /></>} />
          <Route path="/etudiant/tien-bo" element={<><Controls /><TienBoVip name="Minh Anh" thu={tienBoThu()} /></>} />
          <Route path="/etudiant/tcf-canada" element={<><Controls /><TcfCanada name="Minh Anh" /></>} />
          <Route path="/etudiant/tcf-phap" element={<><Controls /><TcfPhap name="Minh Anh" /></>} />
          <Route path="/etudiant/tu-vung" element={<><Controls /><TuVung thu={{ ketQua: { "tv-do-an": { diem: 14, tong: 16 } } }} /></>} />
          <Route path="/etudiant/nghe-noi" element={<><Controls /><NgheNoi thu={NGHE_NOI_THU} /></>} />
          <Route path="/etudiant/lo-trinh" element={<><Controls /><LoTrinh thu={LO_TRINH_THU} /></>} />
          <Route path="/etudiant/tu-vung/:ma" element={<TuVung thu={{ ketQua: {} }} />} />
          <Route path="/etudiant/examen" element={<><Controls /><ExamMode name="Minh Anh" /></>} />
          <Route path="/etudiant/devoirs" element={<><Controls /><Student routeView="todo" name="Linh" exercises={exercises} submissions={submissions} setSubmissions={() => {}} accounts={[]} setAccounts={() => {}} refresh={() => {}} /></>} />
          <Route path="/admin/theo-doi-thu" element={<><Controls /><div className="p-6"><DanhSachHocSinh accounts={HS_GIA} exercises={[]} onMo={() => {}} onDoi={() => {}} /></div></>} />
          <Route path="/etudiant/ngu-phap/:ma" element={<><Controls /><NguPhap /></>} />
          <Route path="/etudiant/xem-lai-dau" element={<><Controls /><XemLaiDau tranId="mau" doi="Minh Anh" duMau={DAU_MAU} onDong={() => {}} /></>} />
          <Route path="/etudiant/luyen-the" element={<><Controls /><LuyenBoThe bo={{ id: "mau", ten: "Bộ mẫu" }} theMau={THE_MAU} onThoat={() => {}} /></>} />
          <Route path="/etudiant/bo-the" element={<><Controls /><BoTheThu /></>} />
          <Route path="/etudiant/the-cua-toi" element={<><Controls /><Navigate to="/etudiant/bo-the?tab=cua-toi" replace /></>} />
          <Route path="/gioi-thieu/doi-ngu" element={<><Controls /><DoiNguThu /></>} />
          <Route path="/etudiant/danh-tinh" element={<><Controls /><DanhTinhThu /></>} />
          <Route path="/etudiant/thong-bao" element={<><Controls /><ThongBaoThu /></>} />
          <Route path="/etudiant/phan-nghe" element={<><Controls /><PhanThi section={{ code: "CO", label: "Compréhension de l'oral", minutes: 25, points: 25, exercises: [1, 2].map((k) => ({ id: "co-" + k, level: "A2", title: "Écoute " + k, consigne: "<p>Exercice " + k + "</p>", audioUrl: "/am-thanh-mau-" + k + ".mp3", imageUrl: ANH_MAU, questions: k === 2 ? [{ id: "cq2", ord: 0, type: "qcm", prompt: "Question 1", options: ["a", "b", "c"], nhom: "Document 1", heSo: 4 }, { id: "cq2b", ord: 1, type: "qcm", prompt: "Question 2", options: ["a", "b", "c"], nhom: "Document 2", heSo: 3 }] : [{ id: "cq" + k, ord: 0, type: "qcm", prompt: "Question " + k, options: ["a", "b", "c"] }] })) }} attemptId="xem-thu" attemptTheoBai={{ "co-1": "a1", "co-2": "a2" }} answers={{}} setAnswers={() => {}} onDone={() => {}} onBlur={() => {}} examId="xem-thu" /></>} />
          <Route path="/etudiant/doi-tac-thu" element={<DoiTacThu />} />
          <Route path="/etudiant/bang-gia-thu" element={<PhienThu.Provider value={{ role: "eleve", name: "Minh Anh" }}><BangGiaThu /></PhienThu.Provider>} />
          <Route path="/etudiant/boutique-xp" element={<><Controls /><TiemQua name="Linh" thu={XP_THU} /></>} />
          <Route path="/etudiant/faq-thu" element={<><Controls /><TrangFAQThu trongApp /></>} />
          <Route path="/etudiant/thach-dau" element={<><Controls /><ThachDauThu api={API_DAU_THU} /></>} />
          <Route path="/etudiant/tai-khoan-moi" element={<><Controls /><AccountPage vipThu={VIP_TK_THU()} deoThu={{ khung: "FRAME_LEGENDE", danh_hieu: "FRAME_MAITRE", lifetime_xp: 1850, da_co: ["FRAME_BERET", "FRAME_LAUREAT", "FRAME_MAITRE", "FRAME_LEGENDE"] }} name="Linh" role="eleve" email="linh@example.com" emailVerified onLogout={() => {}} changePw={() => {}} /></>} />
          <Route path="/etudiant/bao-cao-liem-chinh" element={<><Controls />
            {/* Hai báo cáo: sạch (có huy hiệu) và có sự cố. Dữ liệu giả chỉ để xem bố cục. */}
            <KetQuaTCF de="TCF Canada · Đề 1" level="TCF" onLai={() => {}} blurCount={0} sections={[{ code: "CO", label: "Compréhension orale", score: 520, points: 699 }, { code: "CE", label: "Compréhension écrite", score: 480, points: 699 }]} />
            <KetQuaThi de="DELF B1 · Đề 2" level="B1" sections={[{ code: "CO", label: "Compréhension orale", score: 18, points: 25 }, { code: "CE", label: "Compréhension écrite", score: 20, points: 25 }, { code: "PE", label: "Production écrite", score: 15, points: 25 }]}
              blurCount={0} onLai={() => {}} baoCao={{ mode: "strict", tabSwitches: 0, fullscreenExits: 1, autoSubmits: 0, totalAwaySeconds: 2, shortIncidents: 1, caDe: true, isClean: true }} />
            <KetQuaThi de="DELF B1 · Đề 2" level="B1" sections={[{ code: "CE", label: "Compréhension écrite", score: 12, points: 25 }]} motKyNang
              blurCount={2} onLai={() => {}} baoCao={{ mode: "strict", tabSwitches: 2, fullscreenExits: 1, autoSubmits: 1, totalAwaySeconds: 74, shortIncidents: 0, caDe: false, isClean: false }} />
          </>} />
          <Route path="/etudiant/hoan-ho-so" element={<><Controls /><HoanThienHoSo fixture={{ prenom: "Linh" }} /></>} />
          <Route path="/etudiant/tham-tu-de" element={<><Controls /><ThamTu muc="de" onXong={() => {}} /></>} />
          <Route path="/etudiant/tham-tu-mau" element={<><Controls /><ThamTu muc="vua" onXong={() => {}} /></>} />
          <Route path="/etudiant/sanh-tro-choi" element={<><Controls /><TroChoiNhanh dauMau={DAU_TC_MAU} /></>} />
          <Route path="/etudiant/tro-choi/:ma" element={<><Controls /><TroChoiNhanh banMau={BAN_TC_MAU} /></>} />
          <Route path="/etudiant/phien-toa" element={<><Controls /><div className="mx-auto max-w-5xl"><PhienToa muc={new URLSearchParams(window.location.search).get("muc") ?? "vua"} he={{ gio: 1 }} onXong={(r) => { window.__phienToa = r; }} /></div></>} />
          <Route path="/etudiant/do-vui" element={<><Controls /><div className="mx-auto max-w-5xl"><DoVui muc={new URLSearchParams(window.location.search).get("muc") ?? "de"} he={{ gio: 1 }} onXong={(r) => { window.__doVui = r; }} /></div></>} />
          <Route path="/etudiant/mot-nam" element={<><Controls /><MotNam onXong={() => {}} kho={KHO_PN_GIA} /></>} />
          <Route path="/etudiant/tham-tu" element={<><Controls /><ThamTu muc="kho" onXong={() => {}} kho={KHO_TT_GIA} /></>} />
          <Route path="/etudiant/sanh-thi" element={<><Controls /><SanhThu /></>} />
          <Route path="/etudiant/boc-tham" element={<><Controls /><PhongNoiThu /></>} />
          <Route path="/etudiant/tu-cham-noi-c1" element={<><Controls /><div className="mx-auto max-w-6xl py-6"><POSelfEvaluation po={{ attemptId: "xem-thu", cap: "C1", examId: "xem-thu", tuCham: { }, thu: true }} exerciseId="xem-thu" consigne="<p>Exposé…</p>" /></div></>} />
          <Route path="/etudiant/xem-lai-noi" element={<><Controls /><XemLaiNoiThu /></>} />
          <Route path="/etudiant/tu-cham-noi" element={<><Controls /><div className="mx-auto max-w-6xl py-6"><POSelfEvaluation po={{ attemptId: "xem-thu", cap: "B2", examId: "xem-thu", tuCham: { monologue: 3 }, aiGoiY: { diem: { monologue: 3, interaction: 1, lexique: 3, morpho: 3, phono: 3 }, ly_do: { interaction: "Bản ghi chỉ có phần độc thoại, chưa có phần tranh luận." }, tong_quat: "Bài độc thoại có nêu vấn đề và hai luận điểm rõ, nhưng thiếu ví dụ cụ thể.", chep_loi: "Aujourd’hui, de plus en plus de jeunes reviennent à la photographie argentique. Je pense que les jeunes il cherche quelque chose de plus authentique, euh, parce que avec le numérique on prend trop de photos.", loi: [{ trich: "les jeunes il cherche", sua: "les jeunes cherchent", loai: "accord", giai_thich: "Chủ ngữ số nhiều « les jeunes », không lặp đại từ, động từ chia số nhiều." }, { trich: "parce que avec", sua: "parce qu'avec", loai: "syntaxe", giai_thich: "« que » rút gọn trước nguyên âm." }], cham_doi: { so_luot: 3, tong_cac_luot: [13, 11, 13], chua_chac: false }, troi_chay: { du_lieu: true, muc: { toc_do: "tot", ngap_ngung: "vua", tu_dem: "it", lap_tu: "it" } }, troi_chay_nx: "Bạn nói với nhịp ổn định, đôi chỗ dừng để tìm từ. Luyện trước vài cụm nối như « d'une part, d'autre part » để chuyển ý liền mạch hơn." }, thu: true }} exerciseId="xem-thu" consigne="<p>Vous dégagez le problème soulevé par ce document…</p>" /></div></>} />
          <Route path="/etudiant/auto-evaluation" element={
            <><Controls /><PESelfEvaluation goiYThu={GOI_Y_AI_THU} /></>
          } />
          {/* Ba route cũ ở đây trỏ tới /etudiant/bibliotheque, /progression,
              /parametres — những đường dẫn app THẬT đã đổi tên từ lâu. Kết quả:
              bảy mục trong thanh bên dẫn tới trang trống, và trang xem thử nói
              dối về diện mạo thật của app, đúng thứ nó sinh ra để tránh.

              Nay sinh thẳng từ STUDENT_NAV/TEACHER_NAV, nên không lệch lại
              được. `check:nav` canh chỗ này. */}
          {STUDENT_NAV.filter((i) => !PREVIEW_CO_SAN.includes(i.to)).map((i) => (
            <Route key={i.to} path={i.to} element={<Stub label={t(i.labelKey)} />} />
          ))}
        </Route>
      </Routes>
    </MemoryRouter>
    </PhienThu.Provider>
  );
}

/* Danh tính: ảnh đại diện + @username.
 *
 * Ô @username có NĂM trạng thái và bốn trong số đó chỉ hiện ra khi mạng trả
 * lời. Không xem thử được thì cách duy nhất nhìn thấy chúng là đăng nhập bằng
 * tài khoản thật rồi cố tình gõ trùng tên người khác.
 *
 * `hoiConTrong` ở đây là fixture, KHÔNG gọi mạng: "marie" và "admin" coi như
 * đã có người lấy, "loi" trả về null để xem trạng thái « chưa kiểm được ».
 * Trễ 350ms để nhìn thấy vòng xoay chứ không phải một cái nháy. */
function DanhTinhThu() {
  const [ten, setTen] = React.useState("Hùng Đỗ");
  const [user, setUser] = React.useState("");
  const [avatar, setAvatar] = React.useState("renard");
  const [mo, setMo] = React.useState(false);

  const hoiConTrong = React.useCallback(async (u) => {
    await new Promise((r) => setTimeout(r, 350));
    if (u === "loi") return null;
    return !["marie", "admin", "hung"].includes(u);
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl bg-surface p-8 shadow-sm">
        <h1 className="m-0 text-2xl font-bold text-ink">Danh tính</h1>

        <div className="mt-6 flex items-center gap-5">
          <span className="relative">
            <button type="button" onClick={() => setMo(true)}
              className="grid cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0">
              <Avatar khoa={avatar} ten={ten} size={96} />
            </button>
          </span>
          <div className="min-w-0">
            <p className="m-0 text-lg font-bold text-ink">{ten || "—"}</p>
            {user && <p className="m-0 mt-0.5 text-sm font-semibold text-primary">@{user}</p>}
            <p className="m-0 mt-0.5 text-sm text-soft">Học sinh</p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-sm text-soft">Tên hiển thị</span>
            <input
              className="w-full rounded-xl border-0 bg-surface2 px-4 py-3 text-sm font-medium text-ink outline-none focus:ring-2 focus:ring-primary/50"
              value={ten} onChange={(e) => setTen(e.target.value)} maxLength={40} />
            <p className="m-0 mt-1 min-h-[1.1rem] text-xs text-soft">
              Được trùng với người khác. Đổi lúc nào cũng được.
            </p>
          </div>
          <ONhapUsername giaTri={user} datGiaTri={setUser}
            usernameHienTai="" hoiConTrong={hoiConTrong} />
        </div>

        <p className="m-0 mt-6 rounded-xl bg-warn-soft p-3 text-xs font-semibold text-warn">
          Fixture: « marie », « admin », « hung » coi như đã có người lấy;
          « loi » trả về « chưa kiểm được ». Không gọi mạng.
        </p>

        {/* Cả tám con vật một lượt, để soi nét vẽ mà không phải mở hộp tám lần. */}
        <div className="mt-6 flex flex-wrap gap-3 border-0 border-t border-solid border-line pt-6">
          {DS_AVATAR.map((k) => <Avatar key={k} khoa={k} size={64} />)}
          <Avatar khoa="" ten={ten} size={64} />
        </div>
      </div>

      {mo && (
        <ChonAvatar dangChon={avatar} ten={ten}
          chon={(k) => { setAvatar(k); setMo(false); }} dong={() => setMo(false)} />
      )}
    </div>
  );
}

/* Bảng thông báo — dựng được ở đây vì nó nhận dữ liệu qua props và KHÔNG tự
 * gọi mạng. Đó cũng là lý do nó được tách khỏi Bell.jsx: Bell chạm storageShim
 * nên không đưa vào trang xem thử được (xem rào ở đầu file này).
 *
 * Bốn trạng thái cần nhìn tận mắt, và ba trong số đó khó dựng lại trên bản
 * thật: đang tải chỉ hiện chưa tới một giây, rỗng thì phải xoá hết thông báo,
 * và danh sách dài phải chờ tích đủ tin. */
function ThongBaoThu() {
  const [tt, setTt] = React.useState("co");

  const gio = (phut) => Date.now() - phut * 60000;
  const day = [
    { id: "q1", loai: "qua", chuaDoc: true, ts: gio(1), text: "🎁 Bạn và @minhanh vừa nhận được +3 ngày VIP & +100 XP vì đã cùng bắt đầu luyện tập trên FRACILE!" },
    { id: "f1", loai: "follow", chuaDoc: true, ts: gio(2), text: "Nguyễn Minh Anh đã bắt đầu theo dõi bạn.",
      actor: { name: "Nguyễn Minh Anh (giả)", username: "minhanh", avatar: "" } },
    { id: "a1", loai: "annonce", chuaDoc: true, ts: gio(3),
      text: "Rappel : rendez le devoir B1 avant vendredi 19h ! N'oubliez pas de relire la consigne avant de commencer, elle a changé depuis la semaine dernière." },
    { id: "a2", loai: "due", chuaDoc: true, ts: gio(45), title: "Le passé composé",
      text: "« Le passé composé » est à rendre avant 12/09/2026 !" },
    { id: "a3", loai: "graded", ts: gio(60 * 5), title: "Rédiger une lettre formelle",
      text: "Ta copie « Rédiger une lettre formelle » a été corrigée." },
    { id: "a4", loai: "redo", chuaDoc: true, ts: gio(60 * 30), title: "L'expression de la cause",
      text: "Le professeur te demande de refaire « L'expression de la cause » : relis la partie sur « parce que » et « car »." },
    { id: "a5", loai: "annonce", ts: gio(60 * 24 * 3),
      text: "Cours annulé mardi prochain." },
  ];

  const ds = tt === "co" ? day : tt === "dai" ? [...day, ...day, ...day].map((n, i) => ({ ...n, id: n.id + i })) : [];

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-4 flex flex-wrap gap-2">
        {[["co", "Có thông báo"], ["dai", "Danh sách dài"], ["rong", "Rỗng"], ["tai", "Đang tải"]].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setTt(v)}
            className={`cursor-pointer rounded-full border-0 px-4 py-2 text-sm font-semibold transition-colors ${
              tt === v ? "bg-primary text-on-primary" : "bg-surface2 text-soft hover:text-ink"}`}>
            {l}
          </button>
        ))}
      </div>

      <NotificationDropdown
        notifs={ds}
        dangTai={tt === "tai"}
        soChuaDoc={ds.filter((n) => n.chuaDoc).length}
        onDocHet={() => alert("đánh dấu đã đọc tất cả")}
      />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><Preview /><NhacGiongPhap /></React.StrictMode>,
);

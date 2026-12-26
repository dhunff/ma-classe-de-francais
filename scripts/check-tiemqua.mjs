/* Ví XP và Tiệm quà (migration 328): danh mục, cấp bậc JS ↔ SQL; XP không thành tiền; quyền; bài không còn bán lẻ. */
import fs from "node:fs";
import { MON_XP, DA_TOI_DA, CAP_BAC_XP, capBacXp, tenCapBac } from "../src/shared/tiemQua.js";
import { giaXp, GIA_XP_BAI, TRAN_XP } from "../src/shared/premium.js";

let dat = 0, hong = 0;
const ca = (ten, ok, them = "") => { if (ok) dat++; else { hong++; console.log(`✗ ${ten} ${them}`); } };
const boSql = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
const boJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");
const doc = (f) => fs.readFileSync(f, "utf8");
const thuMuc = "supabase/migrations";
const cac = fs.readdirSync(thuMuc).filter((f) => f.endsWith(".sql")).sort((a, b) => parseInt(a) - parseInt(b)).map((f) => [parseInt(f), boSql(doc(`${thuMuc}/${f}`))]);
const tu328 = cac.filter(([n]) => n >= 328).map(([, s]) => s).join("\n");
/* Bản định nghĩa MỚI NHẤT của một hàm. */
const ham = (ten) => cac.map(([, s]) => s.match(new RegExp(`create (?:or replace )?function public\\.${ten}\\([\\s\\S]*?\\n(?:end )?\\$\\$;`))?.[0]).filter(Boolean).at(-1) ?? "";

/* 1. Danh mục */
const dong = [...(tu328.match(/insert into public\.xp_mon values([\s\S]*?);/)?.[1] ?? "").matchAll(/\('(\w+)',\s*'(\w+)',\s*(\d+),\s*(null|\d+),\s*(null|'\w+')\)/g)];
ca("đọc được danh mục SQL", dong.length === Object.keys(MON_XP).length, String(dong.length));
for (const [, ma, nhom, gia, toiDa, ky] of dong) {
  const m = MON_XP[ma];
  ca(`${ma} khớp`, !!m && m.nhom === nhom && m.gia === +gia && (m.toiDa ?? null) === (toiDa === "null" ? null : +toiDa) && (m.ky ?? null) === (ky === "null" ? null : ky.slice(1, -1)));
}
ca("không món nào ra VIP, tiền hay mã giảm giá", !Object.keys(MON_XP).some((m) => /VIP|PROMO|VOUCHER|DISCOUNT|CODE/.test(m)));
const doi = ham("redeem_xp_item");
ca("đổi quà không chạm VIP, mã ưu đãi, đơn", doi && !/nhan_tien_vip|gia_han_vip|promo_codes|vip_don|vip_giao_dich|vip_den/.test(doi));
ca("túi đá tối đa khớp", DA_TOI_DA === 3 && doi.includes(`streak_freezes >= ${DA_TOI_DA}`) && tu328.includes(`streak_freezes between 0 and ${DA_TOI_DA}`));
ca("khoá hồ sơ trước khi xét số dư", doi.indexOf("for update") > 0 && doi.indexOf("for update") < doi.indexOf("h.xp_balance < m.gia"));
ca("xét ngày lỡ trước khi bán đá", doi.indexOf("_chuoi_tinh(u, true)") > 0 && doi.indexOf("_chuoi_tinh(u, true)") < doi.indexOf("tui_day"));

/* 2. Giá bài, cấp bậc, trần */
ca("bài đồng giá bằng một vé", GIA_XP_BAI === MON_XP.UNLOCK_LESSON_1.gia && giaXp({ isPremium: true, price: 45000, xpCost: 300 }) === GIA_XP_BAI && giaXp({ price: 1000 }) === null);
const cap = ham("xp_cap_bac");
for (const [ma, tu] of CAP_BAC_XP.slice(1)) ca(`ngưỡng ${ma} khớp SQL`, cap.includes(`p_tong >= ${tu} then '${ma}'`));
ca("cấp bậc ở biên", capBacXp(0) === "A0" && capBacXp(149) === "A0" && capBacXp(150) === "A1" && capBacXp(99999) === "C2" && tenCapBac("A0") === "A0 Débutant" && tenCapBac("C2") === "C2 Légende");
ca("trần kiếm XP khớp", (() => { const t = cac.map(([, s]) => s).join("\n"); return new RegExp(`'ngay',\\s*${TRAN_XP.ngay},\\s*'tuan',\\s*${TRAN_XP.tuan}`).test(t); })());

/* 3. Hai số XP */
const cong = ham("cong_xp");
ca("cộng XP tăng cả hai số", cong.includes("xp_balance = xp_balance + v_cho, lifetime_xp = lifetime_xp + v_cho"));
ca("chỉ cong_xp được tăng số dư", (tu328.match(/xp_balance = xp_balance \+/g) ?? []).length === 1);
ca("không chỗ nào trừ tổng đã kiếm", !/lifetime_xp = lifetime_xp -/.test(tu328));
ca("spendable_xp sinh ra từ số dư", /spendable_xp int generated always as \(xp_balance\) stored/.test(tu328));
ca("migration không gán lại số dư", !/set\s+xp_balance = (?!xp_balance [-+])/.test(tu328));
ca("xếp hạng theo tổng", /order by p\.lifetime_xp desc/.test(ham("get_bang_xep_hang")));
ca("chốt chuỗi bằng luật cũ trước khi thay hàm", tu328.indexOf("perform public._chuoi_tinh(id, true)") >= 0 && tu328.indexOf("perform public._chuoi_tinh(id, true)") < tu328.indexOf("function public._chuoi_tinh("));

/* 4. Quyền */
const thu = [...tu328.matchAll(/revoke all on function ([\s\S]*?)\s+from public, anon, authenticated;/g)].map((m) => m[1]).join(" ");
const capQ = [...tu328.matchAll(/grant execute on function ([\s\S]*?) to ([^;]*);/g)];
const moi = [...tu328.matchAll(/create function public\.(\w+)\(/g)].map((m) => m[1]).filter((h) => h !== "xp_cap_bac");
for (const h of moi) ca(`${h} thu quyền`, thu.includes(`public.${h}(`));
ca("hàm nội bộ không mở cho trình duyệt", !capQ.some((m) => /public\._|cong_xp|ai_dung|ai_hoan/.test(m[1]) || /anon/.test(m[2])));

/* 5. Trình duyệt */
const hub = boJs(doc("src/PracticeHub.jsx")), the = boJs(doc("src/screens/practice/ExerciseCard.jsx"));
ca("bài lẻ không còn đi tới thanh toán", !/setPayFor\((?!null|goiVip)/.test(hub) && !/fmtPrice|ex\.price/.test(the));
ca("gửi giá đang hiện để máy chủ đối chiếu", /p_gia: gia/.test(boJs(doc("src/shared/xp.js"))) && /doiXpLayBai\(ex\.id, gia\)/.test(boJs(doc("src/screens/practice/DoiXpModal.jsx"))));
ca("tên hiển thị đọc riêng khỏi khung", !/khung_deo/.test(boJs(doc("src/shared/identity.js"))));
const css = doc("src/styles/base.css"), kh = boJs(doc("src/shared/KhungAvatar.jsx"));
for (const m of Object.keys(MON_XP).filter((x) => MON_XP[x].nhom === "khung")) {
  const lop = kh.match(new RegExp(`${m}: "(\\w+)"`))?.[1];
  ca(`${m} có hình khung`, !!lop && css.includes(`.mcf-khung-${lop}::after`) && !!MON_XP[m].tenPhap);
}
for (const l of ["khong_du_xp", "khong_doi_duoc", "khong_co_ho_so", "chua_dang_nhap", "vip_da_mo", "het_luot_tuan", "gia_da_doi", "mang"])
  ca(`lời báo ${l} đủ ba tiếng`, (doc("src/shared/i18n.jsx").match(new RegExp(`err_${l}: "`, "g")) ?? []).length >= 3);

console.log(`${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);

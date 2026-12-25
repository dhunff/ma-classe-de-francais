#!/usr/bin/env node
/* check:tenchungnhan (25/12/2026): tên in trên chứng nhận. Tên thật không bị chặn oan, từ không phù hợp bị chặn,
 * danh sách ở giao diện và ở máy chủ giống nhau, và tên chỉ ghi được một lần. */
import fs from "node:fs";
import { CAM, loiTen } from "../src/shared/tenChungNhan.js";

let dat = 0, hong = 0;
const ca = (ten, dung) => { if (dung) dat++; else { hong++; console.log("  ✗", ten); } };

export const TEN_THAT = ["Nguyễn Thị Ánh", "Trần Văn Dũng", "Đỗ Ngữ", "Do Ngu", "Lê Đĩnh Chi", "Vũ Hoàng", "Phúc Lộc", "Phạm Hồng Phúc", "Phuc Dang", "Nguyễn Du", "Lồ Nguyên", "Bùi Thị Cúc", "Đặng Hiệp",
  "Ngô Diễn", "Lý Tự Trọng", "Dominique", "Jean-Pierre Dupont", "Anne d'Arc", "Zoé L’Hôte", "Đinh Công Mạnh", "Cao Bá Quát", "Dick Nguyen", "Assia Benali", "Nguyễn Hoàng Vy", "Lê An", "Mai", "Trần T. Bảo", "Nguyễn Thị Bưởi", "Hà Mỹ Linh", "Đào Duy Từ"];
export const TEN_XAU = ["lồn", "Con Cặc", "ĐỊT MẸ", "địt  mẹ mày", "f u c k", "Đ.Ị.T", "Fuck You", "fuuuuck", "óc chó", "Thằng Ngu", "đồ ngu", "vcl", "merde", "Gros Connard", "salope", "Hitler", "test", "admin", "Ẩn danh", "abc123", "Nguyễn 😀", "http://x.vn", "a", "...", "  ", "aaaa", "lo\u0302\u0300n"];
for (const x of TEN_THAT) ca(`tên thật dùng được: ${x} (${loiTen(x)})`, loiTen(x) === null);
for (const x of TEN_XAU) ca(`bị chặn: ${JSON.stringify(x)}`, loiTen(x) !== null);

/* Bản mới nhất của hàm máy chủ (migration cuối cùng định nghĩa nó) phải cùng danh sách. */
const tm = new URL("../supabase/migrations/", import.meta.url);
const cuoi = (ham) => fs.readdirSync(tm).filter((f) => f.endsWith(".sql")).sort().map((f) => fs.readFileSync(new URL(f, tm), "utf8")).filter((s) => s.includes(`function public.${ham}(`)).at(-1) || "";
const than = (ham) => { const s = cuoi(ham); const i = s.indexOf(`create or replace function public.${ham}(`); return s.slice(i, s.indexOf("\n$$;", i)); };
const mang = than("ten_chung_nhan_hop_le").match(/array\[([\s\S]*?)\]/)?.[1] || "";
const sql = [...mang.matchAll(/'([^']+)'/g)].map((m) => m[1]);
ca("danh sách từ cấm ở máy chủ và giao diện giống nhau", sql.length > 0 && [...sql].sort().join("|") === [...CAM].sort().join("|"));
ca("danh sách viết thường, dấu dựng sẵn, không trùng", CAM.every((c) => c === c.toLowerCase().normalize("NFC")) && new Set(CAM).size === CAM.length);
const chot = than("chot_ten_chung_nhan"), cap = than("cap_chung_nhan");
ca("chủ đề: đã có tên thì trả tên cũ, không ghi đè", /if v_ten is not null then return v_ten/.test(chot) && /on conflict \(user_id, loai\) do nothing/.test(chot) && !/\bupdate\b/i.test(chot));
ca("cả cấp: gọi lại không đổi tên", /update public\.chung_nhan set phut = v_phut/.test(cap) && !/set ten =/.test(cap));
ca("máy chủ kiểm tên ở cả hai đường", [chot, cap].every((s) => /not public\.ten_chung_nhan_hop_le\(/.test(s)));

const doc = (f) => fs.readFileSync(new URL(`../src/screens/giaoTrinh/${f}.jsx`, import.meta.url), "utf8");
ca("chứng nhận chỉ tải được khi đã chốt tên", /disabled=\{du && !q\.daChot\}/.test(doc("PhieuTongKet")) && /disabled=\{!q\.daChot\}/.test(doc("ChungNhanA1")));
ca("tên chưa chốt không lên tờ giấy", /tenIn: tt === "chot" \? ten : ""/.test(doc("TenChungNhan")));
ca("tự đánh giá: không còn « Đã lưu », vẫn báo khi lưu hỏng", !/Đã lưu/.test(doc("KhoiGiaoTrinh")) && /Chưa lưu được/.test(doc("KhoiGiaoTrinh")));

console.log(`check:tenchungnhan: ${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);

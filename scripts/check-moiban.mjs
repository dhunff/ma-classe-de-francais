/* Mời bạn học (27/12, migration 336). Phần tốn tiền là thưởng VIP, nên kiểm trước: bảng khoá kín, hàm thưởng không gọi được
 * từ trình duyệt, chỉ thưởng một lần và có trần. Phần sau: con số trên web khớp SQL, link và mã nhớ trên máy.
 * GOC=<thư mục> để phá thử trên bản sao. */
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const G = process.env.GOC ?? ".";
const doc = (p) => readFileSync(`${G}/${p}`, "utf8").replace(/\r/g, "");
const boJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
let dat = 0, hong = 0;
const ca = (ten, ok, them = "") => { if (ok) dat++; else { hong++; console.log(`  ✗ ${ten}${them ? `: ${them}` : ""}`); } };
const mig = readdirSync(`${G}/supabase/migrations`).filter((f) => f.endsWith(".sql")).sort((a, b) => parseInt(a) - parseInt(b))
  .map((f) => [parseInt(f), doc(`supabase/migrations/${f}`).replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")]);
const moi = mig.filter(([n]) => n >= 336).map(([, s]) => s).join("\n");
const than = (ten) => mig.flatMap(([, s]) => [...s.matchAll(new RegExp(`create (?:or replace )?function public\\.${ten}\\s*\\([\\s\\S]*?as (\\$\\w*\\$)([\\s\\S]*?)\\1`, "gi"))]).at(-1)?.[2] ?? "";

/* 1. Quyền */
ca("referrals bật RLS, thu hết quyền, không policy", /alter table public\.referrals enable row level security/.test(moi) && /revoke all on public\.referrals from public, anon, authenticated/.test(moi) && !/policy \w+ on public\.referrals|grant [^;]* on public\.referrals/.test(moi));
const thu = moi.match(/revoke all on function ([\s\S]*?)from public, anon, authenticated;/)?.[1] ?? "";
for (const h of ["_email_goc", "_thuong_loi_moi", "_trg_loi_moi", "_trg_loi_moi_viet", "nhan_loi_moi", "get_my_referral_summary", "_xp_da_nhan", "_goi_hien_tai", "_han_muc_ai"]) ca(`${h}: thu quyền mặc định`, thu.includes(`public.${h}(`));
/* Chỉ xét hàm khai ở 336: migration sau này cấp quyền cho hàm của việc khác (352 lời giải) thì không liên quan. */
const cuaMoi = new Set([...mig.filter(([n]) => n === 336).map(([, x]) => x).join("\n").matchAll(/create (?:or replace )?function public\.(\w+)/g)].map((m) => m[1]));
const cap = [...moi.matchAll(/grant execute on function ([\s\S]*?) to ([^;]*);/g)].filter((m) => [...m[1].matchAll(/public\.(\w+)/g)].some((x) => cuaMoi.has(x[1])));
ca("chỉ hai hàm mở cho người đã đăng nhập", cap.flatMap((m) => [...m[1].matchAll(/public\.(\w+)/g)].map((x) => x[1])).sort().join() === "get_my_referral_summary,nhan_loi_moi" && cap.every((m) => m[2].trim() === "authenticated"));
ca("không dùng hàm khoá quyền trong chỉ mục (học sinh sửa hồ sơ sẽ hỏng)", !/create (unique )?index [^;]*_email_goc/.test(moi));

/* 2. Nhận lời mời */
const nhan = than("nhan_loi_moi"), thuong = than("_thuong_loi_moi");
ca("không tự mời mình, ở cả hàm lẫn bảng", /m\.id = v_uid/.test(nhan) && /check \(referrer_id <> referred_id\)/.test(moi));
ca("một người chỉ được mời một lần", /referred_id uuid unique/.test(moi) && /on conflict \(referred_id\) do nothing/.test(nhan));
ca("chỉ tài khoản mới, người mời có trước, trùng hộp thư thì từ chối", /interval '2 days'/.test(nhan) && />= u\.created_at/.test(nhan) && /TRUNG_EMAIL/.test(nhan));
ca("nhận lời mời không cộng gì", !/cong_xp|gia_han_vip|_thuong/.test(nhan));
ca("theo dõi hai chiều", /insert into public\.follows[^;]*\(v_uid, m\.id\), \(m\.id, v_uid\)/.test(nhan));
ca("xoá tài khoản không làm trần lùi lại", (moi.match(/on delete set null/g) ?? []).length === 2);

/* 3. Thưởng */
const { MOI_BAN: M, tenNguoiMoi, nguoiMoiTuDiaChi, nhoNguoiMoi, nguoiMoi, ghiNhanLoiMoi, linkMoiBan } = await import(pathToFileURL(resolve(G, "src/shared/moiBan.js")).href);
ca("khoá lời mời và người mời trước khi đếm", /status = 'pending' for update/.test(thuong) && thuong.indexOf("where id = r.referrer_id for update") > 0 && thuong.indexOf("where id = r.referrer_id for update") < thuong.indexOf("count(*)"));
ca("trần số bạn khớp SQL", thuong.includes(`status = 'rewarded') < ${M.tranBan};`) && than("get_my_referral_summary").includes(`greatest(0, ${M.tranBan} - count(*))`));
ca("số ngày VIP khớp SQL", (thuong.match(new RegExp(`0, ${M.ngayVip}, 'GT_3N'\\)`, "g")) ?? []).length === 2 && than("get_my_referral_summary").includes(`select ${M.ngayVip} * count(*)`));
ca("số XP khớp SQL", thuong.includes(`cong_xp(p_uid, ${M.xp}, 'gioi_thieu'`) && thuong.includes(`case when v_vip then ${M.xp} else ${M.xpSauTran} end, 'gioi_thieu'`) && than("get_my_referral_summary").includes(`then ${M.xp} else ${M.xpSauTran} end`));
ca("lời báo ghi đúng số", thuong.includes(`+${M.ngayVip} ngày VIP & +${M.xp} XP`) && thuong.includes(`+${M.xpSauTran} XP`));
ca("thưởng hỏng không làm hỏng lượt nộp", /exception when others then/.test(thuong));
ca("bốn nguồn học thật, nộp trắng không tính", (moi.match(/create trigger z_loi_moi /g) ?? []).length === 4 && /new\.score \* 10 >= new\.max \* 3/.test(moi) && />= 40\)/.test(moi) && /new\.tong >= 4 and new\.diem \* 10 >= new\.tong \* 3/.test(moi));
ca("XP mời ngoài trần", /not in \('moc_chuoi', 'gioi_thieu'\)/.test(than("_xp_da_nhan")));
for (const [b, m] of [["xp_so_cai_ly_do_check", ["hoan_thanh_bai", "doi_bai", "qua_man_lo_trinh", "diem_danh", "moc_chuoi", "tro_choi", "bai_nho", "doi_qua", "gioi_thieu"]], ["notifications_type_hop_le", ["announcement", "follow", "tro_choi_dau", "gioi_thieu"]]]) {
  const k = mig.flatMap(([, s]) => [...s.matchAll(new RegExp(`add constraint ${b}\\s+check \\(([^;]*)`, "g"))]).at(-1)?.[1] ?? "";
  ca(`${b} giữ đủ loại cũ và loại mới`, m.every((x) => k.includes(`'${x}'`)));
}
ca("VIP tặng dùng hạn mức gói 7 ngày, gói mua đi trước", /when 'GT_3N' then 'VIP_7D'/.test(than("_han_muc_ai")) && /\(goi is not distinct from 'GT_3N'\), \(goi is not distinct from 'VIP_7D'\)/.test(than("_goi_hien_tai")));

/* 4. Link và lời mời trên máy */
ca("tên người mời: chỉ nhận đúng dạng", tenNguoiMoi("@NgocAnh1") === "ngocanh1" && ["", null, "a", "<b>x</b>", "1abc", "a/../b", "é".repeat(5), "x".repeat(21)].every((x) => tenNguoiMoi(x) === null));
ca("luật tên khớp trang Tài khoản", doc("src/shared/identity.js").match(/DANG_USERNAME = "([^"]+)"/)?.[1] === doc("src/shared/moiBan.js").match(/DANG = \/(.+)\/;/)?.[1]);
ca("đọc ?ref=", nguoiMoiTuDiaChi("?a=1&ref=minh_anh") === "minh_anh" && nguoiMoiTuDiaChi("") === null);
ca("link mời khớp máy chủ", linkMoiBan("minh") === "https://www.fracile.vn/r/minh" && than("get_my_referral_summary").includes("'https://www.fracile.vn/r/'"));
const kho = new Map();
globalThis.localStorage = { getItem: (k) => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, String(v)), removeItem: (k) => kho.delete(k) };
const that = Date.now;
nhoNguoiMoi("minh");
Date.now = () => that() + (M.nhoNgay - 0.1) * 864e5; const con = nguoiMoi();
Date.now = () => that() + (M.nhoNgay + 0.1) * 864e5; const het = nguoiMoi();
Date.now = that;
ca("nhớ đúng 14 ngày", M.nhoNgay === 14 && con === "minh" && het === null);
let goi = 0; const may = (tra) => async (h, ts) => { goi++; ca("đúng hàm và tham số", h === "nhan_loi_moi" && "p_ref" in ts); return tra; };
await ghiNhanLoiMoi({ id: "u1" }, may({ error: { code: "PGRST202" } }));
ca("máy chủ chưa có 336 thì giữ lời mời", nguoiMoi() === "minh");
ca("nhận xong thì báo và quên", (await ghiNhanLoiMoi({ id: "u1" }, may({ data: { ok: true } })))?.ok === true && nguoiMoi() === null);
goi = 0; await ghiNhanLoiMoi({ id: "u1", user_metadata: { ref: "minh" } }, may({ data: { ok: false } })); await ghiNhanLoiMoi({ id: "u2" }, may({}));
ca("đã hỏi rồi hoặc không có lời mời thì không gọi mạng", goi === 0);

/* 5. Nối vào web */
const app = boJs(doc("src/App.jsx")), form = boJs(doc("src/screens/auth/EmailPasswordForm.jsx")), moiJsx = boJs(doc("src/screens/public/LoiMoiBan.jsx")), pl = boJs(doc("src/screens/public/TrangPhapLy.jsx"));
ca("có đường /r/ và /register, gọi khi có phiên", /path="\/r\/:username"/.test(app) && /path="\/register"/.test(app) && /ghiNhanLoiMoi\(sess\.user/.test(app));
ca("mã đi kèm lúc đăng ký email", /ref: nguoiMoi\(\)/.test(form));
ca("lời chào đủ ba tiếng", /Bạn được mời học tiếng Pháp cùng @\$\{ten\} trên FRACILE!/.test(moiJsx) && /vous invite/.test(moiJsx) && /invited you/.test(moiJsx));
ca("chính sách bảo mật và FAQ nói về lời mời, số lấy từ hằng số", /<strong>Mời bạn học:/.test(pl) && /được lưu 14 ngày/.test(pl) && /MOI_BAN\.xpSauTran/.test(pl));
ca("chuông có loại quà", /"gioi_thieu" \? "qua"/.test(doc("src/screens/student/Bell.jsx")) && /\bqua:/.test(doc("src/screens/student/NotificationDropdown.jsx")));
const hopMoi = boJs(doc("src/shared/MoiBanHoc.jsx")), bxh = boJs(doc("src/screens/dashboard/FollowingStreakWidget.jsx"));
ca("hộp Mời bạn đọc từ máy chủ, tách ba trường hợp: đang tải, hỏng, chưa có @username", /rpc\("get_my_referral_summary"\)/.test(doc("src/shared/xp.js")) && /d === null \? <Cho/.test(hopMoi) && /d\.ok === false \? <Hong/.test(hopMoi) && /d\.referral_url \?/.test(hopMoi));
ca("hộp Mời bạn: thưởng gắn với bài đầu tiên, số và trần lấy từ hằng số", /bài đầu tiên/.test(hopMoi) && /MOI_BAN\.ngayVip \* MOI_BAN\.tranBan/.test(hopMoi) && !/[+/] ?(3|30|100|150)\b/.test(hopMoi));
ca("dải mời ở chân bảng tuần", /tab === "tuan" && xepHang && \([\s\S]{0,120}setMoMoi\(true\)/.test(bxh) && /\+\$\{MOI_BAN\.ngayVip\} ngày VIP/.test(bxh));
console.log(`check:moiban: ${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);

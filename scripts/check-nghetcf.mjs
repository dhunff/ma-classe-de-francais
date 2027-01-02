/* Phần Nghe thi thử TCF phát liền một mạch, có đọc số câu (02/01/2027, chủ dự án). */
import fs from "node:fs";
let dat = 0, hong = 0;
const ca = (ten, ok) => { if (ok) dat++; else { hong++; console.log("  ✗ " + ten); } };
const doc = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n") : "");
const EM = doc("src/screens/exam/ExamMode.jsx"), BN = doc("src/screens/exam/BangNgheTcf.jsx"), MD = doc("scripts/nhap/tcf_doc_so_cau.mjs");

const cauTCF = EM.slice(EM.indexOf("const cauTCF ="), EM.indexOf("const luaChon", EM.indexOf("const cauTCF =")));
ca("câu TCF không còn nút nghe riêng", cauTCF.length > 0 && !/<AudioGioiHan/.test(cauTCF));
ca("phần Nghe TCF gắn một bộ phát chung", (EM.match(/<BangNgheTcf/g) ?? []).length === 1 && /section\.code === "CO"/.test(EM));
ca("không dùng giọng máy của trình duyệt", BN.length > 0 && !/docCau|docMay|speechSynthesis/.test(BN));
ca("lượt nghe vẫn do máy chủ đếm từng câu", /rpc\("exam_play_audio", \{ p_attempt: attemptId, p_question: id \}\)/.test(BN));
ca("không có thanh tua, không phát qua data:", !/controls/.test(BN) && !/data:audio/.test(BN));

if (fs.existsSync("src/shared/bangNgheTcf.js")) {
  const M = await import("../src/shared/bangNgheTcf.js");
  const DS = [1, 2, 3].map((n) => ({ id: "c" + n, audio: "a" + n, so: n }));
  const dung = (o = {}) => {
    const nk = [], p = {
      ds: DS, daPhat: new Set(), daXin: new Set(), nk, bao() {}, dung: () => false,
      tai: async (u) => u, taiSoCau: async (n) => "so" + n, xin: async (id) => { nk.push("xin " + id); return true; },
      phat: async (u) => { nk.push(u); }, nghi: async (ms) => { nk.push("nghi " + ms / 1000); }, ...o,
    };
    return p;
  };
  const N = M.GIAY_TRA_LOI;
  let p = dung(), kq = await M.chayBang(p);
  ca("đọc số câu → đoạn nghe → nghỉ, lần lượt mọi câu", kq.xong && p.nk.join("|") === [1, 2, 3].map((n) => `so${n}|xin c${n}|a${n}|nghi ${N}`).join("|"));
  p = dung({ daPhat: new Set(["c1"]) }); await M.chayBang(p);
  ca("tải lại trang: tiếp từ câu chưa phát", p.nk[0] === "so2" && !p.nk.includes("a1"));
  p = dung({ taiSoCau: async () => { throw new Error("404"); } }); kq = await M.chayBang(p);
  ca("thiếu tệp số câu vẫn phát đủ băng", kq.xong && ["a1", "a2", "a3"].every((a) => p.nk.includes(a)));
  let mat = true;
  p = dung({ tai: async (u) => { if (u === "a2" && mat) throw new Error("mạng"); return u; } }); kq = await M.chayBang(p);
  ca("tải hỏng thì dừng, KHÔNG trừ lượt", kq.loi === "mang" && kq.cau.id === "c2" && !p.nk.includes("xin c2"));
  mat = false; kq = await M.chayBang(p);
  ca("bấm nghe tiếp thì đi tiếp đúng câu đó", kq.xong && p.nk.filter((x) => x === "a1").length === 1 && p.nk.filter((x) => x === "a2").length === 1);
  let chan = true;
  p = dung(); const phatCu = p.phat; p.phat = async (u) => { if (u === "a1" && chan) throw new Error("chặn"); return phatCu(u); };
  kq = await M.chayBang(p); chan = false; const kq2 = await M.chayBang(p);
  ca("đã xin lượt mà chưa phát được thì không xin lần hai", kq.loi === "phat" && kq2.xong && p.nk.filter((x) => x === "xin c1").length === 1 && p.nk.includes("a1"));
  p = dung({ xin: async (id) => id !== "c2" }); kq = await M.chayBang(p);
  ca("câu đã hết lượt thì qua câu sau", kq.xong && !p.nk.includes("a2") && p.nk.includes("a3"));
  p = dung({ xin: async () => { throw new Error("mạng"); } }); kq = await M.chayBang(p);
  ca("không hỏi được máy chủ thì không phát", kq.loi === "mang" && !p.nk.includes("a1"));
  let roi = false;
  p = dung({ dung: () => roi }); p.nghi = async () => { roi = true; }; kq = await M.chayBang(p);
  ca("rời phần thi thì băng dừng", kq.dung && !p.nk.includes("a2"));
  /* Tổng tiếng đo 02/01/2027: 789 giây (39 câu), 538 giây (29 câu); tệp số câu tính 3 giây. */
  ca("cả băng vừa 35 và 25 phút, còn ít nhất 5 phút xem lại", 789 + 39 * (N + 3) <= 30 * 60 && 538 + 29 * (N + 3) <= 20 * 60);
  ca("tên tệp số câu hợp lệ với kho", /^[a-z0-9][a-z0-9-]{2,60}$/.test(M.tenTepSoCau(1)) && M.tenTepSoCau(39) === "tcf-question-39");
  ca("máy tạo tệp dùng đúng tên và đủ số câu", /tenTepSoCau\(/.test(MD) && /SO_CAU_TOI_DA/.test(MD));
  ca("đủ tệp số câu trong public", Array.from({ length: M.SO_CAU_TOI_DA }, (_, k) => `public/am-thanh/tcf/${M.tenTepSoCau(k + 1)}.mp3`).every((f) => fs.existsSync(f) && fs.statSync(f).size > 5000) && /"\/am-thanh\/tcf\/"/.test(BN));
} else ca("có shared/bangNgheTcf.js", false);

console.log(hong ? `${hong} ca hỏng, ${dat} đạt` : `${dat} ca đạt`);
process.exit(hong ? 1 : 0);

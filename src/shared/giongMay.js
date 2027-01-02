/* Cửa DUY NHẤT gọi giọng đọc của máy (02/01/2027, chủ dự án: « một số máy nói bằng giọng tiếng Anh »).
 *
 * Đặt u.lang = "fr-FR" chỉ là lời đề nghị: máy không có giọng Pháp thì trình duyệt đọc chữ Pháp bằng giọng
 * mặc định (Anh, Việt), học viên học sai phát âm. Nên: tìm được giọng Pháp mới đọc, không thì im.
 * Người dùng bấm loa (bam) mà máy không có giọng thì báo cho NhacGiongPhap.jsx hiện lời nhắc. */

const CHO_GIONG = 1200;   // danh sách giọng nạp chậm (Chrome): chờ tối đa chừng này
const may = () => { try { return window.speechSynthesis ?? null; } catch { return null; } };
const maCua = (v) => String(v.lang || "").replace("_", "-").toLowerCase();
const dsGiong = () => { try { return may()?.getVoices() ?? []; } catch { return []; } };

export const timGiong = (ma) => dsGiong().find((v) => maCua(v) === ma.toLowerCase()) ?? null;
const giongPhap = () => timGiong("fr-FR") ?? dsGiong().find((v) => /^fr(-|$)/.test(maCua(v))) ?? null;
export const coGiongPhap = () => !!giongPhap();
export const coGiong = (ma) => !!timGiong(ma);

/* Gọi f mỗi khi danh sách giọng đổi; trả về hàm gỡ. */
export function khiDoiGiong(f) {
  const s = may();
  if (!s?.addEventListener) return () => {};
  s.addEventListener("voiceschanged", f);
  return () => s.removeEventListener("voiceschanged", f);
}

const nguoiNghe = new Set();
export const nghePhanAnh = (f) => { nguoiNghe.add(f); return () => nguoiNghe.delete(f); };

const choDanhSach = () => new Promise((ok) => {
  let go = () => {};
  const xong = () => { clearTimeout(h); go(); ok(); };
  const h = setTimeout(xong, CHO_GIONG);
  go = khiDoiGiong(() => { if (dsGiong().length) xong(); });
});

let luot = 0;
let dangDoc = null;   // giữ tham chiếu: Chrome có lúc dọn mất câu đang đọc nên không báo đọc xong
export function dungMay() { luot++; try { may()?.cancel(); } catch { /* bỏ qua */ } }

/* Đọc và chờ đọc xong. Trả false khi máy không có giọng Pháp (không phát tiếng nào). */
export async function docMay(chu, { toc = 0.9, ma = "fr-FR", bam = false } = {}) {
  dungMay();
  const toi = luot;
  if (!chu) return true;
  // Có sẵn danh sách thì đọc ngay, không chờ: iPhone chỉ cho phát tiếng trong chính cú bấm.
  if (may() && !dsGiong().length) { await choDanhSach(); if (toi !== luot) return true; }
  const giong = timGiong(ma) ?? giongPhap();
  if (!giong) { if (bam) nguoiNghe.forEach((f) => f()); return false; }
  await new Promise((ok) => {
    // Có trình duyệt không báo đọc xong (tab nền): hết hạn thì tự đi tiếp.
    const h = setTimeout(ok, 2500 + chu.length * 110);
    const xong = () => { clearTimeout(h); ok(); };
    try {
      const u = new window.SpeechSynthesisUtterance(chu);
      u.voice = giong; u.lang = giong.lang.replace("_", "-"); u.rate = toc;
      u.onend = xong; u.onerror = xong;
      dangDoc = u;
      may().speak(dangDoc);
    } catch { xong(); }
  });
  return true;
}

coGiongPhap();   // hỏi sớm một lần để trình duyệt bắt đầu nạp danh sách giọng

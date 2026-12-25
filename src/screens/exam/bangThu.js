import { useEffect, useMemo, useRef } from "react";
import { luuBaiNoi, khoLuotNoi } from "../../shared/baiNoi.js";
import { dangGhi, duoiCua, doc64 } from "../practice/DoiDapGiamKhao.jsx";

/* BĂNG THU của phòng thi Nói (25/12): MỘT tệp cho cả bài, chỉ có tiếng thí sinh.
 *
 * Máy chấm và giáo viên đọc bản ghi MỚI NHẤT của bài (<exercise>-<mốc>), nên không thể ghi mỗi phần một
 * tệp rời: phần sau sẽ che phần trước. Ở đây một MediaRecorder chạy suốt, tạm dừng khi giám khảo nói, và
 * cuối mỗi phần tải lên bản CỘNG DỒN từ đầu bài. Tắt máy giữa chừng thì mất nhiều nhất một phần.
 *
 * Mỗi lượt lời gửi giám khảo còn được cất thành tệp riêng (`catLuot`), để chữa bài nghe lại từng câu. Tên tệp
 * có ngay, tệp tải lên ở phía sau; hỏng thì xếp hàng, `luu()` ở cuối phần và lúc nộp sẽ thử lại.
 *
 * `noi()` / `nghi()` bật tắt băng chung. `luot()` thu thêm một đoạn RIÊNG cho lượt lời gửi giám khảo AI. */
export function useBangThu({ examId, exerciseId, tat = false, luuTep = luuBaiNoi, khoLuot = khoLuotNoi }) {
  const r = useRef({ luong: null, may: null, manh: [], daLuu: 0, luot: null, dang: null, cho: [] });

  const bang = useMemo(() => {
    const x = r.current;
    const mo = async () => {
      if (x.luong?.active) return;
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Object.assign(new Error("KHONG_HO_TRO"), { name: "KhongHoTro" });
      const luong = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = dangGhi();
      const may = new MediaRecorder(luong, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: 32000 });
      x.luong = luong; x.may = may; x.manh = []; x.daLuu = 0;
      may.ondataavailable = (e) => { if (e.data?.size) x.manh.push(e.data); };
      may.start(1000);
      may.pause();
    };
    const luu = async () => {
      const may = x.may;
      if (!may || tat) return { ok: true, bo: true };
      if (may.state !== "inactive") {
        await new Promise((ok) => { const h = setTimeout(ok, 1500); may.addEventListener("dataavailable", () => { clearTimeout(h); ok(); }, { once: true }); try { may.requestData(); } catch { clearTimeout(h); ok(); } });
      }
      const blob = new Blob(x.manh, { type: may.mimeType });
      if (blob.size < 1000 || blob.size <= x.daLuu) return { ok: true, bo: true };
      const kq = await luuTep({ blob, examId, exerciseId });
      if (kq.ok) x.daLuu = blob.size;
      return kq;
    };
    const taiLuot = async () => {
      for (const c of [...x.cho]) if (await khoLuot.tai(c.ten, c.blob).catch(() => false)) x.cho = x.cho.filter((y) => y !== c);
      return !x.cho.length;
    };
    return {
      mo,
      catLuot: async ({ blob, duoi, attemptId, so }) => {
        if (tat || !blob) return null;
        const ten = await khoLuot.dat({ examId, attemptId, so, duoi }).catch(() => null);
        if (ten) { x.cho.push({ ten, blob }); x.dangLuot = (x.dangLuot ?? Promise.resolve()).then(taiLuot); }
        return ten;
      },
      luong: () => x.luong,
      noi: async () => { await mo(); if (x.may.state === "paused") x.may.resume(); },
      nghi: () => { if (x.may?.state === "recording") x.may.pause(); },
      /* Nối đuôi nhau: cuối phần và lúc nộp có thể gọi gần như cùng lúc. */
      luu: () => { x.dang = (x.dang ?? Promise.resolve()).catch(() => {}).then(async () => { const [kq] = await Promise.all([luu(), (x.dangLuot = (x.dangLuot ?? Promise.resolve()).then(taiLuot))]); return kq; }); return x.dang; },
      batLuot: async () => {
        await mo();
        const manh = [];
        const m = new MediaRecorder(x.luong, { mimeType: x.may.mimeType, audioBitsPerSecond: 32000 });
        m.ondataavailable = (e) => { if (e.data?.size) manh.push(e.data); };
        x.luot = { m, manh };
        m.start();
        if (x.may.state === "paused") x.may.resume();
      },
      /* → { audio (base64), duoi, blob } | null khi gần như không thu được gì. */
      thoiLuot: () => new Promise((ok) => {
        const l = x.luot; x.luot = null;
        if (x.may?.state === "recording") x.may.pause();
        if (!l || l.m.state === "inactive") { ok(null); return; }
        l.m.onstop = async () => { const b = new Blob(l.manh, { type: l.m.mimeType }); ok(b.size < 1000 ? null : { blob: b, audio: await doc64(b), duoi: duoiCua(l.m.mimeType) }); };
        l.m.stop();
      }),
      dong: () => {
        try { x.luot?.m.stop(); } catch { /* đã dừng */ }
        x.luong?.getTracks().forEach((t) => t.stop());
      },
    };
  }, [examId, exerciseId, tat]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Rời màn: gửi nốt bản cộng dồn rồi tắt micro (thiếu bước này thì đèn micro vẫn sáng). */
  useEffect(() => () => { bang.nghi(); bang.luu().catch(() => {}).finally(() => bang.dong()); }, [bang]);
  return bang;
}

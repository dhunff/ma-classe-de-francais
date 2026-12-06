import { useEffect, useRef } from "react";

/* Đo thời gian từng câu (06/12, Phần A, chỉ số H4 « trả lời vội »).
 *
 * Kết quả đi vào `answers.ms_spent` (migration 023): gradeRemote gửi `msSpent`,
 * Edge Function `grade` ghi theo từng câu. Trước 06/12 không màn nào gửi nên cột
 * này trống hoàn toàn (0/4 017 dòng, đo 06/12).
 *
 * QUY ƯỚC ĐO (các màn hiện NHIỀU câu cùng lúc, nên không có « câu đang mở »):
 *  · Câu « đang làm » là câu học sinh tương tác GẦN NHẤT (bấm, chạm, gõ, focus)
 *    bên trong phần tử mang `data-cau-id`.
 *  · Thời gian chỉ chạy khi tab ĐANG HIỂN THỊ (Page Visibility). Tab ẩn không cộng.
 *  · Thời gian trước lần tương tác đầu tiên (đọc đề, đọc văn bản) cộng cho câu
 *    ĐẦU TIÊN được chạm tới, không bỏ đi.
 *  · Mỗi câu kẹp 0 đến 30 phút: để tab mở qua đêm không thành « 8 tiếng một câu ».
 *  · Câu chưa từng được chạm thì không có số (máy chủ ghi null), KHÔNG ghi 0:
 *    0 nghĩa là « trả lời trong 0 ms », một nhận định sai.
 *
 * Phần tính toán là hàm thuần (`taoBoDem`) để `check:thoigian` kiểm được mà không cần DOM. */

export const TRAN_MOI_CAU_MS = 30 * 60 * 1000;

export function taoBoDem(dongHo, anLucDau = false) {
  const bayGio = typeof dongHo === "function" ? dongHo : () => Date.now();
  let dangLam = null;       // id câu đang làm
  let cho = 0;              // ms tích luỹ trước khi có câu nào được chạm
  let moc = bayGio();       // mốc của đoạn đang chạy
  let an = anLucDau;        // tab đang ẩn?
  const tong = new Map();

  const chot = () => {
    const t = bayGio();
    const d = an ? 0 : Math.max(0, t - moc);
    moc = t;
    if (!d) return;
    if (dangLam == null) cho += d;
    else tong.set(dangLam, (tong.get(dangLam) ?? 0) + d);
  };

  return {
    chon(id) {
      if (id == null || id === "") return;
      const ma = String(id);
      chot();
      if (dangLam == null && cho) { tong.set(ma, (tong.get(ma) ?? 0) + cho); cho = 0; }
      dangLam = ma;
    },
    an() { chot(); an = true; },
    hien() { chot(); an = false; },
    ketQua() {
      chot();
      const kq = {};
      for (const [id, ms] of tong) kq[id] = Math.min(TRAN_MOI_CAU_MS, Math.round(ms));
      return kq;
    },
    datLai() { dangLam = null; cho = 0; tong.clear(); moc = bayGio(); },
  };
}

/* Hook: gắn bộ đếm vào document. Trả về ref tới bộ đếm (gọi `.current.ketQua()`
 * lúc nộp, `.current.datLai()` khi sang phần/bài khác). Nghe ở document chứ không
 * ở một khung: màn thi portal phần thi ra body (#mcf-phong-thi). */
export function useDemThoiGianCau() {
  const boDem = useRef(null);
  if (!boDem.current) boDem.current = taoBoDem(undefined, typeof document !== "undefined" && document.hidden);
  useEffect(() => {
    const dem = boDem.current;
    const khiCham = (e) => {
      const el = e.target?.closest?.("[data-cau-id]");
      if (el) dem.chon(el.getAttribute("data-cau-id"));
    };
    const khiDoiTab = () => (document.hidden ? dem.an() : dem.hien());
    const loai = ["pointerdown", "keydown", "focusin", "input"];
    loai.forEach((l) => document.addEventListener(l, khiCham, true));
    document.addEventListener("visibilitychange", khiDoiTab);
    return () => {
      loai.forEach((l) => document.removeEventListener(l, khiCham, true));
      document.removeEventListener("visibilitychange", khiDoiTab);
    };
  }, []);
  return boDem;
}

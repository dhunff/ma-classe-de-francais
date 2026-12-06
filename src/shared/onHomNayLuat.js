/* Hằng số và luật xếp của « Ôn hôm nay » (Phần D chặng 2). File thuần, không import gì,
 * để check:onhomnay chạy thật được bằng node (shared/onHomNay.js kéo theo supabase). */

/* Số mục một phiên. 10 theo D1 của kế hoạch: đủ ngắn để làm xong trong vài phút, nên học sinh
 * bắt đầu được mỗi ngày. Câu « đã đúng từ lâu » (D1) không thêm riêng: SM-2 đưa chúng về đúng lúc
 * chúng đến hạn, thêm nữa là ôn sớm, trái L4. */
export const SO_MUC_PHIEN = 10;

/* Loại câu màn ôn dựng được; khớp _cau_on_duoc của migration 253. */
export const LOAI_CAU_ON = ["qcm", "fill", "conj"];

/* Bốn nút thẻ → kết quả gửi máy chủ (_q_tu_ket_qua: khong_nho 1, kho 3, dung 4, de 5). */
export const NUT_THE = ["khong_nho", "kho", "dung", "de"];

/* L7: chỉ xen kẽ những mục DỄ LẪN (cùng nhóm point_gram / kỹ năng nhỏ / cùng bài ngữ pháp): đặt
 * chúng cách nhau khi làm được. Thẻ từ vựng KHÔNG xen vào giữa (Brunmair và Richter 2019: từ ngữ
 * học khối tốt hơn), nên gom thành một khối ở cuối. Giữ thứ tự máy chủ (hạn sớm, ease thấp trước)
 * hết mức có thể: luôn lấy mục đầu tiên còn lại mà khác nhóm với mục vừa đặt. */
export function xepXenKe(ds) {
  const the = ds.filter((m) => m.loai === "the" || m.loai === "so_tu");
  const con = ds.filter((m) => m.loai !== "the" && m.loai !== "so_tu");
  const ra = [];
  while (con.length) {
    const truoc = ra[ra.length - 1]?.nhom;
    let i = con.findIndex((m) => m.nhom !== truoc);
    if (i < 0) i = 0;
    ra.push(con.splice(i, 1)[0]);
  }
  return [...ra, ...the];
}


/* Tiếng giám khảo máy chủ gửi về là chuỗi base64 (mp3). KHÔNG ghép thành địa chỉ `data:audio/…` cho thẻ audio:
 * CSP ở vercel.json (media-src 'self' blob: …) chặn `data:`, nên trang thật câm hẳn trong khi máy lập trình và
 * trang xem thử (không có CSP) vẫn nghe được. Từ 10/12/2026 tới 02/01/2027 giám khảo câm đúng vì lỗi này.
 * Dùng blob: địa chỉ này CSP cho phép. Nhớ gọi `bo()` khi phát xong để trả bộ nhớ. check:phongnoi canh. */
export function tiengTuB64(b64, kieu = "audio/mpeg") {
  const byte = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([byte], { type: kieu }));
  let con = true;
  return { url, bo: () => { if (con) { con = false; URL.revokeObjectURL(url); } } };
}

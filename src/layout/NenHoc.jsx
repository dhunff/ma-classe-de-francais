import React from "react";

/* Nền chuyển động sau nội dung (23/12, chủ dự án: « background hơi trống, cho animation nhẹ nhàng đằng sau »).
 * Nằm trong lớp `.mcf-nen-hoc` của AppLayout: ba quầng màu trôi chậm, chữ tiếng Pháp lơ lửng ở hai lề, một máy bay
 * giấy thỉnh thoảng bay ngang. Chỉ đổi transform / opacity nên trình duyệt tự ghép lớp, không vẽ lại trang.
 * Kiểu, nhịp, lúc nào dừng: base.css (`mcf-nen-…`). Chữ trang trí, không dịch, trình đọc màn hình bỏ qua.
 *
 * x, y: % của khung; co: cỡ chữ px; giay: một vòng; tre: lệch nhịp (âm để không khởi động cùng lúc). Nội dung trang
 * canh giữa nên chữ chỉ đặt ở hai lề; khung hẹp dưới 1400 px không còn lề thì chữ ẩn, điện thoại ẩn cả máy bay. */
const CHU = [
  { c: "é", x: 4, y: 20, co: 96, giay: 26, tre: -4, xoay: -10 },
  { c: "bonjour", x: 1.5, y: 45, co: 44, giay: 34, tre: -15, xoay: -8 },
  { c: "ç", x: 5.5, y: 62, co: 84, giay: 30, tre: -9, xoay: 8 },
  { c: "« »", x: 3, y: 80, co: 56, giay: 28, tre: -20, xoay: -4 },
  { c: "à", x: 93, y: 18, co: 84, giay: 29, tre: -12, xoay: 10 },
  { c: "merci", x: 90, y: 38, co: 46, giay: 36, tre: -6, xoay: 7 },
  { c: "œ", x: 93, y: 56, co: 88, giay: 27, tre: -18, xoay: -8 },
  { c: "salut", x: 91, y: 76, co: 42, giay: 32, tre: -2, xoay: -6 },
];

export default function NenHoc() {
  return (
    <>
      <span className="mcf-nen-quang mcf-nen-q1" />
      <span className="mcf-nen-quang mcf-nen-q2" />
      <span className="mcf-nen-quang mcf-nen-q3" />
      {CHU.map((x) => (
        <span key={x.c} lang="fr" className="mcf-nen-chu"
          style={{ left: `${x.x}%`, top: `${x.y}%`, fontSize: x.co, "--xoay": `${x.xoay}deg`, animationDuration: `${x.giay}s`, animationDelay: `${x.tre}s` }}>
          {x.c}
        </span>
      ))}
      <svg viewBox="0 0 48 40" className="mcf-nen-may-bay">
        <path d="M46 2 L2 18 L16 24 Z" opacity=".55" />
        <path d="M46 2 L16 24 L19 38 L25 28 L36 33 Z" />
      </svg>
    </>
  );
}

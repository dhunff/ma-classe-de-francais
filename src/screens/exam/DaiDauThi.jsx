import React from "react";
import { Leon } from "../../shared/leon.jsx";

/* Dải đầu trang của nhóm Thi thử (22/12, chủ dự án duyệt docs/prompt-nen-hoc-sinh-thi-thu.md): ba sảnh thi và
 * trang Kết quả thi dùng chung. Ngôn ngữ hình lấy từ hero trang chủ: lưới kẻ mờ, chữ Pháp có dấu trôi, mép sóng.
 *
 * MÀU VIẾT CỨNG CÓ CHỦ Ý (như STAT_GRADIENTS): mỗi kỳ thi một màu nhận diện, giống nhau ở bản sáng và tối. KHÔNG
 * dùng `primary` ở đây: bản tối token đó thành xanh nhạt, chữ trắng trên nó chỉ còn khoảng 2:1.
 *
 * Mép sóng cắt bằng mask (.mcf-song-truoc / .mcf-song-sau ở base.css), không phải tô đè màu nền: nền trang có lưới
 * và quầng màu, tô đè sẽ lộ một mảng phẳng.
 *
 * Chuyển động: 5 chữ trôi + Léon = 6, đúng trần. Giảm chuyển động thì base.css tắt mọi animation. */
const MAU = {
  delf: "from-blue-700 via-blue-600 to-indigo-600",
  tcf: "from-rose-800 via-red-700 to-rose-600",
  tcf_tp: "from-violet-800 via-purple-700 to-violet-600",
};
const CHIM = {
  delf: ["A1", "B2", "C1", "A2", "B1"],
  tcf: ["NCLC", "699"],
  tcf_tp: ["CECRL", "699"],
  ket_qua: ["/100", "/699"],
};
const VI_TRI_CHIM = ["right-[24%] top-1 text-7xl", "right-[3%] bottom-14 text-8xl", "left-[46%] bottom-10 text-6xl", "left-[30%] -top-3 text-6xl", "right-[42%] top-16 text-5xl"];
const CHU = [["é", "left-[4%] top-4", 9, 0], ["ê", "left-[40%] top-3", 12, -3], ["à", "right-[34%] bottom-16", 10, -6], ["ç", "right-[7%] top-24", 14, -2], ["« »", "left-[22%] bottom-14", 11, -8]];

export default function DaiDauThi({ kieu = "delf", cam = "co-len", tieuDe, moTa, nhan, phai, children }) {
  const mau = MAU[kieu] ?? MAU.delf;
  return (
    <header className="mcf-cau-vao relative text-white">
      <span aria-hidden className={`mcf-song-sau absolute inset-0 rounded-t-3xl bg-gradient-to-br opacity-40 ${mau}`} />
      <span aria-hidden className={`mcf-song-truoc pointer-events-none absolute inset-0 overflow-hidden rounded-t-3xl bg-gradient-to-br ${mau}`}>
        <span className="mcf-luoi-trang absolute inset-0" />
        {(CHIM[kieu] ?? CHIM.delf).map((c, i) => (
          <span key={i} className={`absolute font-extrabold leading-none tracking-tighter text-white/10 ${VI_TRI_CHIM[i]} ${i % 2 ? "max-sm:hidden" : ""}`}>{c}</span>
        ))}
        {CHU.map(([c, vt, giay, tre]) => (
          <span key={c} className={`mcf-chu-troi absolute text-3xl font-extrabold leading-none text-white/15 ${vt}`} style={{ animationDuration: `${giay}s`, animationDelay: `${tre}s` }}>{c}</span>
        ))}
      </span>
      <div className="relative flex min-h-[200px] items-center gap-4 px-5 pb-20 pt-5 max-sm:min-h-[170px] sm:px-8 sm:pb-24">
        <div className="min-w-0 flex-1">
          {nhan && <p className="m-0 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-white">{nhan}</p>}
          <h1 className="m-0 mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">{tieuDe}</h1>
          {moTa && <p className="m-0 mt-1.5 max-w-xl text-sm text-white">{moTa}</p>}
          {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2 self-start">
          {phai && <div className="flex items-center gap-2">{phai}</div>}
          <Leon cam={cam} size={136} className="mcf-leon-bay drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)] max-sm:!h-[84px] max-sm:!w-[84px]" />
        </div>
      </div>
    </header>
  );
}

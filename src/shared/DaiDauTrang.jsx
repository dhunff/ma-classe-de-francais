import React from "react";
import { Leon } from "./leon.jsx";

/* Dải đầu trang của khu học sinh và khu giáo viên (22/12; kiểu giáo viên mang tiền tố `gv_`, luôn `gon`). Ban đầu cho nhóm Thi thử (docs/prompt-nen-hoc-sinh-thi-thu.md), cùng ngày
 * chủ dự án: « thiết kế tương tự với các thẻ khác » nên mọi mục ở thanh bên dùng chung. Ngôn ngữ hình lấy từ hero
 * trang chủ: lưới kẻ mờ, chữ Pháp có dấu trôi, mép sóng. Trang mới thì thêm một `kieu` ở MAU và CHIM.
 *
 * MÀU VIẾT CỨNG CÓ CHỦ Ý (như STAT_GRADIENTS): mỗi mục một màu nhận diện, giống nhau ở bản sáng và tối. KHÔNG dùng
 * `primary` ở đây: bản tối token đó thành xanh nhạt, chữ trắng trên nó chỉ còn khoảng 2:1. Chọn bậc 600 đậm (đỏ, xanh
 * dương, tím) hoặc 700 trở lên (lục, lam ngọc) để chữ trắng đạt 4,5:1; check:exam đo mọi chặng màu.
 *
 * Mép sóng cắt bằng mask (.mcf-song-truoc / .mcf-song-sau ở base.css), không phải tô đè màu nền: nền trang có lưới
 * và quầng màu, tô đè sẽ lộ một mảng phẳng.
 *
 * `duoi`: nội dung trải hết bề ngang dưới tiêu đề (ô số liệu, dải nút). `khongDe`: khối kế tiếp KHÔNG trồi lên đè mép
 * sóng (mặc định có, nơi gọi đặt -mt-12). `gon`: bản thấp cho trang cần nội dung hiện ngay màn hình đầu (Luyện thi). Chuyển động: 5 chữ trôi + Léon = 6, đúng trần; giảm chuyển động thì đứng yên. */
const MAU = {
  delf: "from-blue-700 via-blue-600 to-indigo-600",
  tcf: "from-rose-800 via-red-700 to-rose-600",
  tcf_tp: "from-violet-800 via-purple-700 to-violet-600",
  ngu_phap: "from-rose-700 via-rose-600 to-pink-700",
  tu_vung: "from-emerald-800 via-emerald-700 to-teal-700",
  the_cua_toi: "from-teal-800 via-teal-700 to-cyan-700",
  bo_the: "from-indigo-700 via-indigo-600 to-violet-700",
  lo_trinh: "from-purple-800 via-purple-700 to-fuchsia-700",
  nghe_noi: "from-fuchsia-800 via-fuchsia-700 to-purple-700",
  luyen_thi: "from-indigo-700 via-blue-600 to-blue-700",
  tro_choi: "from-violet-700 via-indigo-600 to-blue-700",
  bai_giao: "from-blue-700 via-blue-600 to-indigo-700",
  tien_bo: "from-blue-700 via-indigo-600 to-violet-700",
  lich: "from-sky-800 via-sky-700 to-blue-700",
  tai_khoan: "from-indigo-800 via-blue-700 to-sky-700",
  tro_giup: "from-cyan-800 via-cyan-700 to-blue-700",
  trang_chu: "from-blue-700 via-blue-600 to-violet-700",
  on_tap: "from-rose-700 via-pink-700 to-violet-700",
  /* Chủ đề Giáo trình A1 (22/12): cùng tông với thẻ chủ đề trên bản đồ (CHU_DE_HINH), đậm hơn để chữ trắng đọc rõ. */
  gt_cd1: "from-sky-800 via-sky-700 to-blue-700",
  gt_cd2: "from-rose-700 via-rose-600 to-pink-700",
  gt_cd3: "from-amber-800 via-orange-700 to-orange-700",
  gt_cd4: "from-emerald-800 via-emerald-700 to-green-700",
  gt_cd5: "from-indigo-700 via-indigo-600 to-violet-700",
  gt_cd6: "from-teal-800 via-teal-700 to-cyan-700",
  gt_cd7: "from-fuchsia-800 via-fuchsia-700 to-purple-700",
  gt_cd8: "from-red-800 via-red-700 to-rose-700",
  gt_cd9: "from-cyan-800 via-cyan-700 to-sky-700",
  /* Cổng giáo viên đối tác (27/12): đúng ba chặng Royal Indigo của khung. */
  gv_cong: "from-blue-950 via-blue-900 to-blue-800",
  /* Trang giáo viên (22/12). */
  gv_chu: "from-blue-700 via-blue-600 to-violet-700",
  gv_bai: "from-indigo-700 via-blue-600 to-blue-700",
  gv_de: "from-blue-700 via-blue-600 to-indigo-600",
  gv_the: "from-emerald-800 via-emerald-700 to-teal-700",
  gv_neo: "from-teal-800 via-teal-700 to-cyan-700",
  gv_duyet: "from-violet-800 via-purple-700 to-violet-600",
  gv_hoc_sinh: "from-sky-800 via-sky-700 to-blue-700",
  gv_tin: "from-fuchsia-800 via-fuchsia-700 to-purple-700",
  gv_so_lieu: "from-blue-700 via-indigo-600 to-violet-700",
  gv_chan: "from-rose-800 via-red-700 to-rose-600",
};
const CHIM = {
  delf: ["A1", "B2", "C1", "A2", "B1"],
  tcf: ["NCLC", "699"],
  tcf_tp: ["CECRL", "699"],
  ket_qua: ["/100", "/699"],
  ngu_phap: ["être", "avoir", "que"],
  tu_vung: ["le", "la", "les"],
  the_cua_toi: ["mot", "carte"],
  bo_the: ["mot", "carte"],
  lo_trinh: ["A1", "B2", "B1"],
  nghe_noi: ["oui", "bonjour"],
  luyen_thi: ["DELF", "TCF"],
  tro_choi: ["jeu", "bravo"],
  bai_giao: ["B1", "devoir"],
  tien_bo: ["%", "bravo"],
  lich: ["lundi", "mardi"],
  tai_khoan: ["moi", "salut"],
  tro_giup: ["?", "FAQ"],
  trang_chu: ["bonjour", "ça va"],
  on_tap: ["encore", "oui"],
  gt_cd1: ["salut", "moi"],
  gt_cd2: ["papa", "âge"],
  gt_cd3: ["midi", "café"],
  gt_cd4: ["pain", "euro"],
  gt_cd5: ["rue", "bus"],
  gt_cd6: ["clé", "lit"],
  gt_cd7: ["foot", "ciné"],
  gt_cd8: ["robe", "aïe"],
  gt_cd9: ["train", "plage"],
  gv_cong: ["classe", "B2"],
  gv_chu: ["ça va", "oui"],
  gv_bai: ["B1", "A2"],
  gv_de: ["DELF", "TCF"],
  gv_the: ["mot", "carte"],
  gv_neo: ["ici", "mot"],
  gv_duyet: ["vu", "bien"],
  gv_hoc_sinh: ["A2", "moi"],
  gv_tin: ["salut", "info"],
  gv_so_lieu: ["%", "B1"],
  gv_chan: ["non", "!"],
};
const VI_TRI_CHIM = ["right-[24%] top-1 text-7xl", "right-[3%] bottom-14 text-8xl", "left-[46%] bottom-10 text-6xl", "left-[30%] -top-3 text-6xl", "right-[42%] top-16 text-5xl"];
const CHU = [["é", "left-[4%] top-4", 9, 0], ["ê", "left-[40%] top-3", 12, -3], ["à", "right-[34%] bottom-16", 10, -6], ["ç", "right-[7%] top-24", 14, -2], ["« »", "left-[22%] bottom-14", 11, -8]];

/* Nút đặt trong dải: phụ (nền tối mờ) và chính (nền trắng, chữ đậm cố định vì dải không đảo màu ở bản tối). */
export const NUT_DAI = "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-black/20 px-4 py-2 font-sans text-sm font-bold text-white transition-colors hover:bg-black/30 disabled:cursor-wait disabled:opacity-60";
export const NUT_DAI_CHINH = "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white px-5 py-2 font-sans text-sm font-extrabold text-slate-900 shadow-md transition-opacity hover:opacity-90";

export default function DaiDauTrang({ kieu = "delf", cam = "co-len", tieuDe, moTa, nhan, phai, duoi, khongDe = false, gon = false, children }) {
  const mau = MAU[kieu] ?? MAU.delf;
  return (
    <header className={`mcf-cau-vao relative text-white ${khongDe || gon ? "mb-5" : ""}`}>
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
      <div className={`relative px-5 pt-5 sm:px-8 ${gon ? "pb-10" : khongDe ? "pb-14" : "pb-20 sm:pb-24"}`}>
        <div className={`flex items-center gap-4 ${gon ? "" : "min-h-[90px] sm:min-h-[104px]"}`}>
          <div className="min-w-0 flex-1">
            {nhan && <p className="m-0 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-white">{nhan}</p>}
            <h1 className={`m-0 mt-1 text-2xl font-extrabold tracking-tight ${gon ? "" : "sm:text-4xl"}`}>{tieuDe}</h1>
            {moTa && <p className="m-0 mt-1.5 max-w-xl text-sm text-white">{moTa}</p>}
            {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2 self-start">
            {phai && <div className="flex items-center gap-2">{phai}</div>}
            {cam && <Leon cam={cam} size={gon ? 84 : phai ? 136 : 150} className="mcf-leon-bay drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)] max-sm:!h-[84px] max-sm:!w-[84px]" />}
          </div>
        </div>
        {duoi && <div className="mt-4">{duoi}</div>}
      </div>
    </header>
  );
}

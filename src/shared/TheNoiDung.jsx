import React from "react";
import { ChevronRight } from "lucide-react";

/* Kiểu thẻ chung khu học sinh (22/12, chủ dự án: « thiết kế lại luôn thẻ nội dung từng trang »), lấy từ thẻ
   đề ở Thi thử: nền trắng viền mảnh, ô màu ở góc trên trái, hình chìm ở góc dưới phải, vạch màu dài ra khi
   rê chuột kèm lời mời hành động. `isolate` để hình chìm (-z-10) nằm trên nền thẻ mà dưới chữ. */
export const THE_NEN = "relative isolate rounded-2xl border border-solid border-line bg-surface shadow-sm";
export const THE_BAM = `group ${THE_NEN} transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0`;

/* Hình chìm. `tren`: nằm góc trên phải, cho thẻ có ô nhập ở dưới. Tự cắt theo bo góc của thẻ, nên thẻ
   KHÔNG cần overflow-hidden (menu thả trong thẻ không bị cắt). */
export function HinhChim({ Icon, size = 104, tren = false }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${tren ? "" : "-z-10"}`}>
      <Icon size={size} strokeWidth={1.5} className={`absolute -right-5 -rotate-12 text-primary opacity-[0.08] ${tren ? "-top-6" : "-bottom-6"}`} />
    </span>
  );
}

/* Ô màu nhận dạng: chữ nhỏ trên, số hoặc biểu tượng dưới. `mau` là lớp gradient. */
export function OMau({ mau, nhan, Icon, children, className = "h-14 w-14" }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${mau} text-white shadow-md ${className}`}>
      {Icon ? <Icon size={24} /> : (
        <span className="text-center leading-none">
          {nhan && <span className="block text-[10px] font-extrabold uppercase tracking-[0.1em]">{nhan}</span>}
          <span className="mt-0.5 block text-2xl font-extrabold tabular-nums">{children}</span>
        </span>
      )}
    </span>
  );
}

/* Chân thẻ: vạch màu + lời mời. Đặt trong thẻ có `group`. */
export function ChanThe({ mau, children }) {
  return (
    <span className="mt-auto block pt-4">
      <span aria-hidden className={`block h-1 w-8 rounded-full bg-gradient-to-r transition-all duration-200 group-hover:w-14 motion-reduce:transition-none ${mau}`} />
      <span className="mt-2.5 inline-flex items-center gap-1 text-sm font-extrabold text-primary">{children} <ChevronRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
    </span>
  );
}

/* ── Mảnh thêm cho khu giáo viên (22/12, chủ dự án: « thiết kế lại luôn thẻ nội dung từng trang giáo viên đi ») ── */

/* Màu ô: bậc 600 trở lên để chữ trắng đọc rõ, cố định ở cả bản sáng và tối. */
export const MAU_CAP = {
  A1: "from-emerald-700 to-teal-700", A2: "from-sky-700 to-blue-600", B1: "from-indigo-600 to-violet-600",
  B2: "from-rose-600 to-pink-700", C1: "from-slate-600 to-slate-800", C2: "from-slate-700 to-indigo-900",
  TCF: "from-red-700 to-rose-700", TCF_TP: "from-violet-700 to-purple-800",
};
export const MAU_O = {
  xanh: "from-blue-600 to-indigo-700", luc: "from-emerald-700 to-teal-700", cam: "from-orange-700 to-amber-700",
  do: "from-red-600 to-rose-700", tim: "from-violet-600 to-purple-700", hong: "from-fuchsia-700 to-pink-700",
  troi: "from-sky-700 to-cyan-700", xam: "from-slate-500 to-slate-700",
};

/* Ô trình độ. Không có trình độ thì ô xám trống, không đoán hộ. */
export function OCap({ cap, className = "h-12 w-12" }) {
  return <OMau mau={MAU_CAP[cap] ?? MAU_O.xam} className={className}><span className="text-base">{String(cap ?? "").split("_")[0] || "·"}</span></OMau>;
}

/* Đầu một khối: ô biểu tượng + tên + mô tả, việc phụ (nút, ô tìm) nằm bên phải và tự xuống dòng. */
export function DauThe({ mau = MAU_O.xanh, Icon, tieuDe, moTa, children, className = "mb-4" }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <OMau mau={mau} Icon={Icon} className="h-10 w-10 [&>svg]:h-5 [&>svg]:w-5" />
      <div className="min-w-[160px] flex-1">
        <h2 className="m-0 text-base font-extrabold leading-snug text-ink">{tieuDe}</h2>
        {moTa && <p className="m-0 mt-0.5 text-xs leading-relaxed text-soft">{moTa}</p>}
      </div>
      {children}
    </div>
  );
}

/* Vạch màu ở mép trái: việc còn chờ giáo viên. Đặt trong THE_NEN / THE_BAM. */
export function VachCho({ mau = "from-amber-500 to-orange-600" }) {
  return <span aria-hidden className={`absolute bottom-4 left-0 top-4 w-1 rounded-r-full bg-gradient-to-b ${mau}`} />;
}

/* Chưa có gì để hiện: nói rõ lý do, không để một dòng chữ trơ. */
export function TheTrong({ Icon, tieuDe, children }) {
  return (
    <div className={`${THE_NEN} mt-5 px-6 py-10 text-center`}>
      <HinhChim Icon={Icon} />
      <OMau mau={MAU_O.xam} Icon={Icon} className="mx-auto h-12 w-12" />
      <p className="m-0 mt-3 text-sm font-extrabold text-ink">{tieuDe}</p>
      {children && <p className="mx-auto mb-0 mt-1 max-w-md text-sm leading-relaxed text-soft">{children}</p>}
    </div>
  );
}

/* Dải lọc: `muc` = [[mã, nhãn], …]. */
export function DaiLoc({ muc, chon, onChon }) {
  return (
    <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full border border-solid border-line bg-surface p-1 shadow-sm">
      {muc.map(([ma, nhan]) => (
        <button key={ma} type="button" onClick={() => onChon(ma)} aria-pressed={chon === ma}
          className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border-0 px-4 py-1.5 font-sans text-sm font-bold transition-colors ${chon === ma ? "bg-primary text-on-primary" : "bg-transparent text-soft hover:text-ink"}`}>{nhan}</button>
      ))}
    </div>
  );
}

/* Phương án trắc nghiệm để giáo viên đọc: ô chữ cái, đáp án đúng nền xanh. */
export function PhuongAnGV({ ds, dung }) {
  return (
    <ul lang="fr" className="m-0 mt-3 grid list-none gap-2 p-0 sm:grid-cols-2">
      {ds.map((o, j) => (
        <li key={j} className={`flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm leading-snug ${j === dung ? "bg-ok-soft font-bold text-ok" : "bg-surface2 text-ink"}`}>
          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md text-[11px] font-extrabold ${j === dung ? "bg-ok text-surface" : "bg-surface text-soft"}`}>{String.fromCharCode(65 + j)}</span>
          <span className="min-w-0">{o}</span>
        </li>
      ))}
    </ul>
  );
}

/* Lời học sinh gửi kèm: trích dẫn có vạch trái. */
export function LoiKem({ children, className = "" }) {
  return <p className={`m-0 whitespace-pre-wrap border-0 border-l-[3px] border-solid border-primary/40 pl-3 text-sm leading-relaxed text-ink ${className}`}>{children}</p>;
}

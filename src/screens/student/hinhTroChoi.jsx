import React from "react";

/* Hình và hiệu ứng của các trò chơi nhanh (23/12, đợt 2). Chỉ để trang trí: KHÔNG gọi hàm ngẫu nhiên có hạt giống.
 * Màu viết thẳng vì là tranh của thế giới từng trò, không đảo theo sáng / tối. */

const banhXe = (x, r, chay) => (
  <g key={x} className={chay ? "mcf-banh-xe" : ""}>
    <circle cx={x} cy="55" r={r} fill="#1f2937" stroke="#94a3b8" strokeWidth="2" />
    <path d={`M${x - r + 2} 55h${2 * r - 4}M${x} ${55 - r + 2}v${2 * r - 4}`} stroke="#94a3b8" strokeWidth="1.5" />
  </g>
);
/* Đầu tàu chạy sang TRÁI: toa đầu tiên móc ngay sau nó, nên câu vẫn đọc từ trái sang phải. */
export function DauTau({ chay }) {
  return (
    <svg aria-hidden viewBox="0 0 92 64" className="block h-16 w-[92px] shrink-0 overflow-visible">
      <g className={chay ? "mcf-khoi-tau" : ""} fill="#cbd5e1"><circle cx="21" cy="5" r="4" /><circle cx="29" cy="0" r="5.5" /><circle cx="40" cy="-3" r="4" /></g>
      <path d="M3 52l9-9v9z" fill="#475569" />
      <path d="M15 11h14l-3 5v10h-8V16z" fill="#1f2937" />
      <rect x="10" y="24" width="46" height="24" rx="9" fill="#e11d48" />
      <path d="M34 24q5-8 10 0" fill="#fbbf24" />
      <rect x="52" y="8" width="34" height="40" rx="3" fill="#be123c" />
      <rect x="48" y="4" width="42" height="6" rx="3" fill="#881337" />
      <rect x="57" y="13" width="24" height="22" rx="4" fill="#fef3c7" />
      <image href="/leon/dau.webp" x="57" y="13" width="24" height="24" />
      <path d="M57 35h24" stroke="#881337" strokeWidth="3" />
      <rect x="8" y="46" width="80" height="5" rx="2" fill="#fbbf24" />
      <circle cx="11" cy="33" r="4" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
      {banhXe(22, 8, chay)}{banhXe(43, 8, chay)}{banhXe(71, 8, chay)}
    </svg>
  );
}
export function BanhToa({ chay }) {
  return (
    <svg aria-hidden viewBox="0 0 60 16" preserveAspectRatio="xMidYMid meet" className="absolute -bottom-2.5 left-1/2 h-4 w-14 -translate-x-1/2 overflow-visible">
      {[10, 50].map((x) => <g key={x} className={chay ? "mcf-banh-xe" : ""}><circle cx={x} cy="8" r="6.5" fill="#1f2937" stroke="#94a3b8" strokeWidth="2" /><path d={`M${x - 5} 8h10M${x} 3v10`} stroke="#94a3b8" strokeWidth="1.5" /></g>)}
    </svg>
  );
}

/* Cuộn băng: quay khi có tiếng, ngừng tiếng thì đứng nguyên chỗ. */
export function CuonBang({ quay }) {
  return (
    <svg aria-hidden viewBox="0 0 60 60" className="mcf-cuon-bang block h-14 w-14 shrink-0" style={{ animationPlayState: quay ? "running" : "paused" }}>
      <circle cx="30" cy="30" r="27" fill="#2b1d14" stroke="#ffb347" strokeWidth="4" />
      {[0, 120, 240].map((g) => <circle key={g} cx="30" cy="15" r="6.5" fill="#ffb347" transform={`rotate(${g} 30 30)`} />)}
      <circle cx="30" cy="30" r="5" fill="#ffb347" />
    </svg>
  );
}
export const SongAm = () => <span aria-hidden className="flex h-5 items-end gap-[3px]">{[0, 1, 2, 3, 4].map((k) => <span key={k} className="mcf-song h-full w-[3px] rounded-full bg-current" style={{ animationDelay: `${k * -170}ms` }} />)}</span>;

/* Vườn chữ: bông thứ k, héo thì gục xuống và bạc màu. */
const CANH = ["#fb7185", "#fde68a", "#fbbf24", "#f9a8d4"];
export function HoaVuon({ k, heo }) {
  const c = heo ? "#8b7d6b" : CANH[k % 4];
  return (
    <svg aria-hidden viewBox="0 0 24 36" className="mcf-hoa-moc block h-9 w-6 overflow-visible">
      <g className="mcf-hoa-than" style={{ transform: heo ? "rotate(62deg) scaleY(.8)" : "none" }}>
        <path d="M12 36V14" stroke={heo ? "#6b5b45" : "#4ade80"} strokeWidth="2.5" /><path d="M12 27q7-1 8-7-7 0-8 7" fill={heo ? "#6b5b45" : "#22c55e"} />
        {[0, 72, 144, 216, 288].map((g) => <circle key={g} cx="12" cy="6" r="4" fill={c} transform={`rotate(${g} 12 11)`} />)}
        <circle cx="12" cy="11" r="3" fill={heo ? "#5b4a35" : "#fff7ed"} />
      </g>
    </svg>
  );
}
/* Giọt vỡ: tia nước (đúng, sai) hoặc bùn bắn (chạm đất). `mau`: màu của giọt vừa vỡ. */
export function TiaVo({ dat, mau }) {
  const goc = dat ? [200, 225, 250, 290, 315, 340] : [0, 45, 90, 135, 180, 225, 270, 315];
  return goc.map((g, i) => {
    const r = (dat ? 34 : 46) + (i % 3) * 9, a = (g * Math.PI) / 180;
    return <i key={g} aria-hidden className="mcf-tia-nuoc absolute left-0 top-0 h-2.5 w-2.5 rounded-full" style={{ background: dat ? "#7c5426" : mau, "--dx": `${Math.round(Math.cos(a) * r)}px`, "--dy": `${Math.round(Math.sin(a) * r)}px` }} />;
  });
}

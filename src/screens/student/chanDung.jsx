import React from "react";
import { hoSoMat } from "../../content/troChoi/chanDung.js";

/* Chân dung dùng chung của bốn trò dài, khung 64 × 64, vẽ theo khuôn nhân chứng của Phiên toà.
 * Dữ liệu từng người ở content/troChoi/chanDung.js. Màu viết thẳng vì là màu của hình vẽ
 * (da, tóc, vải), không đảo theo bản sáng, tối. Hình thuần trang trí: tên luôn in cạnh bên. */
const DA = { 1: ["#fcd9b6", "#eebd93"], 2: ["#e8b98f", "#d39d70"], 3: ["#c98f65", "#ad744c"], 4: ["#8f5b3a", "#75472b"] };
const MUC = "#1d0f17";

/* Tóc: phần nằm sau đầu rồi phần trùm lên trán. */
const TOC = {
  troc: [null, null],
  ngan: [null, "M15 26c0-14 9-18 17-18s17 4 17 18c-4-6-9-9-17-9s-13 3-17 9z"],
  re: [null, "M14 28c-1-15 8-21 18-21s19 6 18 21c-2-6-4-9-7-11-6 3-15 2-21-1-4 2-6 6-8 12z"],
  hoi: [null, "M15 31c-2-6-1-12 3-16 0 6-1 10-3 16zM49 31c2-6 1-12-3-16 0 6 1 10 3 16z"],
  roi: [null, "M14 27l1-9 4 1 1-7 6 3 4-8 5 6 6-4 1 7 6 0-1 6 3 5c-5-5-10-8-18-8s-13 3-18 8z"],
  vuot: [null, "M15 24c1-12 8-17 17-17s16 5 17 17c-2-4-5-8-9-9-7-1-15-1-19 3-2 2-5 4-6 6z"],
  xoan: ["M12 30a7 7 0 0 1 1-12 9 9 0 0 1 11-10 9 9 0 0 1 16 0 9 9 0 0 1 11 10 7 7 0 0 1 1 12c0 5-5 8-9 6H21c-4 2-9-1-9-6zM13 24a19 16 0 0 1 38 0z", "M16 24a6 6 0 0 1 7-9 7 7 0 0 1 10-2 7 7 0 0 1 9 3 6 6 0 0 1 6 8c-5-4-10-6-16-6s-12 2-16 6z"],
  bob: ["M12 26C12 12 20 6 32 6s20 6 20 20v12c0 4-6 5-8 2H20c-2 3-8 2-8-2z", "M16 25c1-10 8-14 16-14s15 4 16 14c-7-1-13-3-18-8-3 4-8 7-14 8z"],
  dai: ["M12 26C12 11 20 6 32 6s20 5 20 20v28c-4 3-9 2-11-1H23c-2 3-7 4-11 1z", "M15 27c0-11 8-16 17-16s17 5 17 16c-4-3-8-7-10-11-5 5-14 8-24 11z"],
  bui: ["M25 7a7 6 0 1 1 14 0 7 6 0 1 1-14 0z", "M15 26c0-13 8-18 17-18s17 5 17 18c-5-7-10-10-17-10s-12 3-17 10z"],
  duoi: ["M44 14c10 0 13 8 11 17-1 6-3 9-6 11 1-8-1-14-6-20z", "M15 26c0-13 8-18 17-18s17 5 17 18c-3-6-7-9-11-10-7 1-17 3-23 10z"],
};

const THAN = "M9 64c2-15 12-21 23-21s21 6 23 21z";
function Ao({ kieu, mau }) {
  const toi = <path d={THAN} fill="#000" opacity=".22" />;
  return (
    <>
      <path d={THAN} fill={mau} />
      {kieu === "tron" && <path d="M24 44q8 8 16 0" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="2" />}
      {kieu === "len" && <><rect x="24" y="39" width="16" height="8" rx="3" fill={mau} /><path d="M24 43h16" stroke="#000" strokeOpacity=".25" strokeWidth="1.5" /></>}
      {kieu === "somi" && <><path d="M32 50v14" stroke="#000" strokeOpacity=".3" strokeWidth="1.5" /><path d="M23 44l9 7 9-7-4-2H27z" fill="#fff" opacity=".9" /></>}
      {kieu === "soc" && <path d="M14 53h36M11 58h42M10 63h44" stroke="#fff" strokeWidth="2.4" />}
      {kieu === "vest" && <><path d="M24 43l8 17 8-17z" fill="#f8fafc" /><path d="M30.5 46h3l1.6 9-3.1 5-3.1-5z" fill="#b91c1c" /><path d="M24 43l-4 7 9 9M40 43l4 7-9 9" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="1.6" /></>}
      {kieu === "khoac" && <><path d="M26 43l6 21 6-21z" fill="#e5e7eb" /><path d="M26 43l-6 5 6 8M38 43l6 5-6 8" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="1.8" /></>}
      {kieu === "tap" && <><path d="M22 51h20l2 13H20z" fill="#f8fafc" /><path d="M24 44l-1 8M40 44l1 8" stroke="#f8fafc" strokeWidth="2.6" /></>}
      {kieu === "blouse" && <><path d="M26 43l6 13 6-13z" fill="#93c5fd" /><path d="M26 43l6 13v8M38 43l-6 13" fill="none" stroke="#94a3b8" strokeWidth="1.4" /></>}
      {kieu === "vay" && <><path d="M24 43q8 13 16 0z" fill="#fff" opacity=".28" /><path d="M23 45q9 10 18 0" fill="none" stroke="#f8fafc" strokeWidth="2" strokeDasharray="1 2.6" strokeLinecap="round" /></>}
      {kieu === "phuc" && <><path d="M24 43l8 8 8-8" fill="#f8fafc" /><path d="M31 47h2l1 9h-4z" fill="#0f172a" /><path d="M14 51l6-3M50 51l-6-3" stroke="#facc15" strokeWidth="2" /><circle cx="42" cy="56" r="2.4" fill="#facc15" /></>}
      {kieu === "toaAo" && <>{toi}<path d="M27 43h10l-2 14h-6z" fill="#f8fafc" /><path d="M29 47v9M32 47v10M35 47v9" stroke="#cbd5e1" strokeWidth=".9" /></>}
    </>
  );
}

const Mu = ({ loai, mau }) => (
  <g>
    {loai === "phot" && <><path d="M19 15c0-9 4-12 13-10 9-2 13 1 13 10z" fill={mau} /><path d="M19 12h26v4H19z" fill="#000" opacity=".35" /><ellipse cx="32" cy="16.5" rx="22" ry="3.6" fill={mau} /></>}
    {loai === "beret" && <><path d="M12 15C13 5 27 2 39 4c9 1 14 6 12 11-9 2-29 3-39 0z" fill={mau} /><path d="M33 4l1-3" stroke={mau} strokeWidth="2" strokeLinecap="round" /></>}
    {loai === "luoi" && <><path d="M15 18C15 8 22 4 32 4s17 4 17 14z" fill={mau} stroke="#000" strokeOpacity=".25" /><path d="M26 17h30c1 3-2 4-5 4H28z" fill={mau} stroke="#000" strokeOpacity=".3" /></>}
    {loai === "kepi" && <><path d="M16 17l1-10c9-4 21-4 30 0l1 10z" fill={mau} stroke="#000" strokeOpacity=".25" /><path d="M16 14h32v4H16z" fill="#facc15" /><path d="M15 18h34q-2 5-17 5t-17-5z" fill="#0b0f1a" /></>}
    {loai === "bep" && <><path d="M17 17v-5a7 7 0 0 1 5-11 11 7 0 0 1 20 0 7 7 0 0 1 5 11v5z" fill="#f8fafc" stroke="#cbd5e1" /><path d="M17 13h30v4H17z" fill="#e2e8f0" /></>}
  </g>
);

const VAT = {
  cho: <><path d="M12 64c1-14 9-20 20-20s19 6 20 20z" fill="#f8fafc" /><path d="M22 48q10 8 20 0" fill="none" stroke="#dc2626" strokeWidth="4" /><circle cx="32" cy="53" r="2.6" fill="#facc15" /><path d="M17 16c-8 0-10 10-7 19 5 1 8-3 9-9zM47 16c8 0 10 10 7 19-5 1-8-3-9-9z" fill="#d6d3d1" /><path d="M15 26c0-12 8-16 17-16s17 4 17 16c0 6-4 18-17 20-13-2-17-14-17-20z" fill="#fff" stroke="#d6d3d1" /><ellipse cx="32" cy="36" rx="8" ry="7" fill="#f1f5f9" /><path d="M28 32h8l-4 5z" fill="#1d0f17" /><path d="M32 37v3M27 40q5 4 10 0" fill="none" stroke="#1d0f17" strokeWidth="1.6" strokeLinecap="round" /><circle cx="25" cy="26" r="2.2" fill="#1d0f17" /><circle cx="39" cy="26" r="2.2" fill="#1d0f17" /></>,
  vuon: <><path d="M0 44h64v20H0z" fill="#65a30d" /><path d="M26 64c0-9 4-14 6-20 3 6 8 11 10 20z" fill="#fde68a" /><path d="M13 30h4v18h-4zM48 26h4v22h-4z" fill="#78350f" /><circle cx="15" cy="24" r="12" fill="#16a34a" /><circle cx="50" cy="20" r="13" fill="#15803d" /><path d="M20 54h14M20 51h14M22 54v5M32 54v5" stroke="#78350f" strokeWidth="2" /></>,
  quan: <><path d="M8 18h48v46H8z" fill="#fef3c7" /><path d="M6 12h52v12H6z" fill="#b91c1c" /><path d="M6 24q4.3 6 8.6 0t8.7 0 8.7 0 8.7 0 8.7 0 8.6 0z" fill="#f8fafc" stroke="#b91c1c" /><path d="M13 34h18v16H13z" fill="#7dd3fc" /><path d="M37 34h13v30H37z" fill="#78350f" /><path d="M16 42q5-5 10 0-5 5-10 0zM26 42l3-3v6z" fill="#0369a1" /></>,
  truong: <><path d="M6 30h52v34H6z" fill="#fde68a" /><path d="M2 32l30-14 30 14z" fill="#b45309" /><path d="M32 18V6h10l-3 3 3 3H32" fill="#1d4ed8" stroke="#1d4ed8" /><path d="M27 46h10v18H27z" fill="#78350f" /><path d="M11 40h10v9H11zM43 40h10v9H43z" fill="#7dd3fc" stroke="#fff" strokeWidth="1.5" /><circle cx="32" cy="27" r="3.5" fill="#f8fafc" /></>,
  bien: <><path d="M29 40h6v24h-6z" fill="#64748b" /><rect x="6" y="10" width="52" height="32" rx="5" fill="#1e3a8a" stroke="#f8fafc" strokeWidth="2" /><circle cx="20" cy="26" r="9" fill="#f8fafc" /><path d="M15.5 31v-9.5l4.5 5 4.5-5V31" fill="none" stroke="#1e3a8a" strokeWidth="2.4" strokeLinejoin="round" /><path d="M34 21h17M34 27h17M34 33h10" stroke="#f8fafc" strokeWidth="2.4" /></>,
};

/* cam: thuong | vui | lo (mắt tròn, đổ mồ hôi) | gian (đã bị lật tẩy). */
export const ChanDung = ({ ten, cam = "thuong", size = 64, className = "" }) => {
  const h = hoSoMat(ten);
  const khung = (con) => <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden data-chan-dung={ten} className={`block shrink-0 ${className}`}>{con}</svg>;
  if (h.vat) return khung(VAT[h.vat]);
  const [da, bong] = DA[h.da], [sau, truoc] = TOC[h.toc];
  const phu = Object.fromEntries(h.phu.map((x) => { const [k, v] = x.split(":"); return [k, v ?? true]; }));
  const mu = ["phot", "beret", "luoi", "kepi", "bep"].find((k) => phu[k]);
  return khung(<>
    {sau && <path d={sau} fill={h.mauToc} />}
    <path d="M27 38h10v9q-5 4-10 0z" fill={bong} />
    <Ao kieu={h.ao} mau={h.mauAo} />
    {phu.khan && <><path d="M20 42c6 5 18 5 24 0l1 6c-7 6-19 6-26 0z" fill={phu.khan} /><path d="M37 49l7-2 3 15h-7z" fill={phu.khan} stroke="#000" strokeOpacity=".2" /></>}
    {phu.noCo && <path d="M32 47l-7-3.5v8l7-3.5 7 4v-8.5z" fill={phu.noCo} stroke="#fff" strokeOpacity=".5" strokeWidth=".7" />}
    <circle cx="16.5" cy="29" r="3" fill={bong} /><circle cx="47.5" cy="29" r="3" fill={bong} />
    <circle cx="32" cy="27" r="16" fill={da} />
    {phu.rau && <path d="M17 31c1 11 8 15 15 15s14-4 15-15c-4 4-8 3-11 3h-8c-3 0-7 1-11-3z" fill={h.mauToc} opacity=".92" />}
    {truoc && <path d={truoc} fill={h.mauToc} />}
    {phu.tanNhang && <g fill="#c2703d"><circle cx="22" cy="32" r=".9" /><circle cx="25" cy="33.5" r=".9" /><circle cx="39" cy="33.5" r=".9" /><circle cx="42" cy="32" r=".9" /></g>}
    {phu.nep && <path d="M20 33q1.5 1.5 3.5 1M44 33q-1.5 1.5-3.5 1" fill="none" stroke={bong} strokeWidth="1.5" strokeLinecap="round" />}
    {cam === "lo"
      ? <g fill={MUC}><circle cx="26" cy="28" r="3" /><circle cx="38" cy="28" r="3" /></g>
      : cam === "vui" ? <path d="M22.5 28.5q3-3.5 6 0M35.5 28.5q3-3.5 6 0" fill="none" stroke={MUC} strokeWidth="2" strokeLinecap="round" />
        : <g fill={MUC}><circle cx="26" cy="28" r="2" /><circle cx="38" cy="28" r="2" /></g>}
    {cam === "gian" && <path d="M22 22.5l7 2.5M42 22.5l-7 2.5" stroke={MUC} strokeWidth="2" strokeLinecap="round" />}
    {phu.ria && <path d="M32 34c-3-2-7-1-9 2 4 1 7 1 9-.5 2 1.5 5 1.5 9 .5-2-3-6-4-9-2z" fill={h.mauToc} />}
    <path d={cam === "lo" ? "M30 39a2 2.4 0 1 1 4 0 2 2.4 0 1 1-4 0" : cam === "gian" ? "M28 40q4-3 8 0" : "M28 38q4 3 8 0"} fill={cam === "lo" ? MUC : "none"}
      stroke={phu.rau && cam !== "lo" ? "#f8fafc" : MUC} strokeWidth="1.8" strokeLinecap="round" />
    {phu.kinh && <g fill="#fff" fillOpacity=".25" stroke={h.da === 4 ? "#f8fafc" : MUC} strokeWidth="1.5"><circle cx="26" cy="28" r="5" /><circle cx="38" cy="28" r="5" /><path d="M31 28h2" /></g>}
    {phu.bongTai && <g fill={phu.bongTai} stroke="#000" strokeOpacity=".25" strokeWidth=".6"><circle cx="16" cy="34" r="2" /><circle cx="48" cy="34" r="2" /></g>}
    {mu && <Mu loai={mu} mau={phu[mu]} />}
    {phu.taiNghe && <><path d="M15 28C14 4 50 4 49 28" fill="none" stroke="#475569" strokeWidth="3" /><rect x="11" y="24" width="7" height="11" rx="3" fill="#475569" /><rect x="46" y="24" width="7" height="11" rx="3" fill="#475569" /></>}
    {phu.but && <path d="M48 24l8-9 2 2-8 9z" fill="#facc15" stroke="#000" strokeOpacity=".3" strokeWidth=".7" />}
    {phu.mayAnh && <><path d="M22 45l5 9M42 45l-5 9" stroke="#1f2937" strokeWidth="1.5" /><rect x="24" y="53" width="16" height="10" rx="2" fill="#1f2937" /><circle cx="32" cy="58" r="3.4" fill="#7dd3fc" /></>}
    {cam === "lo" && <path d="M50 21c2 3 3 5 1 6s-3-1-1-6z" fill="#7dd3fc" />}
  </>);
};

/* Ảnh hồ sơ: nền xám của giấy ảnh, chữ đóng dấu đè lên khi có `dau`. */
export const AnhHoSo = ({ ten, cam, cao = 80, dau }) => (
  <span className="relative grid place-items-end justify-center overflow-hidden bg-[#dbe1e8]" style={{ height: cao }}>
    <ChanDung ten={ten} cam={cam} size={cao - 4} />
    {dau && <span lang="fr" className="mcf-cd-dau absolute inset-x-1 top-1/2 rounded border-[3px] border-solid border-red-700 bg-white/85 text-center text-xs font-black uppercase text-red-700">{dau}</span>}
  </span>
);

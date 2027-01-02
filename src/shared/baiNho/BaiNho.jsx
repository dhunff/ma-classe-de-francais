import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, RotateCcw, Trophy, X } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../i18n.jsx";
import { baoXpDoi } from "../xp.js";
import { NutNghe, docDuoc } from "../docCau.jsx";
import { OMau, MAU_O, THE_NEN } from "../TheNoiDung.jsx";
import { NutChinh, NutPhu } from "./chung.jsx";
import { lapLuot, lapHoiLai, khoa, tron } from "./chonDang.js";
import { chuGhep } from "./phanTichBang.js";
import { coNhanGiong, docTatNoi } from "../../screens/student/noiTuVung.jsx";
import NoiCap from "./NoiCap.jsx";
import NgheChon from "./NgheChon.jsx";
import GhepChu from "./GhepChu.jsx";
import GoLai from "./GoLai.jsx";
import XepNhom from "./XepNhom.jsx";
import DienCau from "./DienCau.jsx";
import LatThe from "./LatThe.jsx";
import NoiTheo from "./NoiTheo.jsx";

/* Bài nhỏ sau mỗi nhóm từ (10/12; trước đó chỉ một dãy trắc nghiệm 4 phương án, chủ dự án: « đơn điệu,
 * khó nhớ »). Một lượt = chuỗi 4 đến 6 hoạt động khác dạng (lập ở chonDang.js), rồi « Nói theo » nếu có
 * micro, rồi hỏi lại từ sai bằng dạng khác. « Làm lại » lập lượt mới: đổi thứ tự và đổi dạng.
 *
 * XP giữ nguyên như trước: gọi `ghiBaiNho` MỘT lần khi xong cả lượt; p_dung = số từ đúng ngay từ đầu
 * (không sai ở hoạt động nào), p_tong = số từ của nhóm; `maNhom` băm nội dung tiếng Pháp của nhóm
 * (migration 277 chỉ cộng lần đầu mỗi mã). KHÔNG hiện điểm số: đúng hết thì khen, sai thì liệt kê từ. */

/* Mã nhóm cho XP (migration 277): băm nội dung tiếng Pháp của nhóm, nên cùng một nhóm ở đâu cũng một mã. */
export const maNhom = (nhom) => {
  let h = 5381;
  for (const ch of nhom.map((t) => t.phap).join("|")) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return `g-${h.toString(36)}-${nhom.length}`;
};
async function ghiBaiNho(nhom, dung) {
  try {
    const { data, error } = await supabase.rpc("ghi_bai_nho", { p_ma: maNhom(nhom), p_dung: dung, p_tong: nhom.length });
    if (error || !data?.ok) return 0;
    if (data.xp > 0) baoXpDoi();
    return data.xp;
  } catch { return 0; }
}

const DANG = { noi: NoiCap, lat: LatThe, nghe: NgheChon, doc: NgheChon, xep: XepNhom, dien: DienCau, ghep: GhepChu, go: GoLai, noiTheo: NoiTheo };

/* Khung toàn màn hình (23/12, chủ dự án: « phần làm bài làm full màn hình đi »). Portal ra body vì trang bài
   (ManDoc) cuộn và phóng chữ riêng; z-[80] nằm trên ManDoc (z-50 đến z-[70]). Esc = nút đóng. */
function KhungBaiNho({ phanTram, onThoat, children }) {
  const dong = useRef(onThoat);
  dong.current = onThoat;
  useEffect(() => {
    const truoc = document.activeElement;
    const phim = (e) => { if (e.key === "Escape") dong.current?.(); };
    window.addEventListener("keydown", phim);
    return () => { window.removeEventListener("keydown", phim); if (truoc?.isConnected) truoc.focus?.({ preventScroll: true }); };
  }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tr("Luyện tập", "Entraînement", "Practice")} className="fixed inset-0 z-[80] flex flex-col bg-bg font-sans text-ink">
      <header className="flex shrink-0 items-center gap-3 border-0 border-b border-solid border-line bg-surface px-4 py-3 sm:px-6">
        <button type="button" onClick={onThoat} aria-label={tr("Về bảng", "Retour au tableau", "Back to the table")} title={tr("Về bảng", "Retour au tableau", "Back to the table")}
          className="inline-grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink hover:bg-primary-soft hover:text-primary">
          <X size={20} />
        </button>
        <p className="m-0 shrink-0 text-sm font-extrabold text-ink">{tr("Luyện tập", "Entraînement", "Practice")}</p>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(phanTram)} aria-label={tr("Tiến độ luyện tập", "Progression", "Progress")}>
          <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${phanTram}%` }} />
        </div>
      </header>
      <div className="mcf-scroll flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 sm:px-8">
        <div className={`${THE_NEN} m-auto w-full max-w-4xl !rounded-3xl p-5 sm:p-8`}>{children}</div>
      </div>
    </div>, document.body);
}

export default function BaiNho({ nhom: nhomVao, tatCa: tatCaVao, nhanCot = { laNghia: true }, xep = null, onXong, nhanTiep, onThoat }) {
  const [lan, setLan] = useState(0);
  /* Giữ nguyên danh sách từ trong cả lượt: bảng cha có thể dựng lại mảng mới mỗi lần vẽ (mauCau), mà
     phương án nhiễu tính theo `nhom` thì không được xáo lại giữa chừng. */
  const nhom = useMemo(() => nhomVao, [lan]); // eslint-disable-line react-hooks/exhaustive-deps
  const tatCa = useMemo(() => tatCaVao, [lan]); // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(0);
  const [sai, setSai] = useState(() => new Map());        // khoa → { t, dang: Set }
  const [hoiLai, setHoiLai] = useState(null);
  const [xp, setXp] = useState(0);
  const [coNoi, setCoNoi] = useState(false);
  const tatCaDu = tatCa?.length ? tatCa : nhom;
  const ke = useMemo(() => lapLuot(nhom, { xep, lan, coNghe: nhom.every((t) => docDuoc(t.am)) }).filter((h) => h.tu.length), [lan]); // eslint-disable-line react-hooks/exhaustive-deps
  const tuNoi = useMemo(() => tron(nhom).sort((a, b) => (chuGhep(a) ? 0 : 1) - (chuGhep(b) ? 0 : 1)).slice(0, 2), [lan]); // eslint-disable-line react-hooks/exhaustive-deps

  /* « Nói theo » chỉ khi đã đăng nhập và có bộ nhận giọng; chốt trước khi tới cuối phần chính để
     không xô lệch thứ tự hoạt động. */
  const idxRef = useRef(0);
  idxRef.current = idx;
  useEffect(() => {
    if (!coNhanGiong() || docTatNoi()) return undefined;
    let con = true;
    supabase.auth.getSession().then(({ data }) => { if (con && data?.session && idxRef.current < ke.length - 1) setCoNoi(true); }).catch(() => {});
    return () => { con = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const chinh = coNoi ? [...ke, { dang: "noiTheo", tu: tuNoi }] : ke;
  const ds = hoiLai ? [...chinh, ...hoiLai] : chinh;
  const h = ds[idx];
  const xong = !!hoiLai && idx >= ds.length;

  /* Xong cả lượt: ghi lên máy chủ (cộng XP lần đầu mỗi nhóm; khách hay lỗi mạng thì thôi, không báo). */
  useEffect(() => {
    if (!xong) return undefined;
    let con = true;
    ghiBaiNho(nhom, nhom.filter((t) => !sai.has(khoa(t))).length).then((n) => { if (con) setXp(n); });
    return () => { con = false; };
  }, [xong, lan]); // eslint-disable-line react-hooks/exhaustive-deps

  const xongHoatDong = (tuSai) => {
    const moi = new Map(sai);
    for (const t of tuSai || []) {
      const k = khoa(t);
      const goc = nhom.find((x) => khoa(x) === k) || t;
      const cu = moi.get(k);
      moi.set(k, { t: goc, dang: new Set([...(cu?.dang || []), h.dang]) });
    }
    setSai(moi);
    const sau = idx + 1;
    if (!hoiLai && sau >= chinh.length) setHoiLai(lapHoiLai(moi, { coNghe: [...moi.values()].every((x) => docDuoc(x.t.am)) }));
    setIdx(sau);
  };
  const lamLai = () => { setLan((x) => x + 1); setIdx(0); setSai(new Map()); setHoiLai(null); setXp(0); };

  if (xong) {
    const dsSai = [...sai.values()].map((x) => x.t);
    return (
      <KhungBaiNho phanTram={100} onThoat={onThoat}><div className="text-center">
        <OMau mau={dsSai.length ? MAU_O.cam : MAU_O.luc} Icon={dsSai.length ? RotateCcw : Trophy} className="mx-auto mb-3 h-14 w-14" />
        <h2 className="m-0 text-xl font-extrabold text-ink">{dsSai.length ? tr("Gần được rồi! Ôn thêm mấy từ này nhé:", "Presque ! Révisez encore ces mots :", "Almost! Review these words:") : tr("Tuyệt vời, nhóm này bạn nhớ hết rồi!", "Bravo, vous connaissez tout ce groupe !", "Great, you know this whole group!")}</h2>
        {xp > 0 && <p className="m-0 mt-2 inline-flex items-center gap-1 rounded-full bg-warn-soft px-3 py-1 text-sm font-extrabold text-warn">+{xp} XP</p>}
        {dsSai.length > 0 && (
          <ul className="m-0 mx-auto mt-4 grid max-w-md list-none gap-2 p-0 text-left">
            {dsSai.map((t) => (
              <li key={khoa(t)} className="flex items-center gap-2 rounded-2xl bg-surface2 px-3.5 py-2.5 text-[15px]">
                <NutNghe cau={t.am} /><span lang="fr" className="font-bold text-ink">{t.phap}</span><span className="text-soft">: {t.nghia}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <NutPhu onClick={lamLai}><RotateCcw size={15} /> {tr("Làm lại", "Recommencer", "Try again")}</NutPhu>
          <NutChinh autoFocus onClick={onXong}>
            {nhanTiep} <ArrowRight size={15} />
          </NutChinh>
        </div>
      </div></KhungBaiNho>
    );
  }
  if (!h) return null;
  const Dang = DANG[h.dang];
  const tong = ds.length + (hoiLai ? 0 : 1);   // chưa biết phần hỏi lại thì chừa một đoạn để thanh không đầy sớm
  return (
    <KhungBaiNho phanTram={(idx / tong) * 100} onThoat={onThoat}>
      <Dang key={`${lan}-${idx}`} tu={h.tu} o={h.o} nhom={nhom} tatCa={tatCaDu} nhanCot={nhanCot} hoiLai={h.hoiLai}
        kieu={h.dang === "doc" ? "doc" : "nghe"} onXong={xongHoatDong} />
    </KhungBaiNho>
  );
}

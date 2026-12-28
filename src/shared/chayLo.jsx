import React, { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { tr } from "./i18n.jsx";

/* Chạy một việc trên nhiều mục cho /admin/* (28/12): TUẦN TỰ, có tiến độ và nút Dừng. Mỗi mục hỏng riêng, không kéo
   cả lô; 5 mục hỏng liền nhau thì dừng (mất mạng, hết phiên) thay vì gọi máy chủ vô ích. Rời trang cũng dừng.
   `chay(ds, lam, nhan)` → { xong: số mục được, loi: [{ muc, loi }], dung, conLai }. */
const HONG_LIEN_TIEP = 5;
export function useChayLo() {
  const [tienDo, setTienDo] = useState(null);
  const abortRef = useRef(false), dangRef = useRef(false);
  useEffect(() => () => { abortRef.current = true; }, []);
  const dung = useCallback(() => { abortRef.current = true; }, []);
  const chay = useCallback(async (ds, lam, nhan) => {
    if (dangRef.current || !ds.length) return null;
    dangRef.current = true; abortRef.current = false;
    const loi = [];
    let xong = 0, lien = 0, i = 0;
    setTienDo({ xong: 0, tong: ds.length, nhan });
    for (; i < ds.length && !abortRef.current && lien < HONG_LIEN_TIEP; i++) {
      try { await lam(ds[i]); xong += 1; lien = 0; }
      catch (e) { loi.push({ muc: ds[i], loi: String(e?.message || e) }); lien += 1; }
      setTienDo({ xong: i + 1, tong: ds.length, nhan });
    }
    dangRef.current = false; setTienDo(null);
    return { xong, loi, conLai: ds.length - i, dung: i < ds.length };
  }, []);
  return { tienDo, dangChay: !!tienDo, chay, dung };
}

/* Tập mục đang chọn. `ds` là các mục ĐƯỢC PHÉP chọn và đang lọc: đổi bộ lọc thì mục khuất không còn tính. */
export function useChonLo(ds, ma) {
  const [chon, setChon] = useState(() => new Set());
  const daChon = ds.filter((x) => chon.has(ma(x)));
  return {
    daChon, soChon: daChon.length, co: (x) => chon.has(ma(x)),
    doi: (x) => setChon((s) => { const m = new Set(s); if (!m.delete(ma(x))) m.add(ma(x)); return m; }),
    chonHet: () => setChon(new Set(ds.map(ma))),
    boChon: () => setChon(new Set()),
  };
}

export const NUT_LO = "inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-primary px-3 font-sans text-xs font-bold text-on-primary hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
export const NUT_LO_PHU = "inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-solid border-line bg-surface px-3 font-sans text-xs font-bold text-ink hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-50";

export function OChon({ checked, onChange, disabled, nhan, title }) {
  return <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} aria-label={nhan} title={title}
    className="m-0 h-4 w-4 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-40" />;
}

/* Tổng kết một lô: dải xanh nói đã làm được gì, kèm từng mục hỏng và lý do. `kq` = { chu, loi, conLai }, `ten(muc)`. */
export function DaiKetQua({ kq, ten, onDong }) {
  if (!kq) return null;
  return (
    <div role="status" className="mb-3 flex items-start gap-3 rounded-2xl bg-ok-soft px-4 py-3 text-sm text-ink">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-bold">{kq.chu}</p>
        {kq.conLai > 0 && <p className="m-0 mt-1 text-xs">{tr(`Đã dừng, còn ${kq.conLai} mục chưa chạy tới.`, `Arrêté : ${kq.conLai} restants non traités.`, `Stopped: ${kq.conLai} not processed.`)}</p>}
        {kq.loi?.length > 0 && (
          <div role="alert" className="mt-2 rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
            <p className="m-0 font-bold">{tr(`${kq.loi.length} mục chưa làm được:`, `${kq.loi.length} en échec :`, `${kq.loi.length} failed:`)}</p>
            <ul className="m-0 mt-1 list-none p-0">{kq.loi.slice(0, 5).map((x, i) => <li key={i} className="break-words">{ten(x.muc)}: {x.loi}</li>)}</ul>
            {kq.loi.length > 5 && <p className="m-0">…</p>}
          </div>
        )}
      </div>
      {onDong && <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-soft hover:text-ink"><X size={14} /></button>}
    </div>
  );
}

import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Plus, ShoppingBag, Snowflake, Star } from "lucide-react";
import { tr } from "../shared/i18n.jsx";
import { DA_TOI_DA, goiYMon, MON_XP, TRANG_TIEM_QUA } from "../shared/tiemQua.js";
import { HINH_MON, NutDoi, soXp, tenMon } from "../shared/MonQua.jsx";
import KhungAvatar from "../shared/KhungAvatar.jsx";

/* Ruột bảng ví XP bật ra từ nhãn XP ở thanh trên (26/12, Prompt XP-2/2).
   tq = get_xp_tong_quan (đã nhận hôm nay, tuần này, trần); vi = vi_xp_cua_toi. */
function Vach({ nhan, co, tran, mau, day }) {
  return (
    <div>
      <p className="m-0 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold text-ink">{nhan}</span>
        <span className="font-bold tabular-nums text-ink">{co} / {tran} XP</span>
      </p>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface2" role="progressbar" aria-label={nhan} aria-valuemin={0} aria-valuemax={tran} aria-valuenow={Math.min(co, tran)}>
        <div className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${mau}`} style={{ width: `${Math.min(100, (co / tran) * 100)}%` }} />
      </div>
      {co >= tran && <p className="m-0 mt-1 text-xs text-soft">{day}</p>}
    </div>
  );
}

function MonNhanh({ ma, vi, onDoi, doi }) {
  const Hinh = HINH_MON[ma], m = MON_XP[ma];
  const thieu = vi.spendable_xp < m.gia;
  return (
    <li className="py-2.5">
      <div className="flex items-center gap-3">
        {Hinh
          ? <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Hinh size={18} aria-hidden /></span>
          : <KhungAvatar khung={ma} size={36}><span className="grid h-9 w-9 place-items-center rounded-full bg-primary-soft text-primary"><Star size={16} aria-hidden /></span></KhungAvatar>}
        <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-ink">
          {m.nhom === "khung" ? tr(`Khung ${tenMon(ma)}`, `Cadre ${tenMon(ma)}`, `${tenMon(ma)} frame`) : tenMon(ma)}
          {thieu && <span className="block text-xs font-medium tabular-nums text-soft">{soXp(vi.spendable_xp)} / {soXp(m.gia)} XP</span>}
        </span>
        <NutDoi gon ma={ma} vi={vi} onDoi={onDoi} doi={doi} className="max-w-[55%]" />
      </div>
      {thieu && <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface2"><div className="h-full rounded-full bg-amber-500" style={{ width: `${(vi.spendable_xp / m.gia) * 100}%` }} /></div>}
    </li>
  );
}

export default function XpPopover({ soDu, tq, vi, onDoi, onDong, onThuLai, doi }) {
  const mon = vi ? goiYMon(vi) : [];
  return (
    <>
      <p className="m-0 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink">
        <Star size={24} className="shrink-0 text-amber-500" fill="currentColor" aria-hidden />
        <span><span className="tabular-nums">{soXp(vi?.spendable_xp ?? soDu)}</span> <span className="text-base font-bold">{tr("XP khả dụng", "XP disponibles", "XP to spend")}</span></span>
      </p>
      {vi && <p className="m-0 mt-0.5 text-sm text-soft">{tr(`Tổng tích luỹ xếp hạng: ${soXp(vi.lifetime_xp)} XP`, `Total pour le classement : ${soXp(vi.lifetime_xp)} XP`, `Total for ranking: ${soXp(vi.lifetime_xp)} XP`)}</p>}

      {tq && (
        <div className="mt-4 flex flex-col gap-3">
          <Vach nhan={tr("Hôm nay", "Aujourd'hui", "Today")} co={tq.hom_nay} tran={tq.tran_ngay} mau="bg-amber-500" day={tr("Đã đầy, mai kiếm tiếp nhé.", "Plein ! Suite demain.", "Full. Earn more tomorrow.")} />
          <Vach nhan={tr("Tuần này", "Cette semaine", "This week")} co={tq.tuan} tran={tq.tran_tuan} mau="bg-primary" day={tr("Đã đầy, thứ Hai bắt đầu lại.", "Plein ! Reprise lundi.", "Full. It resets on Monday.")} />
        </div>
      )}

      {vi === undefined && <div role="status" aria-label={tr("Đang tải", "Chargement", "Loading")} className="mt-4 h-32 animate-pulse rounded-2xl bg-surface2 motion-reduce:animate-none" />}
      {vi === null && (
        <p className="m-0 mt-4 text-sm text-soft">{tr("Chưa tải được quà đổi.", "Impossible de charger les cadeaux.", "Couldn't load the rewards.")}{" "}
          <button type="button" onClick={onThuLai} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-sm font-bold text-primary underline">{tr("Thử lại", "Réessayer", "Try again")}</button></p>
      )}
      {vi && (<>
        <div className="mt-4 flex items-center gap-2.5 rounded-2xl bg-primary-soft px-3.5 py-2.5">
          <Snowflake size={18} className="shrink-0 text-primary" aria-hidden />
          <p className="m-0 min-w-0 flex-1 text-sm font-semibold text-ink">{tr(`Đá Đóng Băng: ${vi.streak_freezes}/${DA_TOI_DA} viên`, `Pierres de gel : ${vi.streak_freezes}/${DA_TOI_DA}`, `Freeze Stones: ${vi.streak_freezes}/${DA_TOI_DA}`)}</p>
          {vi.streak_freezes < DA_TOI_DA && (
            <Link to={`${TRANG_TIEM_QUA}?muc=chuoi`} onClick={onDong} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-xs font-bold text-primary no-underline hover:underline"><Plus size={13} aria-hidden /> {tr("Nạp thêm", "Ajouter", "Add")}</Link>
          )}
        </div>
        {mon.length > 0 && (
          <section className="mt-4">
            <h2 className="m-0 text-sm font-extrabold text-ink">{tr("Đổi nhanh", "Échange rapide", "Quick redeem")}</h2>
            <ul className="m-0 mt-0.5 list-none divide-x-0 divide-y divide-solid divide-line p-0">
              {mon.map((ma) => <MonNhanh key={ma} ma={ma} vi={vi} onDoi={onDoi} doi={doi} />)}
            </ul>
          </section>
        )}
      </>)}

      <Link to={TRANG_TIEM_QUA} onClick={onDong} className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-extrabold text-on-primary no-underline transition-opacity hover:opacity-90">
        <ShoppingBag size={17} aria-hidden /> {tr("Mở Tiệm Quà Léon", "Ouvrir la boutique de Léon", "Open Léon's Gift Shop")} <ChevronRight size={16} aria-hidden />
      </Link>
    </>
  );
}

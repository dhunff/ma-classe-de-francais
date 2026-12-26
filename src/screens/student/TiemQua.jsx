import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Crown, Star } from "lucide-react";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import KhungAvatar from "../../shared/KhungAvatar.jsx";
import { Avatar } from "../../shared/avatars.jsx";
import { loadDanhTinh } from "../../shared/identity.js";
import { tr } from "../../shared/i18n.jsx";
import { deoQua, doiQua } from "../../shared/xp.js";
import { capBacXp, DA_TOI_DA, MON_XP, tenCapBac, tenDanhHieu, vuongMon } from "../../shared/tiemQua.js";
import { HINH_MON, NutDoi, soXp, tenMon, TuiDa, useViXp } from "../../shared/MonQua.jsx";

/* Tiệm Quà Léon (26/12, Prompt XP-2/2): nơi tiêu XP. Ba khu: chuỗi, vé luyện thêm, khung và danh hiệu.
   Giá và giới hạn ở shared/tiemQua.js, máy chủ quyết định (328). ?muc=chuoi|ve|khung cuộn thẳng tới khu đó.
   KHÔNG có mục đổi XP ra giảm giá hay ngày VIP. `thu` = { vi, avatar, doi, deo } chỉ để trang xem thử. */
const KHUNG = Object.keys(MON_XP).filter((m) => MON_XP[m].nhom === "khung");
const VE = ["EXTRA_PO_1", "EXTRA_PE_1", "UNLOCK_LESSON_1"];

function Khu({ id, tieuDe, moTa, children }) {
  return (
    <section id={`tq-${id}`} tabIndex={-1} aria-labelledby={`tq-${id}-td`} className="scroll-mt-4 pt-8 outline-none">
      <h2 id={`tq-${id}-td`} className="m-0 text-xl font-extrabold tracking-tight text-ink">{tieuDe}</h2>
      <p className="m-0 mt-1 max-w-2xl text-sm text-soft">{moTa}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const O_HINH = "grid h-12 w-12 shrink-0 place-items-center rounded-2xl";
const lyDoVuong = (v) => ({
  tui_day: tr("Túi đã đầy", "Réserve pleine", "Bag full"),
  het_luot_tuan: tr("Hết lượt tuần này, thứ Hai mở lại", "Limite atteinte, retour lundi", "Weekly limit reached, back on Monday"),
  het_luot_thang: tr("Tháng này đã dùng", "Déjà utilisé ce mois-ci", "Already used this month"),
  khong_co_chuoi_de_sua: tr("Chưa cần dùng", "Pas nécessaire pour l'instant", "Not needed right now"),
}[v]);

export default function TiemQua({ name = "", thu }) {
  const [vi, setVi, nap] = useViXp(thu?.vi);
  const [avatar, setAvatar] = useState(thu?.avatar ?? "");
  const [ten, setTen] = useState(name);
  const [bao, setBao] = useState("");
  const [thamSo] = useSearchParams();
  const muc = thamSo.get("muc");
  const [xem, setXem] = useState(null);         // khung đang xem trước
  const [loiDeo, setLoiDeo] = useState("");
  const doi = thu?.doi ?? doiQua;
  const deo = thu?.deo ?? deoQua;
  useEffect(() => { if (!thu) loadDanhTinh().then((d) => { if (d) { setAvatar(d.avatar || ""); setTen(d.display_name || d.name || name); } }).catch(() => {}); }, [thu, name]);

  const co = !!vi, daCuon = useRef(null);
  useEffect(() => {
    if (!co || !muc || daCuon.current === muc) return;
    daCuon.current = muc;
    const o = document.getElementById(`tq-${muc}`);
    o?.scrollIntoView({ block: "start" }); o?.focus({ preventScroll: true });
  }, [co, muc]);

  const xong = (moi, ma) => {
    if (moi) setVi(moi);
    setBao(MON_XP[ma].nhom === "khung" ? tr(`Đã mở ${tenMon(ma)}. Bấm « Trang bị » để dùng.`, `${tenMon(ma)} débloqué. Cliquez sur « Équiper ».`, `${tenMon(ma)} unlocked. Press "Equip" to use it.`)
      : tr(`Đã đổi: ${tenMon(ma)}.`, `Échangé : ${tenMon(ma)}.`, `Redeemed: ${tenMon(ma)}.`));
  };
  const trangBi = async (ma) => {
    setLoiDeo(""); setBao("");
    const a = await deo("khung", ma), b = a.ok ? await deo("danh_hieu", ma) : a;
    if (a.ok) setVi((v) => ({ ...v, khung: ma, ...(b.ok ? { danh_hieu: ma } : {}) }));
    if (!b.ok) setLoiDeo(tr("Chưa trang bị được. Kiểm tra mạng rồi thử lại.", "Impossible d'équiper. Vérifiez la connexion puis réessayez.", "Couldn't equip it. Check your connection and try again."));
  };

  const nut = (ma) => <NutDoi ma={ma} vi={vi} onDoi={xong} doi={doi} />;
  const conLai = (ma) => Math.max(0, MON_XP[ma].toiDa - (vi.da_mua?.[ma] ?? 0));
  const nutHayLyDo = (ma) => { const c = lyDoVuong(vuongMon(ma, vi)); return c ? <span className="text-sm font-bold text-soft">{c}</span> : nut(ma); };

  const mau = xem ?? vi?.khung ?? KHUNG.find((m) => !vi?.da_co?.includes(m)) ?? KHUNG[0];
  const moTaVe = {
    EXTRA_PO_1: tr("Dùng khi đã hết lượt thi Nói miễn phí của tuần.", "Utilisé après vos oraux gratuits de la semaine.", "Used once your free weekly speaking exams run out."),
    EXTRA_PE_1: tr("Dùng khi đã hết lượt chấm Viết miễn phí của tuần.", "Utilisé après vos corrections gratuites de la semaine.", "Used once your free weekly text markings run out."),
    UNLOCK_LESSON_1: tr("Mở vĩnh viễn một bài trả phí, hoặc thêm một lượt thi cả đề.", "Débloque définitivement un exercice payant, ou ajoute un examen complet.", "Unlocks one paid exercise for good, or adds one full exam."),
  };
  const veCo = vi ? { EXTRA_PO_1: vi.bonus_po_credits, EXTRA_PE_1: vi.bonus_pe_credits, UNLOCK_LESSON_1: vi.unlock_credits } : {};

  return (
    <div className="mx-auto max-w-6xl pb-16 pt-2">
      <DaiDauTrang kieu="tiem_qua" cam="chao" gon tieuDe={tr("Tiệm Quà Léon", "La boutique de Léon", "Léon's Gift Shop")}
        moTa={tr("Học chăm thì có quà. Đổi quà không làm giảm cấp XP hay thứ hạng của bạn.", "Vos efforts méritent un cadeau. Un échange ne fait baisser ni votre rang ni votre place.", "Hard work earns gifts. Spending never lowers your XP rank or your place.")}
        duoi={vi && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <p className="m-0 flex items-center gap-2 text-2xl font-extrabold"><Star size={22} className="text-amber-300" fill="currentColor" aria-hidden /><span className="tabular-nums">{soXp(vi.spendable_xp)}</span><span className="text-base font-bold">{tr("XP khả dụng", "XP disponibles", "XP to spend")}</span></p>
            <p className="m-0 text-sm font-semibold">{tr("Tổng tích luỹ", "Total", "Total earned")}: {soXp(vi.lifetime_xp)} XP, {tr("cấp XP", "rang XP", "XP rank")} {tenCapBac(capBacXp(vi.lifetime_xp))}</p>
          </div>
        )} />
      <p aria-live="polite" className={bao ? "m-0 rounded-2xl bg-ok-soft px-4 py-3 text-sm font-bold text-ok" : "sr-only"}>{bao}</p>

      {vi === undefined && <div role="status" aria-label={tr("Đang tải", "Chargement", "Loading")} className="mt-6 h-80 animate-pulse rounded-3xl bg-surface2 motion-reduce:animate-none" />}
      {vi === null && (
        <div className="mt-6 rounded-3xl border border-solid border-line bg-surface p-8 text-center">
          <p className="m-0 text-base font-bold text-ink">{tr("Chưa mở được tiệm. Kiểm tra mạng rồi thử lại.", "Boutique indisponible. Vérifiez la connexion puis réessayez.", "Couldn't open the shop. Check your connection and try again.")}</p>
          <button type="button" onClick={nap} className="mt-4 cursor-pointer rounded-full border-0 bg-primary px-5 py-2.5 font-sans text-sm font-bold text-on-primary">{tr("Thử lại", "Réessayer", "Try again")}</button>
        </div>
      )}

      {vi && (<>
        <Khu id="chuoi" tieuDe={tr("Giữ chuỗi ngày học", "Protéger la série", "Protect your streak")}
          moTa={tr("Lỡ một ngày thì một viên đá tự dùng để giữ chuỗi. Đá mua sau khi chuỗi đã đứt không cứu lại được, nên nạp trước.", "Un jour manqué utilise une pierre automatiquement. Une pierre achetée après coup ne sauve pas la série : prévoyez.", "A missed day uses one stone automatically. A stone bought after the break won't save it, so stock up first.")}>
          <div className="grid gap-4 md:grid-cols-2">
            <article className="flex flex-col gap-4 rounded-3xl bg-primary-soft p-5">
              <div className="flex items-start gap-3">
                <span className={`${O_HINH} bg-gradient-to-br from-sky-400 to-blue-600 text-white`}><HINH_MON.STREAK_FREEZE_1 size={24} aria-hidden /></span>
                <div className="min-w-0">
                  <h3 className="m-0 text-base font-extrabold text-ink">{tenMon("STREAK_FREEZE_1")}</h3>
                  <p className="m-0 mt-0.5 text-sm text-soft">{tr(`Trong túi: ${vi.streak_freezes}/${DA_TOI_DA} viên`, `En réserve : ${vi.streak_freezes}/${DA_TOI_DA}`, `In your bag: ${vi.streak_freezes}/${DA_TOI_DA}`)}</p>
                </div>
              </div>
              <TuiDa so={vi.streak_freezes} tong={DA_TOI_DA} o="h-12" />
              <div className="mt-auto flex min-h-9 items-center justify-end">{nutHayLyDo("STREAK_FREEZE_1")}</div>
            </article>
            <article className={`flex flex-col gap-4 rounded-3xl border border-solid p-5 ${vi.sua_chuoi ? "border-danger bg-danger-soft" : "border-line bg-surface"}`}>
              <div className="flex items-start gap-3">
                <span className={`${O_HINH} ${vi.sua_chuoi ? "bg-gradient-to-br from-rose-500 to-red-600 text-white" : "bg-surface2 text-soft"}`}><HINH_MON.STREAK_REPAIR_24H size={24} aria-hidden /></span>
                <div className="min-w-0">
                  <h3 className="m-0 text-base font-extrabold text-ink">{tenMon("STREAK_REPAIR_24H")}</h3>
                  <p className="m-0 mt-0.5 text-sm text-soft">{tr(`${MON_XP.STREAK_REPAIR_24H.gia} XP, mỗi tháng một lần`, `${MON_XP.STREAK_REPAIR_24H.gia} XP, une fois par mois`, `${MON_XP.STREAK_REPAIR_24H.gia} XP, once a month`)}</p>
                </div>
              </div>
              <p className="m-0 text-sm text-ink">{vi.sua_chuoi
                ? tr(`Chuỗi ${vi.sua_chuoi.dai} ngày của bạn vừa đứt. Khôi phục được tới hết hôm nay.`, `Votre série de ${vi.sua_chuoi.dai} jours vient de se casser. Réparable jusqu'à ce soir minuit.`, `Your ${vi.sua_chuoi.dai}-day streak just broke. You can repair it until midnight tonight.`)
                : tr("Khi một chuỗi từ 5 ngày bị đứt, bạn có 24 giờ để nối lại ở đây.", "Si une série d'au moins 5 jours se casse, vous avez 24 heures pour la réparer ici.", "If a streak of 5 days or more breaks, you have 24 hours to repair it here.")}</p>
              <div className="mt-auto flex min-h-9 items-center justify-end">{nutHayLyDo("STREAK_REPAIR_24H")}</div>
            </article>
          </div>
        </Khu>

        <Khu id="ve" tieuDe={tr("Vé luyện thêm", "Tickets d'entraînement", "Extra practice tickets")}
          moTa={vi.vip ? tr("Gói VIP của bạn đã mở sẵn các mục này, không cần đổi XP.", "Votre VIP inclut déjà tout ceci, gardez vos XP.", "Your VIP plan already includes these, so keep your XP.")
            : tr("Dành cho tài khoản miễn phí. Vé không hết hạn. Số lượt đổi tính lại mỗi thứ Hai.", "Pour les comptes gratuits. Les tickets n'expirent pas. Les limites repartent chaque lundi.", "For free accounts. Tickets never expire. Limits reset every Monday.")}>
          <ul className="m-0 list-none divide-x-0 divide-y divide-solid divide-line overflow-hidden rounded-3xl border border-solid border-line bg-surface p-0">
            {VE.map((ma) => {
              const Hinh = HINH_MON[ma];
              return (
                <li key={ma} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
                  <span className={`${O_HINH} ${vi.vip ? "bg-surface2 text-soft" : "bg-primary-soft text-primary"}`}><Hinh size={22} aria-hidden /></span>
                  <div className="min-w-0 flex-1 basis-48">
                    <h3 className={`m-0 text-base font-extrabold ${vi.vip ? "text-soft" : "text-ink"}`}>{tenMon(ma)}</h3>
                    <p className="m-0 mt-0.5 text-sm text-soft">{moTaVe[ma]}</p>
                    {!vi.vip && (
                      <p className="m-0 mt-1 text-xs font-bold text-ink">
                        {tr(`Còn đổi được ${conLai(ma)}/${MON_XP[ma].toiDa} lần tuần này`, `Encore ${conLai(ma)}/${MON_XP[ma].toiDa} cette semaine`, `${conLai(ma)}/${MON_XP[ma].toiDa} left this week`)}
                        {veCo[ma] > 0 && <span className="text-ok">{tr(`, đang có ${veCo[ma]} vé`, `, ${veCo[ma]} en réserve`, `, ${veCo[ma]} in hand`)}</span>}
                      </p>
                    )}
                  </div>
                  <div className="ml-auto">{vi.vip
                    ? <span className="inline-flex items-center gap-1.5 rounded-full bg-warn-soft px-3 py-1.5 text-xs font-extrabold text-warn"><Crown size={14} aria-hidden /> {tr("VIP đã mở sẵn", "Inclus dans le VIP", "Included with VIP")}</span>
                    : nutHayLyDo(ma)}</div>
                </li>
              );
            })}
          </ul>
        </Khu>

        <Khu id="khung" tieuDe={tr("Khung ảnh và danh hiệu", "Cadres et titres", "Frames and titles")}
          moTa={tr("Đổi một lần, giữ mãi. Bạn bè thấy khung và danh hiệu của bạn trên bảng xếp hạng.", "Un seul échange, pour toujours. Vos amis les voient au classement.", "Redeem once, keep forever. Friends see them on the leaderboard.")}>
          <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <div className="flex flex-col items-center justify-center rounded-3xl bg-primary-soft px-5 py-7 text-center">
              <KhungAvatar khung={mau} size={112}><Avatar khoa={avatar} ten={ten} size={112} dungYen /></KhungAvatar>
              <p className="m-0 mt-5 max-w-full truncate text-lg font-extrabold text-ink">{ten}</p>
              <p className="m-0 text-sm font-bold text-primary">{tenDanhHieu(mau)}</p>
              <p className="m-0 mt-3 text-xs text-soft">{vi.khung === mau && vi.danh_hieu === mau ? tr("Bạn đang dùng khung này", "Vous portez ce cadre", "You're wearing this frame") : tr("Xem trước trên ảnh của bạn", "Aperçu sur votre photo", "Preview on your avatar")}</p>
            </div>
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
              {KHUNG.map((ma) => {
                const coRoi = vi.da_co?.includes(ma), dang = vi.khung === ma && vi.danh_hieu === ma, chon = ma === mau;
                return (
                  <li key={ma} className={`flex flex-col gap-3 rounded-3xl border border-solid bg-surface p-4 transition-colors ${chon ? "border-primary" : "border-line"}`}>
                    <button type="button" aria-pressed={chon} onClick={() => setXem(ma)} className="flex w-full cursor-pointer items-center gap-4 rounded-2xl border-0 bg-transparent p-1 text-left font-sans">
                      <KhungAvatar khung={ma} size={56}><Avatar khoa={avatar} ten={ten} size={56} dungYen /></KhungAvatar>
                      <span className="min-w-0">
                        <span lang="fr" className="block text-base font-extrabold leading-tight text-ink">{tenDanhHieu(ma)}</span>
                        <span className="mt-1 block text-sm font-semibold tabular-nums text-soft">{coRoi ? tr("Đã mở", "Débloqué", "Unlocked") : `${soXp(MON_XP[ma].gia)} XP`}</span>
                      </span>
                    </button>
                    <div className="mt-auto flex min-h-9 items-center justify-end">
                      {!coRoi ? nut(ma)
                        : dang ? <span className="rounded-full bg-ok-soft px-4 py-2 text-sm font-bold text-ok">{tr("Đang dùng", "Équipé", "In use")}</span>
                          : <button type="button" onClick={() => { setXem(ma); trangBi(ma); }} className="cursor-pointer rounded-full border border-solid border-primary bg-surface px-4 py-2 font-sans text-sm font-bold text-primary transition-colors hover:bg-primary-soft">{tr("Trang bị", "Équiper", "Equip")}</button>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          {loiDeo && <p role="alert" className="m-0 mt-3 text-sm font-semibold text-danger">{loiDeo}</p>}
          {vi.da_co?.length > 0 && <p className="m-0 mt-3 text-sm text-soft">{tr("Muốn tháo khung, hoặc dùng khung này với danh hiệu khác thì vào trang Tài khoản.", "Pour retirer un cadre ou l'associer à un autre titre, allez dans Mon compte.", "To remove a frame or pair it with another title, go to your Account page.")}</p>}
        </Khu>
      </>)}
    </div>
  );
}

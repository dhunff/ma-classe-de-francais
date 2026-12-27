import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, ChevronDown, Crown, Gift, HeartPulse, Mic, PenLine, FileText, Palette, Snowflake, Sparkles, Star, Ticket } from "lucide-react";
import KhungAvatar, { VienDanhHieu } from "../../shared/KhungAvatar.jsx";
import { Avatar } from "../../shared/avatars.jsx";
import { Leon } from "../../shared/leon.jsx";
import NutKhoe from "../../shared/NutKhoe.jsx";
import { loadDanhTinh } from "../../shared/identity.js";
import { tr } from "../../shared/i18n.jsx";
import { deoQua, docXpTongQuan, doiQua, SU_KIEN_XP } from "../../shared/xp.js";
import { capBacXp, DA_TOI_DA, MON_XP, tenCapBac, vuongMon } from "../../shared/tiemQua.js";
import { NutDoi, soXp, tenMon, useViXp } from "../../shared/MonQua.jsx";

/* Tiệm Quà Léon (26/12, làm lại cùng ngày): nơi tiêu XP. Ba khu cùng một kiểu thẻ: chuỗi, khung và danh hiệu, vé.
   Giá và giới hạn ở shared/tiemQua.js, máy chủ quyết định (328). ?muc=chuoi|ve|khung cuộn thẳng tới khu đó.
   VIP thấy khung trước, vé thu gọn xuống cuối. Trang chỉ có MỘT Léon, ở dải đầu (LeonTheoTrang bỏ qua trang này).
   KHÔNG có mục đổi XP ra giảm giá hay ngày VIP. `thu` = { vi, tq, avatar, doi, deo } chỉ để trang xem thử. */
const KHUNG = Object.keys(MON_XP).filter((m) => MON_XP[m].nhom === "khung");
const VE = [["EXTRA_PO_1", Mic, "from-violet-500 to-purple-700"], ["EXTRA_PE_1", PenLine, "from-orange-400 to-orange-600"], ["UNLOCK_LESSON_1", FileText, "from-sky-500 to-blue-700"]];

const THE = "rounded-3xl border border-solid border-line bg-surface shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-200";
const THE_RE = `${THE} hover:border-primary/35 hover:shadow-[0_10px_28px_rgba(37,99,235,0.08)]`;
const O_HINH = "grid h-12 w-12 shrink-0 place-items-center rounded-2xl";
const VIEN = "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold tabular-nums";
const NUT_PHU = "inline-flex cursor-pointer items-center justify-center rounded-full border border-solid border-primary bg-surface px-5 py-2.5 font-sans text-sm font-bold text-primary transition-colors hover:bg-primary-soft";

function Khu({ id, tieuDe, moTa, children }) {
  return (
    <section id={`tq-${id}`} tabIndex={-1} aria-labelledby={`tq-${id}-td`} className="scroll-mt-4 pt-9 outline-none">
      <h2 id={`tq-${id}-td`} className="m-0 text-xl font-extrabold tracking-tight text-ink">{tieuDe}</h2>
      {moTa && <p className="m-0 mt-1 max-w-2xl text-sm text-soft">{moTa}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const lyDoVuong = (v) => ({
  tui_day: tr(`Đã đầy túi ${DA_TOI_DA}/${DA_TOI_DA}`, `Réserve pleine ${DA_TOI_DA}/${DA_TOI_DA}`, `Bag full ${DA_TOI_DA}/${DA_TOI_DA}`),
  het_luot_tuan: tr("Hết lượt, thứ Hai mở lại", "Limite atteinte, retour lundi", "Limit reached, back on Monday"),
  het_luot_thang: tr("Tháng này đã dùng", "Déjà utilisé ce mois-ci", "Already used this month"),
}[v]);

/* Hạn mức kiếm XP trong dải đầu: chữ trắng trên kính tối. */
const VachKinh = ({ nhan, co, tran, mau }) => (
  <div className="min-w-0 flex-1">
    <p className="m-0 whitespace-nowrap text-xs font-semibold tabular-nums text-white">{nhan} {soXp(co)}/{soXp(tran)} XP</p>
    <div aria-hidden className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/20"><div className={`h-full rounded-full ${mau}`} style={{ width: `${Math.min(100, (co / tran) * 100)}%` }} /></div>
  </div>
);

function DaiDau({ vi, tq }) {
  return (
    <header className="mcf-cau-vao relative text-white">
      <span aria-hidden className="mcf-song-sau absolute inset-0 rounded-t-3xl bg-gradient-to-br from-blue-900 via-blue-600 to-indigo-700 opacity-40" />
      <span aria-hidden className="mcf-song-truoc pointer-events-none absolute inset-0 overflow-hidden rounded-t-3xl bg-gradient-to-br from-blue-900 via-blue-600 to-indigo-700">
        <span className="mcf-luoi-trang absolute inset-0" />
        <span lang="fr" className="absolute bottom-6 right-[3%] whitespace-nowrap text-6xl font-extrabold leading-none tracking-tighter text-white/[0.06] max-sm:hidden">boutique · cadeau</span>
      </span>
      <div className="relative flex items-start justify-between gap-4 px-5 pb-16 pt-6 sm:px-8 sm:pt-8 lg:items-center lg:gap-6">
        <div className="min-w-0 flex-1">
          <p className="m-0 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm"><Sparkles size={13} className="shrink-0" aria-hidden />{tr("Boutique Léon · Đổi quà không giảm cấp bậc", "Boutique Léon · Échanger sans perdre son rang", "Boutique Léon · Redeem without losing rank")}</p>
          <h1 className="m-0 mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{tr("Mang XP tới đây, Léon gói quà cho bạn!", "Apportez vos XP, Léon vous emballe un cadeau\u00a0!", "Bring your XP over, Léon will wrap you a gift!")}</h1>
          <p className="m-0 mt-2 max-w-2xl text-sm text-white">{tr("Mọi món quà ở đây chỉ trừ XP khả dụng. Tổng XP tích luỹ và thứ hạng của bạn luôn được giữ nguyên.", "Un cadeau ne coûte que des XP disponibles. Votre total d'XP et votre classement ne bougent pas.", "Gifts only use XP you can spend. Your total XP and your ranking never change.")}</p>
          {vi && (
            <div className="mt-5 flex flex-col gap-3 max-sm:-mr-24 sm:flex-row">
              <div className="flex items-center gap-3 rounded-2xl border border-solid border-white/25 bg-white/10 px-4 py-3 backdrop-blur-md sm:bg-white/15">
                <Star size={32} className="shrink-0 text-amber-300" fill="currentColor" aria-hidden />
                <p className="m-0"><span className="block text-2xl font-extrabold leading-none tabular-nums text-amber-300 sm:text-3xl">{soXp(vi.spendable_xp)}</span><span className="mt-1 block text-xs font-semibold">{tr("XP khả dụng", "XP disponibles", "XP to spend")}</span></p>
              </div>
              <div className="min-w-0 rounded-2xl border border-solid border-white/15 bg-black/15 px-4 py-3 backdrop-blur-md sm:w-96">
                <p className="m-0 text-sm"><strong>{tr("Cấp XP", "Rang XP", "XP rank")}: {tenCapBac(capBacXp(vi.lifetime_xp))}</strong> <span className="whitespace-nowrap tabular-nums">({tr(`${soXp(vi.lifetime_xp)} XP tích luỹ`, `${soXp(vi.lifetime_xp)} XP au total`, `${soXp(vi.lifetime_xp)} XP in total`)})</span></p>
                {tq && <div className="mt-2 flex gap-4">
                  <VachKinh nhan={tr("Hôm nay", "Aujourd'hui", "Today")} co={tq.hom_nay} tran={tq.tran_ngay} mau="bg-amber-300" />
                  <VachKinh nhan={tr("Tuần này", "Semaine", "This week")} co={tq.tuan} tran={tq.tran_tuan} mau="bg-sky-300" />
                </div>}
                <Link to={`/etudiant/faq?q=${encodeURIComponent(tr("XP là gì", "Que sont les XP", "What is XP"))}`} className="mt-2 inline-block text-xs font-bold text-white underline underline-offset-2">{tr("Cách kiếm thêm XP", "Comment gagner des XP", "How to earn more XP")} →</Link>
              </div>
            </div>
          )}
        </div>
        <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-white/10 sm:h-36 sm:w-36">
          <Leon cam="yeu-qua" size={112} className="mcf-leon-bay object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.28)] max-sm:!h-20 max-sm:!w-20" />
        </span>
      </div>
    </header>
  );
}

/* Ba ô ngọc băng. */
const KhayDa = ({ so }) => (
  <div className="my-4 grid grid-cols-3 gap-3">
    {Array.from({ length: DA_TOI_DA }, (_, i) => (
      <div key={i} className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-xs font-bold ${i < so
        ? "border-2 border-solid border-sky-400/70 bg-gradient-to-b from-sky-50 to-blue-100/80 text-sky-800 dark:from-sky-500/20 dark:to-blue-600/20 dark:text-sky-200"
        : "border-2 border-dashed border-line bg-surface2/50 text-soft"}`}>
        <Snowflake size={24} strokeWidth={2.25} aria-hidden className={i < so ? "text-sky-500 dark:text-sky-300" : "opacity-40"} />
        {i < so ? tr("Sẵn sàng", "Prête", "Ready") : tr("Ô trống", "Vide", "Empty")}
      </div>
    ))}
  </div>
);

/* Đồng hồ tới lúc hết hạn cứu chuỗi. Hết giờ thì đọc lại ví. */
function DemNguoc({ den, onHet }) {
  const con = () => Math.max(0, Math.floor((new Date(den) - Date.now()) / 1000));
  const [s, setS] = useState(con);
  const het = useRef(onHet); het.current = onHet;
  useEffect(() => {
    const g = setInterval(() => { const c = con(); setS(c); if (!c) { clearInterval(g); het.current?.(); } }, 1000);
    return () => clearInterval(g);
  }, [den]);
  return <span role="timer" className="shrink-0 rounded-xl bg-surface px-3 py-1.5 text-lg font-extrabold tabular-nums text-danger">{[s / 3600, (s % 3600) / 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, "0")).join(":")}</span>;
}

const VachGia = ({ co, gia }) => (
  <div className="w-full">
    <p className="m-0 flex justify-between text-xs font-bold tabular-nums text-soft"><span>{soXp(co)} / {soXp(gia)} XP</span><span>{Math.floor((co / gia) * 100)}%</span></p>
    <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface2"><div className="h-full rounded-full bg-amber-500" style={{ width: `${(co / gia) * 100}%` }} /></div>
  </div>
);

export default function TiemQua({ name = "", thu }) {
  const [vi, setVi, nap] = useViXp(thu?.vi);
  const [tq, setTq] = useState(thu?.tq ?? null);
  const [avatar, setAvatar] = useState(thu?.avatar ?? "");
  const [ten, setTen] = useState(name);
  const [bao, setBao] = useState("");
  const [thamSo] = useSearchParams();
  const muc = thamSo.get("muc");
  const [loc, setLoc] = useState("tat_ca");
  const [moVe, setMoVe] = useState(muc === "ve");   // VIP: khu vé thu gọn, bấm mới mở
  const [xem, setXem] = useState(null);              // khung đang xem trước
  const [loiDeo, setLoiDeo] = useState("");
  const doi = thu?.doi ?? doiQua;
  const deo = thu?.deo ?? deoQua;
  useEffect(() => { if (!thu) loadDanhTinh().then((d) => { if (d) { setAvatar(d.avatar || ""); setTen(d.display_name || d.name || name); } }).catch(() => {}); }, [thu, name]);
  useEffect(() => {
    if (thu) return undefined;
    let con = true;
    const doc = () => docXpTongQuan().then((d) => { if (con && d) setTq(d); });
    doc();
    window.addEventListener(SU_KIEN_XP, doc);
    return () => { con = false; window.removeEventListener(SU_KIEN_XP, doc); };
  }, [thu]);

  const co = !!vi, daCuon = useRef(null);
  useEffect(() => {
    if (!co || !muc || daCuon.current === muc) return;
    daCuon.current = muc;
    if (muc === "ve") setMoVe(true);
    setLoc("tat_ca");
    const o = document.getElementById(`tq-${muc}`);
    o?.scrollIntoView({ block: "start" }); o?.focus({ preventScroll: true });
  }, [co, muc]);

  const xong = (moi, ma) => {
    if (moi) setVi(moi);
    setBao(MON_XP[ma].nhom === "khung" ? tr(`Đã mở ${tenMon(ma)}. Bấm « Trang bị ngay » để dùng.`, `${tenMon(ma)} débloqué. Cliquez sur « Équiper ».`, `${tenMon(ma)} unlocked. Press "Equip now" to use it.`)
      : tr(`Đã đổi: ${tenMon(ma)}.`, `Échangé : ${tenMon(ma)}.`, `Redeemed: ${tenMon(ma)}.`));
  };
  const trangBi = async (ma) => {
    setLoiDeo(""); setBao("");
    const a = await deo("khung", ma), b = a.ok ? await deo("danh_hieu", ma) : a;
    if (a.ok) setVi((v) => ({ ...v, khung: ma, ...(b.ok ? { danh_hieu: ma } : {}) }));
    if (!b.ok) setLoiDeo(tr("Chưa trang bị được. Kiểm tra mạng rồi thử lại.", "Impossible d'équiper. Vérifiez la connexion puis réessayez.", "Couldn't equip it. Check your connection and try again."));
  };

  const nutHayLyDo = (ma, them) => {
    const c = lyDoVuong(vuongMon(ma, vi));
    return c ? <span className={`${VIEN} bg-surface2 !px-4 !py-2.5 text-soft`}>{c}</span> : <NutDoi lon ma={ma} vi={vi} onDoi={xong} doi={doi} {...them} />;
  };
  const conLai = (ma) => Math.max(0, MON_XP[ma].toiDa - (vi.da_mua?.[ma] ?? 0));
  const coKhung = (ma) => !!vi.da_co?.includes(ma);
  const dangDeo = (ma) => vi.khung === ma && vi.danh_hieu === ma;
  /* Việc làm được với một khung: đổi, trang bị, đang dùng, hoặc còn thiếu bao nhiêu XP. */
  const viecKhung = (ma, rong) => {
    const day = rong ? "w-full" : "";
    if (dangDeo(ma)) return <span className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-ok-soft px-5 py-2.5 text-sm font-bold text-ok ${day}`}>{tr("Đang trang bị", "Équipé", "Equipped")} <Check size={16} strokeWidth={3} aria-hidden /></span>;
    if (coKhung(ma)) return <button type="button" onClick={() => { setXem(ma); trangBi(ma); }} className={`${NUT_PHU} ${day}`}>{tr("Trang bị ngay", "Équiper", "Equip now")}</button>;
    if (vuongMon(ma, vi) === "khong_du_xp") return (
      <div className={day}>
        {rong && <VachGia co={vi.spendable_xp} gia={MON_XP[ma].gia} />}
        <NutDoi ma={ma} vi={vi} className={rong ? "mt-2 block text-center" : ""} />
      </div>
    );
    return <NutDoi key={ma} lon ma={ma} vi={vi} onDoi={xong} doi={doi} nhan={tr("Đổi khung này", "Échanger", "Get this frame")} className={rong ? "w-full !justify-center" : ""} />;
  };

  const mau = xem ?? vi?.khung ?? KHUNG.find((m) => !vi?.da_co?.includes(m)) ?? KHUNG[0];
  const moTaVe = {
    EXTRA_PO_1: tr("Dùng khi đã hết lượt thi Nói miễn phí của tuần.", "Utilisé après vos oraux gratuits de la semaine.", "Used once your free weekly speaking exams run out."),
    EXTRA_PE_1: tr("Dùng khi đã hết lượt chấm Viết miễn phí của tuần.", "Utilisé après vos corrections gratuites de la semaine.", "Used once your free weekly text markings run out."),
    UNLOCK_LESSON_1: tr("Mở vĩnh viễn một bài trả phí, hoặc thêm một lượt thi cả đề.", "Débloque définitivement un exercice payant, ou ajoute un examen complet.", "Unlocks one paid exercise for good, or adds one full exam."),
  };
  const veCo = vi ? { EXTRA_PO_1: vi.bonus_po_credits, EXTRA_PE_1: vi.bonus_pe_credits, UNLOCK_LESSON_1: vi.unlock_credits } : {};

  const khuChuoi = () => (
    <Khu key="chuoi" id="chuoi" tieuDe={tr("Giữ chuỗi ngày học", "Protéger la série", "Protect your streak")}>
      <div className="grid gap-5 md:grid-cols-2">
        <article className={`${THE_RE} flex flex-col p-6`}>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`${O_HINH} bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-sm`}><Snowflake size={24} aria-hidden /></span>
            <h3 className="m-0 min-w-0 flex-1 basis-40 text-base font-extrabold leading-snug text-ink">{tenMon("STREAK_FREEZE_1")}</h3>
            <span className={`${VIEN} bg-primary-soft text-primary`}>{tr(`Túi đồ: ${vi.streak_freezes}/${DA_TOI_DA} viên`, `Réserve : ${vi.streak_freezes}/${DA_TOI_DA}`, `Bag: ${vi.streak_freezes}/${DA_TOI_DA}`)}</span>
          </div>
          <KhayDa so={vi.streak_freezes} />
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 min-w-0 flex-1 basis-44 text-sm text-soft">{tr("Tự dùng khi bạn lỡ một ngày. Đá mua sau khi chuỗi đã đứt không cứu lại được.", "Utilisée automatiquement un jour manqué. Achetée après coup, elle ne sauve pas la série.", "Used automatically when you miss a day. Bought after a break, it won't save the streak.")}</p>
            {nutHayLyDo("STREAK_FREEZE_1", { nhan: tr("Đổi thêm", "Échanger", "Get one") })}
          </div>
        </article>

        <article className={`${THE_RE} flex flex-col p-6`}>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`${O_HINH} ${vi.sua_chuoi ? "bg-gradient-to-br from-rose-400 to-orange-500 text-white shadow-sm" : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"}`}><HeartPulse size={24} aria-hidden /></span>
            <h3 className="m-0 min-w-0 flex-1 basis-40 text-base font-extrabold leading-snug text-ink">{tenMon("STREAK_REPAIR_24H")}</h3>
            <span className={`${VIEN} bg-warn-soft text-warn`}><Star size={11} fill="currentColor" aria-hidden /> {MON_XP.STREAK_REPAIR_24H.gia} XP · {tr("Tối đa 1 lần/tháng", "1 fois par mois", "Once a month")}</span>
          </div>
          {vi.sua_chuoi ? (
            <div className="my-4 flex flex-wrap items-center gap-3 rounded-2xl border border-solid border-warn/40 bg-warn-soft px-4 py-3.5">
              <div className="min-w-0 flex-1 basis-44">
                <p className="m-0 text-sm font-extrabold text-ink">{tr(`Chuỗi ${vi.sua_chuoi.dai} ngày của bạn vừa đứt!`, `Votre série de ${vi.sua_chuoi.dai} jours vient de se casser\u00a0!`, `Your ${vi.sua_chuoi.dai}-day streak just broke!`)}</p>
                <p className="m-0 mt-0.5 text-sm text-ink">{tr("Còn từng này thời gian để nối lại.", "Voici le temps qu'il reste pour la réparer.", "This is how long you have to repair it.")}</p>
              </div>
              {vi.sua_chuoi.den && <DemNguoc den={vi.sua_chuoi.den} onHet={nap} />}
            </div>
          ) : (
            <div className="my-4 flex items-center gap-3 rounded-2xl border border-solid border-line bg-surface2/70 px-4 py-3.5">
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${vi.chuoi > 0 ? "bg-ok-soft text-ok" : "bg-surface text-soft"}`}><Check size={16} strokeWidth={3} aria-hidden /></span>
              <div className="min-w-0">
                <p className="m-0 text-sm font-extrabold text-ink">{vi.chuoi > 0 ? tr("Chuỗi học của bạn đang an toàn!", "Votre série est en sécurité\u00a0!", "Your streak is safe!") : tr("Chưa có chuỗi nào cần cứu.", "Aucune série à sauver.", "There's no streak to save.")}</p>
                <p className="m-0 mt-0.5 text-sm text-soft">{tr("Chỉ mở trong 24 giờ sau khi một chuỗi từ 5 ngày bị đứt.", "Disponible 24 h après la perte d'une série d'au moins 5 jours.", "Only available for 24 hours after a streak of 5 days or more breaks.")}</p>
              </div>
            </div>
          )}
          {vi.sua_chuoi && <div className="mt-auto flex justify-end">{nutHayLyDo("STREAK_REPAIR_24H", { nhan: tr("Nối lại chuỗi ngay", "Réparer ma série", "Repair my streak"), nen: "bg-gradient-to-r from-rose-600 to-orange-700 text-white" })}</div>}
        </article>
      </div>
    </Khu>
  );

  const khuKhung = () => (
    <Khu key="khung" id="khung" tieuDe={tr("Khung ảnh và danh hiệu Pháp ngữ", "Cadres et titres", "Frames and French titles")}
      moTa={tr("Đổi một lần, giữ mãi. Bạn bè thấy khung và danh hiệu của bạn trên bảng xếp hạng.", "Un seul échange, pour toujours. Vos amis les voient au classement.", "Redeem once, keep forever. Friends see them on the leaderboard.")}>
      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className={`${THE} p-6 text-center lg:sticky lg:top-20`}>
          <div aria-hidden className="relative h-20 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600/10 via-indigo-500/10 to-violet-500/10">
            <span className="absolute left-3 top-1 text-3xl font-extrabold text-primary/15">é</span><span className="absolute right-4 top-6 text-3xl font-extrabold text-primary/15">ç</span>
          </div>
          <div className="relative -mt-14"><KhungAvatar khung={mau} size={96}><Avatar khoa={avatar} ten={ten} size={96} dungYen /></KhungAvatar></div>
          <p className="m-0 mt-3 truncate text-lg font-extrabold text-ink">{ten}</p>
          <VienDanhHieu ma={mau} className="mt-1 !px-3 !py-1 !text-sm" />
          <div className="mt-5 text-left">
            <p className="m-0 text-xs font-bold text-soft">{tr("Xem trước trên bảng xếp hạng tuần", "Aperçu au classement de la semaine", "Preview on the weekly leaderboard")}</p>
            <div className="mt-2 flex items-center gap-2 rounded-2xl bg-primary-soft px-2 py-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-amber-400 text-sm font-extrabold text-amber-950">1</span>
              <KhungAvatar khung={mau} size={32}><Avatar khoa={avatar} ten={ten} size={32} dungYen /></KhungAvatar>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{ten}</span>
                  {tq && <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold tabular-nums text-warn"><Star size={13} fill="currentColor" aria-hidden /> {soXp(tq.tuan)}</span>}</span>
                <VienDanhHieu ma={mau} className="mt-0.5" />
              </span>
            </div>
          </div>
          <div className="mt-5">{viecKhung(mau, true)}</div>
          {coKhung(mau) && <div className="mt-2 flex flex-wrap items-center justify-center gap-2"><NutKhoe the={{ variant: "milestone", kieu: "khung", ma: mau, tong: vi.lifetime_xp }} className="!bg-transparent !py-2 !text-sm hover:underline">{tr("Khoe danh hiệu lên Story", "Partager mon titre en story", "Share my title to a story")}</NutKhoe></div>}
          {loiDeo && <p role="alert" className="m-0 mt-3 text-sm font-semibold text-danger">{loiDeo}</p>}
        </div>

        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
          {KHUNG.map((ma) => {
            const chon = ma === mau, thieu = !coKhung(ma) && vuongMon(ma, vi) === "khong_du_xp";
            return (
              <li key={ma} className={`${THE_RE} flex flex-col ${chon ? "!border-primary ring-2 ring-primary" : ""}`}>
                <button type="button" aria-pressed={chon} onClick={() => setXem(ma)} className="flex w-full flex-1 cursor-pointer flex-col items-center gap-3 rounded-3xl border-0 bg-transparent px-5 pb-5 pt-7 text-center font-sans">
                  <KhungAvatar khung={ma} size={76}><Avatar khoa={avatar} ten={ten} size={76} dungYen /></KhungAvatar>
                  <VienDanhHieu ma={ma} className="mt-1 !px-3 !py-1 !text-sm" />
                  {thieu ? <VachGia co={vi.spendable_xp} gia={MON_XP[ma].gia} />
                    : <span className={`inline-flex items-center gap-1 text-sm font-bold tabular-nums ${coKhung(ma) ? "text-ok" : "text-ink"}`}>{coKhung(ma)
                      ? <><Check size={15} strokeWidth={3} aria-hidden /> {dangDeo(ma) ? tr("Đang trang bị", "Équipé", "Equipped") : tr("Đã mở", "Débloqué", "Unlocked")}</>
                      : <><Star size={14} className="text-amber-500" fill="currentColor" aria-hidden /> {soXp(MON_XP[ma].gia)} XP</>}</span>}
                </button>
                {/* Màn hẹp: khung xem trước nằm phía trên, ngoài tầm mắt, nên thẻ đang chọn có luôn nút. */}
                {chon && !thieu && !dangDeo(ma) && <div className="flex justify-center px-5 pb-5 lg:hidden">{viecKhung(ma, false)}</div>}
              </li>
            );
          })}
        </ul>
      </div>
      {vi.da_co?.length > 0 && <p className="m-0 mt-4 text-sm text-soft">{tr("Muốn tháo khung, hoặc dùng khung này với danh hiệu khác thì vào trang ", "Pour retirer un cadre ou l'associer à un autre titre, allez dans ", "To remove a frame or pair it with another title, go to ")}<Link to="/etudiant/compte" className="font-bold text-primary">{tr("Tài khoản", "Mon compte", "Account")}</Link>.</p>}
    </Khu>
  );

  const theVe = () => (
    <div className="grid gap-4 md:grid-cols-3">
      {VE.map(([ma, Hinh, nen]) => (
        <article key={ma} className={`${THE_RE} flex flex-col p-6`}>
          <div className="flex items-start justify-between gap-3">
            <span className={`${O_HINH} bg-gradient-to-br text-white shadow-sm ${nen}`}><Hinh size={22} aria-hidden /></span>
            {vi.vip ? <span className={`${VIEN} bg-warn-soft text-warn`}><Crown size={13} aria-hidden /> {tr("VIP đã mở sẵn", "Inclus dans le VIP", "Included with VIP")}</span>
              : <span className={`${VIEN} bg-surface2 text-ink`}>{tr(`Còn ${conLai(ma)}/${MON_XP[ma].toiDa} tuần này`, `Reste ${conLai(ma)}/${MON_XP[ma].toiDa} cette semaine`, `${conLai(ma)}/${MON_XP[ma].toiDa} left this week`)}</span>}
          </div>
          <h3 className="m-0 mt-4 text-base font-extrabold leading-snug text-ink">{tenMon(ma)}</h3>
          {!vi.vip && (<>
            <p className="m-0 mt-1 text-xs font-bold tabular-nums text-warn">★ {MON_XP[ma].gia} XP · {tr(`Tối đa ${MON_XP[ma].toiDa} vé/tuần`, `${MON_XP[ma].toiDa} par semaine`, `Up to ${MON_XP[ma].toiDa} a week`)}</p>
            <p className="m-0 mb-5 mt-2 text-sm text-soft">{moTaVe[ma]}{veCo[ma] > 0 && <strong className="text-ok"> {tr(`Bạn đang có ${veCo[ma]} vé.`, `Vous en avez ${veCo[ma]}.`, `You have ${veCo[ma]}.`)}</strong>}</p>
            <div className="mt-auto flex">{nutHayLyDo(ma, { nhan: tr("Đổi vé", "Échanger", "Get ticket"), className: "!justify-start" })}</div>
          </>)}
        </article>
      ))}
    </div>
  );
  const khuVe = () => {
    const mo = moVe || loc === "ve";
    return (
      <Khu key="ve" id="ve" tieuDe={tr("Vé luyện thêm", "Tickets d'entraînement", "Extra practice tickets")}
        moTa={vi.vip ? null : tr("Dành cho tài khoản miễn phí. Vé không hết hạn. Số lượt đổi tính lại mỗi thứ Hai.", "Pour les comptes gratuits. Les tickets n'expirent pas. Les limites repartent chaque lundi.", "For free accounts. Tickets never expire. Limits reset every Monday.")}>
        {vi.vip ? (<>
          <button type="button" aria-expanded={mo} onClick={() => setMoVe(!mo)} disabled={loc === "ve"} className={`${THE_RE} flex w-full items-center gap-4 p-5 text-left font-sans ${loc === "ve" ? "" : "cursor-pointer"}`}>
            <span className={`${O_HINH} bg-warn-soft text-warn`}><Crown size={24} aria-hidden /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold text-ink">{tr("Bạn đang là thành viên VIP", "Vous êtes membre VIP", "You're a VIP member")}</span>
              <span className="mt-0.5 block text-sm text-soft">{tr("Bài luyện, đề thi thử và lượt AI đã có sẵn trong gói, không cần tốn XP.", "Exercices, examens blancs et corrections IA sont déjà dans votre formule, gardez vos XP.", "Exercises, mock exams and AI marking are already in your plan, so keep your XP.")}</span>
            </span>
            {loc !== "ve" && <ChevronDown size={20} aria-hidden className={`shrink-0 text-soft transition-transform ${mo ? "rotate-180" : ""}`} />}
          </button>
          {mo && <div className="mt-4">{theVe()}</div>}
        </>) : theVe()}
      </Khu>
    );
  };

  const KHU = { chuoi: khuChuoi, khung: khuKhung, ve: khuVe };
  const thuTu = vi?.vip ? ["chuoi", "khung", "ve"] : ["chuoi", "ve", "khung"];
  const nhanLoc = {
    tat_ca: [Gift, tr("Tất cả quà", "Tous les cadeaux", "All gifts")],
    chuoi: [Snowflake, tr("Giữ chuỗi học", "Série", "Streak")],
    khung: [Palette, tr("Khung & Danh hiệu", "Cadres et titres", "Frames & titles")],
    ve: [Ticket, tr("Vé luyện thêm", "Tickets", "Tickets")],
  };

  return (
    <div className="mx-auto max-w-6xl pb-28 pt-2">
      <DaiDau vi={vi} tq={tq} />

      {vi === undefined && <div role="status" aria-label={tr("Đang tải", "Chargement", "Loading")} className="mt-6 h-80 animate-pulse rounded-3xl bg-surface2 motion-reduce:animate-none" />}
      {vi === null && (
        <div className={`${THE} mt-6 p-8 text-center`}>
          <p className="m-0 text-base font-bold text-ink">{tr("Chưa mở được tiệm. Kiểm tra mạng rồi thử lại.", "Boutique indisponible. Vérifiez la connexion puis réessayez.", "Couldn't open the shop. Check your connection and try again.")}</p>
          <button type="button" onClick={nap} className="mt-4 cursor-pointer rounded-full border-0 bg-primary px-5 py-2.5 font-sans text-sm font-bold text-on-primary">{tr("Thử lại", "Réessayer", "Try again")}</button>
        </div>
      )}

      {vi && (<>
        <div role="group" aria-label={tr("Lọc quà", "Filtrer les cadeaux", "Filter gifts")} className="mt-2 inline-flex max-w-full flex-wrap gap-2 rounded-2xl border border-solid border-line bg-surface p-1.5 shadow-sm">
          {Object.entries(nhanLoc).map(([ma, [Hinh, nhan]]) => (
            <button key={ma} type="button" aria-pressed={loc === ma} onClick={() => setLoc(ma)}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border-0 px-3.5 py-2 font-sans text-sm font-bold transition-colors ${loc === ma ? "bg-primary text-on-primary" : "bg-transparent text-soft hover:bg-surface2 hover:text-ink"}`}>
              <Hinh size={15} aria-hidden /> {nhan}
              {ma === "chuoi" && <span className={`rounded-full px-1.5 text-xs tabular-nums ${loc === ma ? "bg-on-primary/20" : "bg-primary-soft text-primary"}`}>{vi.streak_freezes}/{DA_TOI_DA}</span>}
            </button>
          ))}
        </div>
        <p aria-live="polite" className={bao ? "m-0 mt-4 rounded-2xl bg-ok-soft px-4 py-3 text-sm font-bold text-ok" : "sr-only"}>{bao}</p>
        {thuTu.filter((k) => loc === "tat_ca" || loc === k).map((k) => KHU[k]())}
      </>)}
    </div>
  );
}

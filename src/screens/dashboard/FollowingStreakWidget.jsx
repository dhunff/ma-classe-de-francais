import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Handshake, UserPlus, Users, UserMinus, Star, ChevronDown, ChevronRight } from "lucide-react";
import { AvatarOnline, NhanOnline } from "./ChamOnline.jsx";
import { Avatar } from "../../shared/avatars.jsx";
import KhungAvatar, { VienDanhHieu } from "../../shared/KhungAvatar.jsx";
import { docDangTheoDoi, docNguoiTheoDoiToi, boTheoDoi, docBangXepHang, goiYBan, SU_KIEN_DEO, SU_KIEN_XP } from "../../shared/xp.js";
import TimBan, { DongBan, LY_DO } from "./TimBan.jsx";
import { tr } from "../../shared/i18n.jsx";
import NetworkManager from "./NetworkManager.jsx";
import MoiBanHoc from "../../shared/MoiBanHoc.jsx";
import { MOI_BAN } from "../../shared/moiBan.js";
import { Leon } from "../../shared/leon.jsx";
import { LuaNho } from "./NgonLua.jsx";
import { mauCua, MAU_TAT } from "../../shared/anhChuoi.js";

/* « Đang theo dõi » — trang chủ học sinh (26/09).
 *
 * Theo dõi MỘT CHIỀU, như GitHub. Từ 19/10 tìm theo tên + gợi ý (TimBan.jsx), không cần biết trước @username. Danh sách và trạng thái
 * "hôm nay đã học chưa" tính ở máy chủ (get_following_streaks, giờ VN); máy
 * chủ chỉ trả tên, @username, ảnh và một cờ true/false — không email, không
 * điểm của người khác.
 *
 * 23/12: cùng bộ mặt với ô chuỗi ngày học (StreakWidget): mảng đầu xanh có lưới và sóng, phần dưới trên bệ
 * `primary-soft`. Nền xanh, chữ trắng cố định là ngoại lệ màu có chủ ý, còn lại đi qua token. `fixture` chỉ để preview.jsx bơm dữ liệu. */

/* Nút kính trên nền xanh, như « Chia sẻ story » ở ô chuỗi. */
const NUT_KINH = "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-white/30 bg-white/10 px-3.5 py-2 font-sans text-xs font-bold text-white transition-colors hover:bg-white/20";

export default function FollowingStreakWidget({ t, fixture, bxhFixture, moiFixture }) {
  const [ds, setDs] = useState(undefined);   // undefined = đang tải, null = lỗi
  const [mo, setMo] = useState(false);
  const [moMang, setMoMang] = useState(false);
  const [moMoi, setMoMoi] = useState(false);
  /* 23/10 (theo chủ dự án): mặc định THU GỌN thành một dòng tóm tắt; bấm mới mở bảng đầy đủ. */
  const [moRong, setMoRong] = useState(false);
  /* Link kết bạn (19/10): /etudiant/dashboard?ket_ban=<username> mở sẵn khung tìm
     bạn với username đó, để người nhận chỉ còn bấm « Theo dõi ». */
  const [tuKhoa, setTuKhoa] = useState("");
  useEffect(() => {
    try {
      const u = new URLSearchParams(window.location.search).get("ket_ban");
      if (!u) return;
      setTuKhoa(u); setMo(true);
      const url = new URL(window.location.href); url.searchParams.delete("ket_ban");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    } catch { /* bỏ qua */ }
  }, []);
  /* Gợi ý ngay trên thẻ (19/10): 3 người, để không ai phải biết trước @username. */
  const [goiY, setGoiY] = useState(undefined);
  const [daTD, setDaTD] = useState(() => new Set());
  /* Đến từ thông báo « người theo dõi mới » (16/10): mở sẵn bảng mạng lưới. */
  const viTriTB = useLocation();
  useEffect(() => {
    if (!viTriTB.state?.moMang) return;
    setMoMang("followers");
    try { window.history.replaceState({ ...window.history.state, usr: null }, ""); } catch { /* bỏ qua */ }
  }, [viTriTB.state]);
  /* Hai bảng XP: mình + người mình theo dõi, hạng tính ở máy chủ. 26/12: « XP Tuần này » (329) mở sẵn, để ai cũng
     có cơ hội dẫn đầu mỗi tuần; « Tổng XP » là bảng cũ. */
  const [tab, setTab] = useState("tuan");
  const laHang = tab !== "hom_nay";
  const [bxh, setBxh] = useState(undefined);
  useEffect(() => {
    if (!moRong || !laHang) return undefined;
    if (bxhFixture !== undefined) { setBxh(bxhFixture); return undefined; }
    let con = true;
    const nap = () => docBangXepHang().then((d) => { if (con) setBxh((cu) => d ?? cu ?? null); });
    nap();
    window.addEventListener(SU_KIEN_DEO, nap); window.addEventListener(SU_KIEN_XP, nap);
    return () => { con = false; window.removeEventListener(SU_KIEN_DEO, nap); window.removeEventListener(SU_KIEN_XP, nap); };
  }, [moRong, laHang, ds, bxhFixture]);
  /* Thiếu số tuần nghĩa là máy chủ chưa có 329: nói thẳng, đừng vẽ ra toàn số 0. */
  const xepHang = Array.isArray(bxh) && tab === "tuan"
    ? (bxh.every((n) => Number.isInteger(n.tuan)) ? bxh.map((n) => ({ ...n, hang: n.hang_tuan, xp: n.tuan })).sort((a, b) => a.hang - b.hang) : null)
    : bxh;

  /* Số người theo dõi mình (16/10): đọc cùng lúc với danh sách đang theo dõi. */
  const [soNguoiTD, setSoNguoiTD] = useState(undefined);
  const nap = () => {
    if (fixture !== undefined) { setDs(fixture); setSoNguoiTD(null); return; }
    docDangTheoDoi().then(setDs);
    docNguoiTheoDoiToi().then((x) => setSoNguoiTD(Array.isArray(x) ? x.length : null));
    goiYBan().then(setGoiY);
  };
  useEffect(nap, [fixture]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Vừa nhận lời mời (336): máy chủ đã nối hai người, nạp lại để thấy nhau ngay. */
  useEffect(() => {
    window.addEventListener("mcf-co-ban-moi", nap);
    return () => window.removeEventListener("mcf-co-ban-moi", nap);
  }, [fixture]); // eslint-disable-line react-hooks/exhaustive-deps

  const bo = async (id) => {
    setDs((x) => (Array.isArray(x) ? x.filter((n) => n.id !== id) : x));
    if (!(await boTheoDoi(id))) nap();
  };

  const coBan = Array.isArray(ds) && ds.length > 0;
  const daHoc = coBan ? ds.filter((n) => n.has_studied_today).length : 0;

  return (
    <section className="isolate w-full overflow-hidden rounded-[24px] border border-solid border-line bg-surface font-sans shadow-sm transition-colors duration-300">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#17359E] via-[#2563EB] to-[#4338CA] px-5 pb-10 pt-5 text-white dark:from-[#0B132B] dark:via-[#1E3A8A] dark:to-[#312E81]">
        <span aria-hidden className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="m-0 text-sm font-bold text-white/90">{t("follow.title")}</p>
            {coBan ? (
              <p className="m-0 mt-1 flex flex-wrap items-baseline gap-x-2">
                <span className="text-4xl font-extrabold leading-none tabular-nums">{daHoc}/{ds.length}</span>
                <span className="text-sm font-bold">{tr("bạn đã học hôm nay", "ont étudié aujourd'hui", "studied today")}</span>
              </p>
            ) : (
              <p className="m-0 mt-1.5 text-sm font-medium leading-snug">
                {ds === undefined ? t("loading") : ds === null ? t("follow.error") : t("follow.empty")}
              </p>
            )}
          </div>
          {coBan ? (
            <span className="mr-1 flex shrink-0 -space-x-1.5">
              {ds.slice(0, 3).map((n) => (
                <span key={n.id} className="flex h-9 w-9 overflow-hidden rounded-full ring-2 ring-white"><Avatar khoa={n.avatar || ""} ten={n.name} size={36} dungYen /></span>
              ))}
            </span>
          ) : ds?.length === 0 && <Leon cam="chao" size={76} className="shrink-0" />}
        </div>
        <div className="relative mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setMo(true)} className={NUT_KINH}><UserPlus size={14} /> {tr("Tìm bạn", "Trouver", "Find")}</button>
          {fixture === undefined && (
            <button type="button" onClick={() => setMoMang(true)} title={t("network.title")} className={NUT_KINH}><Users size={14} /> {t("network.open")}</button>
          )}
        </div>
        <svg aria-hidden viewBox="0 0 400 28" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-px block h-6 w-full">
          <path d="M0 6 C60 20 120 22 190 12 C260 2 330 -4 400 12 V28 H0 Z" fill="#ffffff" opacity="0.25" />
          <path d="M0 14 C50 24 110 28 180 18 C250 8 320 6 400 20 V28 H0 Z" className="fill-surface" />
        </svg>
      </div>

      <div className="px-5 pb-5 pt-3">
      <button type="button" onClick={() => setMoRong((x) => !x)} aria-expanded={moRong}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-0 bg-primary-soft px-4 py-3 text-left font-sans text-sm font-bold text-primary transition-shadow hover:ring-2 hover:ring-inset hover:ring-primary/30">
        {moRong ? tr("Thu gọn", "Réduire", "Collapse") : tr("Bạn học và xếp hạng", "Amis et classement", "Friends and ranking")}
        <ChevronDown size={18} className={`shrink-0 transition-transform ${moRong ? "rotate-180" : ""}`} />
      </button>
      {moRong && (<>
      {/* Hai con số (16/10): bấm vào mở bảng Mạng lưới đúng tab. */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[["followers", tr("Người theo dõi", "Abonnés", "Followers"), soNguoiTD], ["following", tr("Đang theo dõi", "Abonnements", "Following"), Array.isArray(ds) ? ds.length : null]].map(([k, l, so]) => (
          <button key={k} type="button" disabled={fixture !== undefined} onClick={() => setMoMang(k)}
            className="flex cursor-pointer flex-col items-start rounded-2xl border border-solid border-line bg-surface px-3.5 py-2.5 text-left font-sans transition-colors hover:border-primary disabled:cursor-default">
            <span className="text-xl font-extrabold tabular-nums text-ink">{so == null ? "–" : so}</span>
            <span className="text-xs font-semibold text-soft">{l}</span>
          </button>
        ))}
      </div>

      <div role="tablist" className="mt-3 flex gap-1 rounded-2xl bg-primary-soft p-1">
        {[["tuan", t("follow.tab_week")], ["tong", t("follow.tab_rank")], ["hom_nay", t("follow.tab_today")]].map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`flex-auto cursor-pointer whitespace-nowrap rounded-xl border-0 px-2 py-2 font-sans text-xs font-bold transition-colors ${tab === k ? "bg-surface text-primary shadow-sm" : "bg-transparent text-soft hover:text-primary"}`}>
            {l}
          </button>
        ))}
      </div>

      {laHang ? (
        <div className="mt-3">
          {xepHang === undefined ? <p className="m-0 text-sm text-soft">{t("loading")}</p>
            : xepHang === null ? <p className="m-0 text-sm text-danger">{t("follow.error")}</p>
            : (
              <ol className="no-scrollbar m-0 flex max-h-[22rem] list-none flex-col gap-1 overflow-y-auto p-0">
                {xepHang.map((n) => (
                  <li key={n.id} className={`flex items-center gap-3 rounded-2xl px-2 py-2 ${n.la_toi ? "bg-primary-soft" : ""}`}>
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm font-extrabold tabular-nums ${n.hang === 1 && n.xp > 0 ? "bg-amber-400 text-amber-950" : "text-soft"}`}>{n.hang}</span>
                    <KhungAvatar khung={n.khung} size={32}><Avatar khoa={n.avatar || ""} ten={n.name} size={32} dungYen /></KhungAvatar>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{n.name}{n.la_toi && <span className="ml-1 text-xs font-bold text-primary">({t("follow.you")})</span>}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold tabular-nums text-amber-600 dark:text-amber-400">
                          <Star size={13} className="fill-amber-500/20 text-amber-500" /> {Number(n.xp).toLocaleString("vi-VN")}
                        </span>
                      </span>
                      <VienDanhHieu ma={n.danh_hieu} className="mt-0.5" />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          {tab === "tuan" && xepHang && <p className="m-0 mt-2 text-xs text-soft">{tr("Bảng tuần bắt đầu lại vào mỗi thứ Hai.", "Le classement de la semaine repart chaque lundi.", "The weekly ranking resets every Monday.")}</p>}
          {tab === "tuan" && xepHang && (
            <button type="button" onClick={() => setMoMoi(true)} aria-haspopup="dialog"
              className="mt-3 flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border-0 bg-primary-soft px-3.5 py-2.5 text-left font-sans text-primary transition-shadow hover:ring-2 hover:ring-inset hover:ring-primary/30">
              <Handshake size={20} className="shrink-0" aria-hidden />
              <span className="min-w-0 flex-1"><span className="block text-sm font-extrabold">{tr("Mời bạn cùng lớp đua Top", "Défiez un camarade au classement", "Invite a classmate to compete")}</span>
                <span className="block text-xs font-semibold text-ink">{tr(`Nhận đôi +${MOI_BAN.ngayVip} ngày VIP`, `+${MOI_BAN.ngayVip} jours VIP pour vous deux`, `+${MOI_BAN.ngayVip} VIP days for you both`)}</span></span>
              <ChevronRight size={18} className="shrink-0" aria-hidden />
            </button>
          )}
          {Array.isArray(bxh) && bxh.length <= 1 && <p className="m-0 mt-2 text-xs text-soft">{t("follow.rank_hint")}</p>}
        </div>
      ) : (
      <div className="mt-4">
        {ds === undefined ? (
          <p className="m-0 text-sm text-soft">{t("loading")}</p>
        ) : ds === null ? (
          <p className="m-0 text-sm text-danger">{t("follow.error")}</p>
        ) : ds.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-3 text-center">
            <Users size={28} strokeWidth={1.5} className="text-soft" />
            <p className="m-0 text-sm text-soft">{t("follow.empty")}</p>
          </div>
        ) : (
          <ul className="m-0 flex max-h-[22rem] list-none flex-col gap-1 overflow-y-auto p-0 [scrollbar-width:thin]">
            {ds.map((n) => (
              <li key={n.id} className="group flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-surface2">
                <AvatarOnline n={n} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{n.name}</span>
                  <NhanOnline n={n} />
                </span>
                <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-bold ${n.has_studied_today ? "text-ink" : "text-soft"}`}>
                  <LuaNho mau={n.has_studied_today ? mauCua(3) : MAU_TAT} className={`block h-6 w-auto ${n.has_studied_today ? "" : "opacity-60 dark:opacity-30"}`} />
                  {n.has_studied_today ? t("follow.studied") : t("follow.not_yet")}
                </span>
                <button type="button" onClick={() => bo(n.id)} aria-label={t("follow.unfollow")} title={t("follow.unfollow")}
                  className="hidden h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft transition-colors hover:text-danger group-hover:grid">
                  <UserMinus size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      )}

      {fixture === undefined && Array.isArray(goiY) && goiY.length > 0 && (
        <div className="mt-4 border-0 border-t border-solid border-line pt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="m-0 text-sm font-bold text-ink">{tr("Gợi ý theo dõi", "Suggestions", "Suggested")}</p>
            <button type="button" onClick={() => setMo(true)} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-xs font-bold text-primary hover:underline">{tr("Xem thêm", "Voir plus", "See more")}</button>
          </div>
          <ul className="m-0 mt-1 flex list-none flex-col p-0">
            {goiY.filter((n) => !daTD.has(n.id)).slice(0, 3).map((n) => (
              <DongBan key={n.id} n={n} gon phu={LY_DO(n)} onTheoDoi={(id) => { setDaTD((x) => new Set(x).add(id)); nap(); }} />
            ))}
          </ul>
        </div>
      )}
      </>)}
      </div>

      {moMang && <NetworkManager t={t} tabDau={typeof moMang === "string" ? moMang : undefined} dong={() => setMoMang(false)} onDoi={nap} />}
      {moMoi && <MoiBanHoc onDong={() => setMoMoi(false)} thu={moiFixture} />}
      {mo && <TimBan tuKhoaDau={tuKhoa} onDoi={nap} dong={() => { setMo(false); setTuKhoa(""); nap(); }} />}
    </section>
  );
}

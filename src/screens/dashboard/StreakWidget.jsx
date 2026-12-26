import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Plus, Snowflake } from "lucide-react";
import { docChuoiTuan } from "../../shared/hoatDong.js";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import MungChuoi, { mocCanMung, ghiDaMung, NutChiaSeChuoi } from "./MungChuoi.jsx";
import { mocGanNhat, mocKeTiep, mauCua, MAU_TAT } from "../../shared/anhChuoi.js";
import NgonLua from "./NgonLua.jsx";
import { SU_KIEN_XP } from "../../shared/xp.js";
import { TRANG_TIEM_QUA } from "../../shared/tiemQua.js";
import { TuiDa } from "../../shared/MonQua.jsx";

/* Widget chuỗi ngày học — trang chủ học sinh (25/09).
 *
 * Số liệu tính ở MÁY CHỦ (RPC get_student_streak, migration 095) từ
 * `attempts.finished_at`, theo giờ Việt Nam — đổi đồng hồ máy không làm chuỗi
 * dài thêm.
 *
 * Thẻ theo đúng kiểu các thẻ bên cạnh (bg-surface/80 như Card ở parts.jsx) và
 * đổi sáng/tối qua TOKEN (surface, ink, soft, line, ok) — bản đầu là thẻ đen cố
 * định, lạc giữa trang sáng (sửa 25/09). Riêng sắc cam của ngọn lửa dùng
 * `dark:` vì không có token cam.
 *
 * Ba trạng thái như ô chuỗi cũ: đang tải / không hỏi được / số thật (kể cả 0).
 * `fixture` chỉ để preview.jsx bơm dữ liệu vào. */


export default function StreakWidget({ t, fixture, ten = "" }) {
  const [d, setD] = useState(undefined);
  /* 14/11: mừng mốc chuỗi 3, 10, 30, 100, 200… (MungChuoi.jsx). Chỉ với số THẬT từ máy chủ,
     không với dữ liệu giả của preview (preview có màn riêng để xem hiệu ứng). */
  const [mung, setMung] = useState(0);
  const giam = useReducedMotion();
  const tuanRef = useRef(null);
  const thayTuan = useInView(tuanRef, { once: true, amount: 0.6 });
  useEffect(() => {
    if (fixture !== undefined || !d?.chuoi) return;
    const moc = mocCanMung(d.chuoi);
    if (moc) setMung(moc);
  }, [d, fixture]);

  useEffect(() => {
    if (fixture !== undefined) { setD(fixture); return; }
    let con = true;
    const nap = () => docChuoiTuan().then((v) => { if (con) setD((cu) => v ?? cu ?? null); });
    nap();
    window.addEventListener(SU_KIEN_XP, nap);   // vừa nạp đá hoặc khôi phục chuỗi ở ví XP
    return () => { con = false; window.removeEventListener(SU_KIEN_XP, nap); };
  }, [fixture]);

  const THU = ["s1", "s2", "s3", "s4", "s5", "s6", "s0"].map((k) => t(`cal.${k}`));
  let tre = 0;
  const giu = (i) => !!(d?.tuan?.[i] || d?.bang?.[i]);

  /* 14/11 (chủ dự án): thanh tiến độ chạy theo MỐC MỪNG 3, 10, 30, 100 rồi mỗi 100 ngày (cùng mốc với
     hiệu ứng MungChuoi). Thưởng XP mốc chuỗi 7/30/100 (migration 117) vẫn cộng ở máy chủ như cũ. */
  const chuoi = d?.chuoi ?? 0;
  const mocToi = mocKeTiep(chuoi);
  const mocTruoc = mocGanNhat(chuoi);
  const phanTram = mocToi ? ((chuoi - mocTruoc) / (mocToi - mocTruoc)) * 100 : 100;
  const conLaiBang = d?.conLaiBang ?? 0;
  const daHoc = d?.homNay != null && !!d.tuan?.[d.homNay];
  const coLeon = daHoc || (d?.homNay != null && chuoi > 0);

  return (
    <>
    {mung > 0 && <MungChuoi moc={mung} ten={ten} onDong={() => { ghiDaMung(mung); setMung(0); }} />}
    <section className="isolate w-full overflow-hidden rounded-[24px] border border-solid border-line bg-surface font-sans shadow-sm transition-colors duration-300">
      {/* Mảng đầu (23/12): nền xanh có lưới như dải đầu các trang, ngọn lửa bên phải; chưa có chuỗi thì
          nền nhạt và lửa tắt. Nền xanh, chữ trắng cố định là ngoại lệ màu có chủ ý như sân khấu trang chủ. */}
      <div className={`relative overflow-hidden px-5 pt-5 ${chuoi ? "pb-10" : "pb-5"} ${chuoi ? "bg-gradient-to-br from-[#17359E] via-[#2563EB] to-[#4338CA] text-white dark:from-[#0B132B] dark:via-[#1E3A8A] dark:to-[#312E81]" : "bg-surface2 text-ink"}`}>
        {chuoi > 0 && <span aria-hidden className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px]" />}
        <span aria-hidden className="pointer-events-none absolute right-4 top-4 w-[92px]">
          <NgonLua key={chuoi ? "chay" : "tat"} mau={chuoi ? mauCua(chuoi) : MAU_TAT} id="o-chuoi" dong={chuoi > 0 && !giam} className="block h-auto w-full" />
        </span>
        <p className={`relative m-0 text-sm font-bold ${chuoi ? "text-white/90" : "text-soft"}`}>{t("dash.streak")}</p>
        {d === undefined ? (
          <p className="relative m-0 mt-2 text-sm text-soft">{t("dash.streak_loading")}</p>
        ) : d === null ? (
          <p className="relative m-0 mt-2 text-sm text-soft">{t("dash.streak_error")}</p>
        ) : (
          <>
            <p className="relative m-0 mt-1 flex items-baseline gap-2">
              <span className="text-6xl font-extrabold leading-none tabular-nums">{d.chuoi}</span>
              <span className="text-base font-bold">{t("dash.streak_days")}</span>
            </p>
            {mocToi && (
              <div className="relative mt-5">
                <div className={`h-2 overflow-hidden rounded-full ${chuoi ? "bg-white/25" : "bg-line"}`}>
                  <div className={`h-full rounded-full transition-[width] duration-700 ${chuoi ? "bg-white" : "bg-orange-500"}`} style={{ width: `${phanTram}%` }} />
                </div>
                <p className="m-0 mt-1.5 text-xs font-bold">
                  {tr(`Còn ${mocToi - d.chuoi} ngày tới mốc ${mocToi} ngày`, `Encore ${mocToi - d.chuoi} j avant le palier de ${mocToi} jours`, `${mocToi - d.chuoi} days to the ${mocToi}-day milestone`)}
                </p>
              </div>
            )}
            {d.chuoi > 0 && (
              <div className="relative mt-4">
                <NutChiaSeChuoi so={d.chuoi} ten={ten} toi gon trai />
              </div>
            )}
          </>
        )}
        {/* Sóng ở chân, như màn mừng và ảnh story. */}
        {chuoi > 0 && (
          <svg aria-hidden viewBox="0 0 400 28" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-px block h-6 w-full">
            <path d="M0 12 C70 -4 140 2 210 12 C280 22 340 20 400 6 V28 H0 Z" fill="#ffffff" opacity="0.25" />
            <path d="M0 20 C80 6 150 8 220 18 C290 28 350 24 400 14 V28 H0 Z" className="fill-surface" />
          </svg>
        )}
      </div>

      <div className={`px-5 pb-5 ${chuoi ? "pt-4" : "pt-5"}`}>
        {/* Tuần là một SỢI XÍCH dấu tích (chủ dự án chọn giữ, đừng thay bằng hình lửa): ngày giữ được chuỗi nối liền
            nhau. Huy hiệu cùng màu ngọn lửa; nhịp hiệu ứng ở base.css (`mcf-tuan`). */}
        <div ref={tuanRef} data-chay={thayTuan ? "" : undefined} className="mcf-tuan grid grid-cols-7">
          {THU.map((ten, i) => {
            const xong = !!d?.tuan?.[i];
            const bang = !xong && !!d?.bang?.[i];
            const homNay = d?.homNay === i;
            const con = xong || bang;
            return (
              <div key={i} className="flex flex-col items-center gap-2" style={con ? { "--tre": `${0.2 * tre++}s` } : undefined}>
                <span className="relative flex w-full justify-center">
                  {i < 6 && <span aria-hidden className="absolute left-1/2 top-1/2 -mt-[3px] h-1.5 w-full bg-primary-soft" />}
                  {i < 6 && giu(i) && giu(i + 1) && <span aria-hidden className="mcf-tich-day absolute left-1/2 top-1/2 -mt-[3px] h-1.5 w-full bg-gradient-to-r from-orange-500 to-amber-400" />}
                  <span className="relative grid aspect-square w-9 max-w-[88%] place-items-center">
                    {con && <span aria-hidden className={`mcf-tich-toa absolute inset-0 rounded-full ${xong ? "bg-orange-400" : "bg-sky-400"}`} />}
                    {homNay && <span aria-hidden className={`mcf-tich-tho absolute inset-0 rounded-full ${xong ? "bg-orange-400" : "bg-primary"}`} />}
                    {con ? (
                      <span className={`mcf-tich-bat absolute inset-0 grid place-items-center overflow-hidden rounded-full text-white ${xong
                        ? "bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 shadow-[0_4px_12px_rgba(249,115,22,0.4),inset_0_0_0_2px_rgba(255,255,255,0.35)]"
                        : "bg-gradient-to-br from-sky-400 to-blue-600 shadow-[0_4px_12px_rgba(37,99,235,0.3),inset_0_0_0_2px_rgba(255,255,255,0.35)]"}`}>
                        {xong ? (
                          <svg viewBox="0 0 24 24" className="block h-[58%] w-[58%]" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path className="mcf-tich-ve" pathLength="1" d="M4.5 12.8 L9.7 18 L19.5 7" />
                          </svg>
                        ) : <Snowflake size={18} strokeWidth={2.5} aria-hidden />}
                        <span aria-hidden className="mcf-tich-bong absolute inset-y-0 left-0 w-2/5 bg-white/35" />
                      </span>
                    ) : homNay ? (
                      <span className="absolute inset-0 grid place-items-center rounded-full border-[3px] border-solid border-primary bg-surface"><span className="h-2.5 w-2.5 rounded-full bg-primary" /></span>
                    ) : (
                      <span className="absolute inset-0 grid place-items-center rounded-full bg-primary-soft"><span className="h-2 w-2 rounded-full bg-primary/25" /></span>
                    )}
                  </span>
                </span>
                <span className={`text-xs ${homNay ? "font-extrabold text-primary" : con ? "font-bold text-ink" : "text-soft"}`}>{ten}</span>
                {con && <span className="sr-only">{xong ? tr("đã học", "étudié", "studied") : tr("Ngày đóng băng", "Jour gelé", "Frozen day")}</span>}
              </div>
            );
          })}
        </div>

        {d?.chuoi === 0 && <p className="m-0 mt-3 text-xs text-soft">{t("dash.streak_zero")}</p>}

        {/* Một bệ chung: Léon khen hoặc nhắc (09/10), bên dưới là lượt đóng băng (13/10: 5 lần mỗi tháng, tự dùng
            khi lỡ một ngày). */}
        {d && (coLeon || d.conLaiBang != null) && (
          <div className={`rounded-[20px] bg-primary-soft ${coLeon ? "mt-7" : "mt-5"}`}>
            {coLeon && (
              <div className="flex items-end gap-2 px-3">
                <span className="-mt-3 shrink-0"><Leon cam={daHoc ? "yeah" : "buon"} size={76} className="block" /></span>
                <p className="m-0 min-w-0 self-center py-3 text-[13px] font-medium leading-snug text-ink [&_em]:block [&_em]:text-lg [&_em]:font-extrabold [&_em]:not-italic [&_em]:text-primary">
                  {daHoc
                    ? tr(<><em>C'est super !</em> Hôm nay xong rồi.</>, <><em>C'est super !</em> C'est fait pour aujourd'hui.</>, <><em>C'est super !</em> Done for today.</>)
                    : conLaiBang > 0
                      ? tr(<><em>Allez !</em> Hôm nay chưa học đó.</>, <><em>Allez !</em> Pas encore étudié aujourd'hui.</>, <><em>Allez !</em> No study yet today.</>)
                      : tr(<><em>Ohlala !</em> Hết Đá Đóng Băng, học ngay kẻo tắt chuỗi!</>, <><em>Ohlala !</em> Plus de Pierre de gel : étudie vite pour garder ta série !</>, <><em>Ohlala !</em> No Freeze Stones left: study now to save your streak!</>)}
                </p>
              </div>
            )}
            {d.conLaiBang != null && (
              <div className={`px-4 pb-4 pt-3 ${coLeon ? "border-0 border-t border-solid border-primary/15" : ""}`} title={tr("Lỡ một ngày thì một viên Đá Đóng Băng tự dùng để giữ chuỗi. Túi chứa tối đa 3 viên. Đầu tháng mà túi trống thì bạn nhận lại 1 viên.", "Un jour manqué utilise automatiquement une Pierre de gel pour garder la série. Trois au maximum. Si vous n'en avez plus, une est offerte au début du mois.", "A missed day automatically uses one Freeze Stone to keep your streak. You can hold up to 3. If you run out, you get 1 back at the start of the month.")}>
                <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <p className="m-0 text-xs font-bold text-ink">
                    {tr(`Đá Đóng Băng: còn ${conLaiBang}/${d.bangMoiThang}`, `Pierres de gel : ${conLaiBang}/${d.bangMoiThang}`, `Freeze Stones: ${conLaiBang}/${d.bangMoiThang} left`)}
                  </p>
                  {conLaiBang < d.bangMoiThang && (
                    <Link to={`${TRANG_TIEM_QUA}?muc=chuoi`} className="inline-flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-xs font-bold text-primary no-underline hover:underline"><Plus size={13} aria-hidden /> {tr("Nạp bằng XP", "Ajouter avec des XP", "Refill with XP")}</Link>
                  )}
                </div>
                <div className="mt-2"><TuiDa so={conLaiBang} tong={d.bangMoiThang ?? 0} /></div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
    </>
  );
}

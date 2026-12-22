import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Swords, X, Timer, Trophy, Hourglass, Play, Send, Check, ListChecks, Search, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";
import XemLaiDau from "./XemLaiDau.jsx";
import { HinhIcons8 } from "./hinhTuVung.jsx";
import { KhungDau, MatDe, OChon, NUT_CHINH, NUT_PHU } from "./matDau.jsx";
import { phat } from "../../shared/amThanh.js";
import { Avatar } from "../../shared/avatars.jsx";
import { docDangTheoDoi } from "../../shared/xp.js";
import { dsThachDau, layDe, nopThachDau, dsChuDe, taoThachDauChuDe, xemLaiThachDau } from "../../shared/thachDau.js";
import { useT, tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import NutTieng from "../../shared/NutTieng.jsx";
import { MAU_BO, MUC_BO, mauCuaBo, hinhBo } from "../../shared/mauBo.js";

/* Thách đấu bạn bè (30/09) — hai người làm CÙNG một đề 8 câu rút từ một bộ
 * flashcard; ai đúng nhiều hơn thắng, bằng nhau thì ai nhanh hơn thắng.
 *
 * Màn này KHÔNG biết đáp án và KHÔNG tự tính giờ: máy chủ phát đề, bấm giờ từ
 * lúc gọi layDe(), và chấm khi nộp (migration 111). Đồng hồ trên màn hình chỉ
 * để người chơi nhìn — con số tính thắng thua là con số máy chủ trả về.
 *
 * Làm lại 09/10: đấu trường có Léon, chọn bạn bằng ảnh đại diện, đếm ngược
 * 3-2-1 trước trận (gọi layDe() SAU khi đếm xong, để 3 giây đếm ngược không
 * bị máy chủ tính vào giờ làm bài), phím 1–4, màn kết quả có pháo giấy, âm
 * thanh dùng chung shared/amThanh.js.
 *
 * Làm lại 23/12 cho đồng bộ với Flashcard: mỗi CHỦ ĐỀ là một tấm thẻ mang màu (cùng dáng thư viện và màn học, mảnh
 * chung ở matDau.jsx). Trận đến lượt mình lên đầu trang; soạn lời thách là đặt thẻ lên bàn, gửi thì thẻ bay đi.
 */

/* Mọi lời gọi máy chủ đi qua đây để /preview.html thay được bằng dữ liệu giả (prop `api`). */
const API = { ds: dsThachDau, ban: docDangTheoDoi, chuDe: dsChuDe, tao: taoThachDauChuDe, layDe, nop: nopThachDau, xemLai: xemLaiThachDau };
const NAY = "ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none";
const boDauCd = (x) => (x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const tenChuDe = (d) => (d.chu_de_ten ? tr(d.chu_de_ten.vi, d.chu_de_ten.fr, d.chu_de_ten.en) : d.bo);

const phutGiay = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/* "thang" | "thua" | "hoa" | null (chưa đủ hai bên) */
function ketCuc(d) {
  if (!d.toi_xong || !d.ho_xong || d.ho_dung == null) return null;
  if (d.toi_dung !== d.ho_dung) return d.toi_dung > d.ho_dung ? "thang" : "thua";
  if (d.toi_giay !== d.ho_giay) return d.toi_giay < d.ho_giay ? "thang" : "thua";
  return "hoa";
}

/* 15/11 (chủ dự án): gộp vào màn Flashcard thành tab « Thách đấu »; `nhung` = đang nằm trong tab đó
   (không nút quay lại, không lề riêng). Màn đấu và xem lại đi qua portal: vỏ trượt của BoTheApp có
   transform nên `fixed` bên trong sẽ bị neo theo vỏ thay vì cửa sổ. */
export default function ThachDau({ nhung = false, api = API }) {
  const t = useT();
  const [ds, setDs] = useState(undefined);      // undefined = đang tải, null = lỗi
  const [ban, setBan] = useState(undefined);
  const [bo, setBo] = useState(undefined);      // danh sách CHỦ ĐỀ (giữ tên biến cũ)
  const [chonBan, setChonBan] = useState("");
  const [chonBo, setChonBo] = useState("");
  const [timCd, setTimCd] = useState("");
  const [baoLoi, setBaoLoi] = useState("");
  const [dangTao, setDangTao] = useState(false);
  const [vuaGui, setVuaGui] = useState(false);
  const [tran, setTran] = useState(null);       // { id, doi, bo }
  /* Xem lại câu sai (15/10): { id, doi } của trận đang xem lại. */
  const [xemLai, setXemLai] = useState(null);

  const tai = useCallback(() => api.ds().then(setDs), [api]);
  useEffect(() => {
    tai();
    api.ban().then(setBan);
    api.chuDe().then((d) => setBo(d ? d.filter((x) => x.so_the >= 4) : null));
  }, [tai, api]);

  const loiChu = (m) => t(`duel.err_${m}`) === `duel.err_${m}` ? t("duel.err_generic", { msg: m }) : t(`duel.err_${m}`);

  /* Thành tích tính từ danh sách thật (quy tắc 1). */
  const { denLuot, dangCho, daXong, thanhTich } = useMemo(() => {
    const k = { denLuot: [], dangCho: [], daXong: [], thanhTich: { thang: 0, thua: 0, hoa: 0 } };
    for (const d of ds || []) {
      const kc = ketCuc(d);
      if (kc) { k.daXong.push(d); k.thanhTich[kc]++; } else (d.toi_xong ? k.dangCho : k.denLuot).push(d);
    }
    return k;
  }, [ds]);
  /* Màu theo vị trí chủ đề trong danh sách đầy đủ, nên cùng một chủ đề luôn cùng màu ở mọi chỗ của màn này. */
  const mat = useCallback((ma) => {
    const i = Array.isArray(bo) ? bo.findIndex((c) => c.ma === ma) : -1;
    return { ...MAU_BO[i < 0 ? "xanh" : mauCuaBo(i)], hinh: hinhBo({ chuDe: ma }) };
  }, [bo]);

  const tao = async () => {
    if (!chonBan || !chonBo) { phat("sai"); setBaoLoi(t("duel.pick_both")); return; }
    setDangTao(true); setBaoLoi("");
    const r = await api.tao(chonBan, chonBo);
    setDangTao(false);
    if (r.loi) { phat("sai"); setBaoLoi(loiChu(r.loi)); return; }
    phat("combo"); setVuaGui(true); setTimeout(() => setVuaGui(false), 2400);
    setChonBan(""); setChonBo("");
    await tai();
  };

  const choi = (d) => { setBaoLoi(""); phat("bam"); setTran({ id: d.id, doi: d.doi_phuong?.name, avatar: d.doi_phuong?.avatar, bo: tenChuDe(d), mat: mat(d.chu_de), hoXong: d.ho_xong }); };
  const moXemLai = (d) => { phat("bam"); setXemLai({ id: d.id, doi: d.doi_phuong?.name, mat: mat(d.chu_de) }); };
  const banChon = (ban || []).find((b) => b.id === chonBan);
  const cdChon = (bo || []).find((c) => c.ma === chonBo);
  const k = boDauCd(timCd.trim());
  const dsCd = (bo || []).filter((c) => !k || [c.ten_vi, c.ten_fr, c.ten_en].some((x) => boDauCd(x).includes(k)));

  return (
    <MotionConfig reducedMotion="user">
    <div className={nhung ? "pb-10" : "mx-auto max-w-6xl px-4 pb-24 pt-6"}>
      {!nhung && <Link to="/etudiant/tro-choi" className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-soft no-underline hover:text-ink"><ArrowLeft size={16} /> {tr("Trò chơi", "Jeux", "Games")}</Link>}
      {/* 15/11 (chủ dự án): trong tab Thách đấu của Flashcard thì bỏ khối đầu trang này. */}
      {!nhung && <DaiDauTrang kieu="tro_choi" cam="gian" gon phai={<NutTieng />} tieuDe={t("nav.duel")} moTa={t("duel.subtitle")} />}

      {ds === undefined ? (
        <div role="status" aria-label={tr("Đang tải…", "Chargement…", "Loading…")} className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <span key={i} className="block h-40 animate-pulse rounded-3xl bg-surface2 motion-reduce:animate-none" />)}</div>
      ) : (
      <>
      {/* ── Đến lượt mình: việc duy nhất đang có người chờ, nên lên đầu ── */}
      {denLuot.length > 0 && (
        <section className="mb-8">
          <h2 className="m-0 text-lg font-extrabold tracking-tight text-ink">{t("duel.your_turn")}</h2>
          <div className="grid gap-x-5 gap-y-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {denLuot.map((d, i) => <TheTran key={d.id} d={d} i={i} mat={mat(d.chu_de)} onChoi={() => choi(d)} t={t} />)}
          </div>
        </section>
      )}

      {/* ── Lời thách mới ── */}
      <section className="mcf-cau-vao mb-8 rounded-[1.75rem] border border-solid border-line bg-surface p-5 shadow-sm max-sm:p-4">
        <h2 className="m-0 text-lg font-extrabold tracking-tight text-ink">{t("duel.new")}</h2>
        <p className="m-0 mt-1 text-sm text-soft">{tr("Hai bên làm cùng 10 câu ngẫu nhiên. Đúng nhiều hơn thì thắng, bằng nhau thì ai nhanh hơn thắng.", "Les mêmes 10 questions pour les deux. Le plus de bonnes réponses gagne, puis le plus rapide.", "Same 10 random questions for both. Most correct wins, then the fastest.")}</p>
        {ban === null || bo === null ? (
          <p className="m-0 mt-4 text-sm text-danger">{t("duel.load_error")}</p>
        ) : Array.isArray(ban) && !ban.length ? (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-surface2 p-4">
            <Leon cam="hum" size={64} />
            <p className="m-0 text-sm text-ink">{t("duel.no_friends")}</p>
          </div>
        ) : (
          /* min-w-0 ở mọi cột: grid item mặc định min-width auto nên dải bạn cuộn ngang từng đẩy cả khối tràn viền (18/10). */
          <div className="mt-5 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="grid min-w-0 content-start gap-5">
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-bold text-ink">{t("duel.pick_friend")}</h3>
                <div className="no-scrollbar -mx-1 mt-1 flex min-w-0 gap-1 overflow-x-auto px-1 py-1.5">
                  {(ban || []).map((b) => {
                    const dang = chonBan === b.id;
                    return (
                      <button key={b.id} type="button" onClick={() => { phat("bam"); setChonBan(b.id); }} aria-pressed={dang} title={b.name}
                        className={"flex w-20 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-0 px-1.5 py-2.5 font-sans outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary " + (dang ? "bg-primary-soft" : "bg-transparent hover:bg-surface2")}>
                        <span className={"relative rounded-full transition-transform duration-300 " + NAY + (dang ? " scale-110 ring-2 ring-primary ring-offset-2 ring-offset-surface" : "")}>
                          <Avatar khoa={b.avatar || ""} ten={b.name} size={46} dungYen />
                        </span>
                        <span className={"w-full truncate text-center text-xs font-bold " + (dang ? "text-primary" : "text-ink")}>{b.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-sm font-bold text-ink">{tr("Chọn chủ đề", "Choisissez un thème", "Pick a topic")}</h3>
                  <label className="flex w-full items-center gap-1.5 rounded-xl border border-solid border-line bg-surface px-2.5 py-2 focus-within:border-primary sm:w-56">
                    <Search size={14} className="shrink-0 text-soft" />
                    <input value={timCd} onChange={(e) => setTimCd(e.target.value)} placeholder={tr("Tìm chủ đề…", "Chercher un thème…", "Search topics…")}
                      className="min-w-0 flex-1 border-0 bg-transparent font-sans text-sm text-ink outline-none" />
                    {timCd && <button type="button" onClick={() => setTimCd("")} aria-label={tr("Xoá", "Effacer", "Clear")} className="cursor-pointer border-0 bg-transparent p-0 text-soft"><X size={14} /></button>}
                  </label>
                </div>
                <div className="-mx-1.5 mt-1.5 grid max-h-[24.5rem] min-w-0 content-start gap-4 overflow-y-auto overscroll-contain p-1.5">
                  {[["tu_vung", tr("Từ vựng", "Vocabulaire", "Vocabulary")], ["ngu_phap", tr("Ngữ pháp và diễn đạt", "Grammaire et expression", "Grammar and expression")]].map(([nhom, nhan]) => {
                    const trong = dsCd.filter((c) => c.nhom === nhom);
                    if (!trong.length) return null;
                    return (
                      <div key={nhom} className="min-w-0">
                        <p className="m-0 mb-1.5 text-[13px] font-semibold text-soft">{nhan}</p>
                        <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3">
                          {trong.map((c) => {
                            const dang = chonBo === c.ma, m = mat(c.ma);
                            return (
                              <button key={c.ma} type="button" onClick={() => { phat("lat"); setChonBo(c.ma); }} aria-pressed={dang}
                                className={"relative flex min-h-[5.5rem] min-w-0 cursor-pointer flex-col justify-between gap-2 rounded-2xl border-0 p-3 text-left font-sans outline-none transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-primary/50 " + NAY + (dang ? " ring-[3px] ring-primary ring-offset-2 ring-offset-surface" : "")} style={{ background: m.nen, color: MUC_BO }}>
                                <span className="line-clamp-2 text-sm font-extrabold leading-tight">{tr(c.ten_vi, c.ten_fr, c.ten_en)}</span>
                                <span className="flex items-end justify-between gap-2">
                                  <span className="text-xs font-semibold">{c.so_the} {tr("thẻ", "cartes", "cards")}</span>
                                  {dang ? <span className="grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: m.dam }}><Check size={14} strokeWidth={3} /></span> : <HinhIcons8 id={m.hinh} size={24} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  {k && !dsCd.length && <p className="m-0 text-sm text-soft">{tr("Không có chủ đề nào khớp.", "Aucun thème trouvé.", "No matching topic.")}</p>}
                </div>
              </div>
            </div>

            {/* Bàn đấu: thẻ chủ đề đặt xuống đây, gửi đi thì bay khỏi bàn. */}
            <div className="flex min-w-0 flex-col gap-3 self-start lg:sticky lg:top-4">
              <div className="relative h-56 max-sm:h-48">
                <div className="absolute inset-0 grid place-items-center rounded-3xl border-2 border-dashed border-line px-8 text-center text-sm font-semibold text-soft">
                  {vuaGui ? tr("Đã gửi lời thách đấu!", "Défi envoyé !", "Challenge sent!") : tr("Chọn một chủ đề để đặt thẻ xuống bàn", "Choisissez un thème pour poser la carte", "Pick a topic to lay the card down")}
                </div>
                <AnimatePresence custom={vuaGui} initial={false}>
                  {cdChon && (
                    <motion.div key={cdChon.ma} custom={vuaGui} variants={THE_BAN} initial="vao" animate="dung" exit="ra"
                      className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-3xl px-6 pb-16 pt-6 text-center shadow-[0_14px_30px_rgba(27,32,51,0.20)]" style={{ background: mat(cdChon.ma).nen, color: MUC_BO }}>
                      <span aria-hidden className="absolute left-4 top-4"><HinhIcons8 id={mat(cdChon.ma).hinh} size={32} /></span>
                      <span className="line-clamp-3 text-xl font-extrabold leading-tight tracking-tight [text-wrap:balance]">{tr(cdChon.ten_vi, cdChon.ten_fr, cdChon.ten_en)}</span>
                      <span className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-2xl bg-white/60 px-3 py-2 text-[13px] font-extrabold">
                        <span className="shrink-0">{t("duel.me")}</span><Swords size={15} className="shrink-0" />
                        {banChon ? <><Avatar khoa={banChon.avatar || ""} ten={banChon.name} size={24} dungYen /><span className="min-w-0 truncate">{banChon.name}</span></> : <span>?</span>}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button type="button" onClick={tao} disabled={dangTao} className={NUT_CHINH + " w-full"}>
                {vuaGui ? <><Check size={17} strokeWidth={3} />{tr("Đã gửi", "Envoyé", "Sent")}</> : <><Send size={16} />{dangTao ? t("duel.sending") : t("duel.send")}</>}
              </button>
              {baoLoi && <p className="mcf-rung m-0 text-sm font-semibold text-danger" role="alert">{baoLoi}</p>}
            </div>
          </div>
        )}
      </section>

      {/* ── Các trận khác ── */}
      {ds === null ? (
        <p className="m-0 text-sm text-danger">{t("duel.load_error")}</p>
      ) : !ds.length ? (
        <div className="flex flex-col items-center py-6 text-center">
          <Leon cam="buon-ngu" size={110} />
          <p className="m-0 mt-3 text-sm text-soft">{t("duel.empty")}</p>
        </div>
      ) : (
        <>
          {dangCho.length > 0 && (
            <section className="mb-8">
              <h2 className="m-0 mb-2 text-lg font-extrabold tracking-tight text-ink">{t("duel.waiting")}</h2>
              <BangTran>{dangCho.map((d) => <Dong key={d.id} d={d} mat={mat(d.chu_de)} onXemLai={() => moXemLai(d)} t={t} />)}</BangTran>
            </section>
          )}
          {daXong.length > 0 && (
            <section>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="m-0 text-lg font-extrabold tracking-tight text-ink">{tr("Đã đấu", "Terminés", "Finished")}</h2>
                <p className="m-0 flex gap-4 text-sm font-bold tabular-nums">
                  <span className="text-ok">{thanhTich.thang} {tr("thắng", "gagnés", "won")}</span><span className="text-danger">{thanhTich.thua} {tr("thua", "perdus", "lost")}</span><span className="text-soft">{thanhTich.hoa} {tr("hoà", "nuls", "drawn")}</span>
                </p>
              </div>
              <BangTran>{daXong.map((d) => <Dong key={d.id} d={d} mat={mat(d.chu_de)} onXemLai={() => moXemLai(d)} t={t} />)}</BangTran>
            </section>
          )}
        </>
      )}
      </>
      )}

      {tran && createPortal(
        <ManDau tran={tran} t={t} loiChu={loiChu} api={api}
          onDong={() => { setTran(null); tai(); }}
          onXemLai={() => { setXemLai({ id: tran.id, doi: tran.doi, mat: tran.mat }); setTran(null); tai(); }} />,
        document.body,
      )}
      {xemLai && createPortal(<XemLaiDau tranId={xemLai.id} doi={xemLai.doi} mat={xemLai.mat} doc={api.xemLai} onDong={() => setXemLai(null)} />, document.body)}
    </div>
    </MotionConfig>
  );
}

const THE_BAN = {
  vao: { y: -36, rotate: -7, scale: 1.06, opacity: 0 },
  dung: { y: 0, rotate: 0, scale: 1, opacity: 1, transition: { type: "spring", stiffness: 330, damping: 22 } },
  ra: (gui) => (gui
    ? { x: 260, y: -190, rotate: 24, scale: 0.6, opacity: [1, 1, 0], pointerEvents: "none", transition: { duration: 0.55, ease: [0.5, 0, 0.75, 0.4] } }
    : { scale: 0.96, opacity: 0, pointerEvents: "none", transition: { duration: 0.14 } }),
};

/* Trận đến lượt mình: chồng thẻ như ở thư viện, tấm trắng phía sau nói AI đang chờ. Cả tấm là nút chơi. */
function TheTran({ d, i, mat, onChoi, t }) {
  const ten = d.doi_phuong?.name;
  return (
    <button type="button" onClick={onChoi} className="mcf-cau-vao group relative block w-full cursor-pointer border-0 bg-transparent p-0 pb-2 pt-12 text-left font-sans outline-none" style={{ animationDelay: `${Math.min(i, 8) * 45}ms`, color: MUC_BO }}>
      <span aria-hidden className={"absolute inset-x-4 bottom-0 top-20 rounded-3xl transition-transform duration-300 group-hover:translate-y-1.5 " + NAY} style={{ background: `color-mix(in srgb, ${mat.nen} 72%, ${mat.dam})` }} />
      <span className={"absolute inset-x-3 top-2 flex h-24 -rotate-1 items-start gap-2 rounded-3xl px-4 pt-2 shadow-[0_4px_12px_rgba(27,32,51,0.14)] transition-transform duration-300 group-hover:-translate-y-2 group-hover:-rotate-2 " + NAY} style={{ background: `color-mix(in srgb, ${mat.nen} 7%, #FFFFFF)` }}>
        <Avatar khoa={d.doi_phuong?.avatar || ""} ten={ten} size={26} dungYen />
        <span className="min-w-0 truncate pt-0.5 text-sm font-bold">{d.toi_thach ? t("duel.you_vs", { ten }) : t("duel.vs_you", { ten })}</span>
      </span>
      <span className={"relative flex h-36 flex-col justify-between overflow-hidden rounded-3xl p-5 shadow-[0_10px_22px_rgba(27,32,51,0.16)] transition-transform duration-300 group-hover:translate-y-0.5 group-focus-visible:ring-4 group-focus-visible:ring-primary group-active:scale-[0.98] " + NAY} style={{ background: mat.nen }}>
        <span className="flex items-start justify-between gap-3">
          <span className="line-clamp-2 text-xl font-extrabold leading-tight tracking-tight">{tenChuDe(d)}</span>
          <span aria-hidden className="shrink-0"><HinhIcons8 id={mat.hinh} size={32} /></span>
        </span>
        <span className="flex items-center justify-between gap-3 text-[13px] font-bold">
          <span>{d.ho_xong ? tr(`${ten} đã chơi xong`, `${ten} a déjà joué`, `${ten} has played`) : tr("Chưa ai chơi", "Personne n'a joué", "Nobody has played")}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-extrabold text-white" style={{ background: mat.dam }}><Play size={13} fill="currentColor" />{t("duel.play")}</span>
        </span>
      </span>
    </button>
  );
}

const BangTran = ({ children }) => <ul className="m-0 list-none overflow-hidden rounded-[1.75rem] border border-solid border-line bg-surface p-2 shadow-sm">{children}</ul>;

/* Một trận mình đã chơi. Bên thắng in đậm, có cúp; hai điểm nằm cạnh nhau để so bằng mắt. */
function Dong({ d, mat, onXemLai, t }) {
  const kc = ketCuc(d);
  const ten = d.doi_phuong?.name;
  const ben = (nhan, dung, giay, thang, xong = true) => (
    <span className={"flex min-w-0 flex-col " + (kc && !thang ? "text-soft" : "text-ink")}>
      <span className="flex items-center gap-1 text-xs font-semibold"><span className="min-w-0 truncate">{nhan}</span>{thang && <Trophy size={12} className="shrink-0 text-warn" />}</span>
      {xong && dung != null
        ? <span className="whitespace-nowrap text-sm font-extrabold tabular-nums">{dung}/{d.tong}<span className="ml-1.5 text-xs font-semibold text-soft">{phutGiay(giay)}</span></span>
        : <span className="inline-flex items-center gap-1 text-sm font-semibold text-soft"><Hourglass size={12} />{t("duel.not_played")}</span>}
    </span>
  );
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-surface2">
      <span className="relative shrink-0">
        <span aria-hidden className="grid h-14 w-11 -rotate-3 place-items-center rounded-xl shadow-sm" style={{ background: mat.nen }}><HinhIcons8 id={mat.hinh} size={24} /></span>
        <span className="absolute -bottom-1 -right-3 rounded-full ring-2 ring-surface"><Avatar khoa={d.doi_phuong?.avatar || ""} ten={ten} size={26} dungYen /></span>
      </span>
      <span className="ml-2 min-w-0 flex-1 basis-32 sm:basis-40">
        <span className="block truncate text-sm font-extrabold text-ink">{tenChuDe(d)}</span>
        <span className="block truncate text-[13px] text-soft">{d.toi_thach ? t("duel.you_vs", { ten }) : t("duel.vs_you", { ten })}</span>
      </span>
      <span className="grid w-56 grid-cols-2 gap-4 max-sm:order-1 max-sm:w-auto max-sm:flex-1 max-sm:basis-44 max-sm:gap-2">
        {ben(t("duel.me"), d.toi_dung, d.toi_giay, kc === "thang")}{ben(ten, d.ho_dung, d.ho_giay, kc === "thua", d.ho_xong)}
      </span>
      {kc && <span className={"w-14 rounded-full py-1 text-center text-xs font-extrabold " + (kc === "thang" ? "bg-ok-soft text-ok" : kc === "thua" ? "bg-danger-soft text-danger" : "bg-surface2 text-ink")}>{t(kc === "thang" ? "duel.win" : kc === "thua" ? "duel.lose" : "duel.draw")}</span>}
      <button type="button" onClick={onXemLai} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-[13px] max-sm:order-2 font-bold text-ink transition-colors hover:border-primary hover:text-primary"><ListChecks size={14} />{tr("Xem lại", "Revoir", "Review")}</button>
    </li>
  );
}

/* Pháo giấy (giống màn Lộ trình). */
function PhaoGiay({ n = 22 }) {
  const mau = ["#22c55e", "#f59e0b", "#3b82f6", "#ef4444", "#a855f7", "#06b6d4"];
  const manh = useMemo(() => Array.from({ length: n }, (_, k) => {
    const goc = (k / n) * Math.PI * 2 + Math.random() * 0.4;
    const xa = 80 + Math.random() * 90;
    return { k, c: mau[k % mau.length], dx: `${Math.cos(goc) * xa}px`, dy: `${Math.sin(goc) * xa - 30}px`, r: `${Math.random() * 540 - 270}deg` };
  }), [n]);
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {manh.map((m) => <span key={m.k} className="mcf-phao absolute h-2.5 w-2.5 rounded-[2px]" style={{ background: m.c, "--dx": m.dx, "--dy": m.dy, "--r": m.r }} />)}
    </span>
  );
}

/* Màn đấu phủ kín. Không báo đúng/sai từng câu — màn này không có đáp án. */
function ManDau({ tran, onDong, onXemLai, t, loiChu, api }) {
  const [dem, setDem] = useState(3);           // 3,2,1,0(GO),-1 = đang chơi
  const [cauDe, setCauDe] = useState(null);    // null = chưa lấy · [] · {loi}
  const [i, setI] = useState(0);
  const [traLoi, setTraLoi] = useState([]);
  const [giay, setGiay] = useState(0);
  const [kq, setKq] = useState(null);          // null | "dang" | {dung,tong,giay} | {loi}
  const [vuaChon, setVuaChon] = useState(null);

  /* Đếm ngược rồi mới lấy đề: máy chủ bấm giờ từ layDe(). */
  useEffect(() => {
    phat("batDau");
    const h = [setTimeout(() => setDem(2), 350), setTimeout(() => setDem(1), 700), setTimeout(() => setDem(0), 1050),
      setTimeout(async () => {
        const r = await api.layDe(tran.id);
        if (r.loi) setCauDe({ loi: r.loi });
        else if (!r.cau.length) setCauDe({ loi: "BO_QUA_IT_THE" });
        else setCauDe(r.cau);
        setDem(-1);
      }, 1500)];
    return () => h.forEach(clearTimeout);
  }, [tran.id, api]);

  const dangChoi = dem < 0 && Array.isArray(cauDe) && !kq;
  useEffect(() => {
    if (!dangChoi) return undefined;
    const h = setInterval(() => setGiay((n) => n + 1), 1000);
    return () => clearInterval(h);
  }, [dangChoi]);

  useEffect(() => {
    if (!kq || kq === "dang") return;
    if (kq.loi) { phat("sai"); return; }
    phat(kq.tong && kq.dung / kq.tong >= 0.7 ? "thang" : "nop");
  }, [kq]);

  const chon = async (viTri) => {
    if (vuaChon !== null || !Array.isArray(cauDe)) return;
    phat("bam");
    setVuaChon(viTri);
    const moi = [...traLoi, viTri];
    await new Promise((r) => setTimeout(r, 220));   // để thấy ô vừa bấm sáng lên
    setTraLoi(moi); setVuaChon(null);
    if (i + 1 < cauDe.length) { phat("tiep"); setI(i + 1); return; }
    setKq("dang");
    setKq(await api.nop(tran.id, moi));
  };

  const refPhim = useRef(chon);
  refPhim.current = chon;
  useEffect(() => {
    const k = (e) => {
      if (e.key === "Escape") { onDong(); return; }
      if (/^[1-4]$/.test(e.key)) refPhim.current(Number(e.key) - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onDong]);

  const tong = Array.isArray(cauDe) ? cauDe.length : 8;
  const cau = Array.isArray(cauDe) ? cauDe[i] : null;
  const con = tong - i - 1;
  const loi = cauDe?.loi ?? kq?.loi;

  return (
    <MotionConfig reducedMotion="user">
    <KhungDau nen={tran.mat.nen} onDong={onDong} phan={(kq ? tong : i) / tong}
      dau={<><span className="shrink-0">{t("duel.me")}</span><Swords size={16} className="shrink-0 text-soft" /><Avatar khoa={tran.avatar || ""} ten={tran.doi} size={30} dungYen /><span className="min-w-0 truncate">{tran.doi}</span></>}
      cuoi={<><span className="inline-flex items-center gap-1.5 rounded-full bg-surface2 px-3 py-1.5 text-sm font-extrabold tabular-nums"><Timer size={15} />{phutGiay(kq?.giay ?? giay)}</span><NutTieng /></>}>
        {dem >= 0 ? (
          /* Đếm ngược: mỗi số là một lá bài lật ra. */
          <div className="m-auto flex flex-col items-center gap-6 text-center">
            <div className="flex items-center gap-5 max-sm:gap-3">
              <motion.span initial={{ x: -90, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}><Leon cam="gian" size={104} className="max-sm:!h-20 max-sm:!w-20" /></motion.span>
              <span className="block [perspective:1200px]">
                <motion.span key={dem} initial={{ rotateY: -100, scale: 0.9 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="grid h-44 w-32 place-items-center rounded-3xl text-7xl font-extrabold shadow-[0_14px_30px_rgba(27,32,51,0.20)]" style={{ background: tran.mat.nen, color: MUC_BO }}>{dem > 0 ? dem : <span className="text-5xl">GO!</span>}</motion.span>
              </span>
              <motion.span initial={{ x: 90, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}><Avatar khoa={tran.avatar || ""} ten={tran.doi} size={84} dungYen /></motion.span>
            </div>
            <p className="m-0 text-lg font-extrabold">{tran.bo}</p>
          </div>
        ) : loi ? (
          <div className="m-auto flex flex-col items-center gap-4 text-center">
            <Leon cam="xin-loi" size={110} />
            <p className="m-0 text-sm font-semibold text-danger">{loiChu(loi)}</p>
            <button type="button" onClick={onDong} className={NUT_CHINH}>{t("duel.back")}</button>
          </div>
        ) : kq === "dang" ? (
          <div className="m-auto flex flex-col items-center gap-3 text-center">
            <Leon cam="suy-nghi" size={110} className="mcf-leon-bay" />
            <p className="m-0 text-soft">{t("duel.grading")}</p>
          </div>
        ) : kq ? (
          <KetQuaDau kq={kq} tran={tran} onDong={onDong} onXemLai={onXemLai} t={t} />
        ) : cau ? (
          <div className="my-auto flex flex-col gap-5">
            <p className="m-0 text-center text-sm font-bold tabular-nums text-soft">{tr("Câu", "Question", "Question")} {i + 1}/{tong}</p>
            {/* Chồng thẻ phía sau là số câu CÒN LẠI thật; trả lời xong thì thẻ bay đi, không báo đúng sai vì màn này không có đáp án. */}
            <div className="relative h-56 max-sm:h-48">
              {con > 1 && <span aria-hidden className="absolute inset-x-8 -bottom-4 top-8 rounded-[1.75rem]" style={{ background: `color-mix(in srgb, ${tran.mat.nen} 55%, ${tran.mat.dam})` }} />}
              {con > 0 && <span aria-hidden className="absolute inset-x-4 -bottom-2 top-4 rounded-[1.75rem]" style={{ background: `color-mix(in srgb, ${tran.mat.nen} 78%, ${tran.mat.dam})` }} />}
              <AnimatePresence initial={false}>
                <motion.div key={i} className="absolute inset-0" initial={{ y: 8, scale: 0.97, zIndex: 0 }} animate={{ y: 0, scale: 1, zIndex: 1, transition: { type: "spring", stiffness: 380, damping: 26 } }}
                  exit={{ x: 340, y: -70, rotate: 13, opacity: [1, 1, 0], zIndex: 2, pointerEvents: "none", transition: { duration: 0.32, ease: [0.4, 0, 0.7, 0.4] } }}>
                  <MatDe cau={cau} hinh={tran.mat.hinh} nhan={cau.chieu === "nghia" ? t("path.g_meaning") : t("path.g_french")} className="h-full" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div key={"pa" + i} className="mcf-cau-vao mt-3 grid gap-2.5 sm:grid-cols-2">
              {cau.luaChon.map((p, k) => (
                <OChon key={k} so={k + 1} kieu={vuaChon === k ? "chon" : vuaChon !== null ? "mo" : ""} onClick={() => chon(k)} lang={cau.chieu === "nghia" ? "vi" : "fr"}>{p}</OChon>
              ))}
            </div>
            <p className="m-0 text-center text-[13px] text-soft max-sm:hidden">{tr("Bấm phím 1 đến 4 để chọn nhanh.", "Touches 1 à 4 pour répondre vite.", "Press 1 to 4 to answer fast.")}</p>
          </div>
        ) : null}
    </KhungDau>
    </MotionConfig>
  );
}

function KetQuaDau({ kq, tran, onDong, onXemLai, t }) {
  const tot = kq.tong && kq.dung / kq.tong >= 0.7;
  const [so, setSo] = useState(0);
  useEffect(() => {
    if (!kq.dung) return undefined;
    let n = 0;
    const h = setInterval(() => { n++; setSo(n); if (n >= kq.dung) clearInterval(h); }, 110);
    return () => clearInterval(h);
  }, [kq.dung]);
  return (
    <div className="m-auto flex w-full max-w-sm flex-col items-center gap-3 text-center">
      <div className="relative w-full pt-24">
        <Leon cam={tot ? "yeah" : "co-len"} size={132} className="mcf-nay absolute left-1/2 top-0 z-10 -ml-[66px]" />
        <motion.div initial={{ y: 30, rotate: -5, scale: 0.92 }} animate={{ y: 0, rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="relative rounded-[1.75rem] px-6 pb-7 pt-12 shadow-[0_14px_30px_rgba(27,32,51,0.20)]" style={{ background: tran.mat.nen, color: MUC_BO }}>
          <p className="m-0 text-7xl font-extrabold tabular-nums tracking-tight">{so}<span className="text-3xl">/{kq.tong}</span></p>
          <p className="m-0 mt-1 inline-flex items-center gap-1.5 text-base font-bold tabular-nums"><Timer size={16} />{phutGiay(kq.giay)}</p>
          {tot && <PhaoGiay />}
        </motion.div>
      </div>
      <p className="m-0 my-2 text-sm text-ink">{tran.hoXong ? tr(`${tran.doi} đã chơi xong. Về danh sách để xem ai thắng.`, `${tran.doi} a déjà joué. Le résultat est dans la liste.`, `${tran.doi} has already played. See who won in the list.`) : tr(`Kết quả thắng thua hiện ra khi ${tran.doi} chơi xong.`, `Le résultat s'affiche quand ${tran.doi} aura joué.`, `The result appears once ${tran.doi} has played.`)}</p>
      {kq.dung < kq.tong && onXemLai && (
        <button type="button" onClick={onXemLai} className={NUT_PHU + " w-full"}>
          <ListChecks size={16} />{tr(`Xem ${kq.tong - kq.dung} câu sai và làm lại`, `Voir les ${kq.tong - kq.dung} erreurs et les refaire`, `See ${kq.tong - kq.dung} mistakes and redo them`)}
        </button>
      )}
      <button type="button" onClick={onDong} className={NUT_CHINH + " w-full"}>{t("duel.back")}</button>
    </div>
  );
}

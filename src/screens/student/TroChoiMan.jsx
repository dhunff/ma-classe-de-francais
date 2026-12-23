import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, Heart, Star, Flame, RotateCcw, Check, Volume2, VolumeX, ArrowRight } from "lucide-react";
import { sinhLuot, tinhSao, SO_TIM } from "../../shared/troChoiThe.js";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import { phat, amThanhBat, datAmThanh } from "../../shared/amThanh.js";
import { docCau, coGiongPhap, NutNghe } from "../../shared/docCau.jsx";
import { MAU_BO, MUC_BO } from "../../shared/mauBo.js";
import { MEN, SoTuyen, dam } from "../../shared/tuyenMetro.jsx";
import { useGiuPhongThi } from "../exam/LuotThi.jsx";
import { PhaoGiay, NUT_CHINH, NUT_PHU } from "./matDau.jsx";
import { TRO, loiDan } from "./aiLoTrinh.jsx";

/* Một ải của Lộ trình, phủ kín màn hình (làm lại 23/12, chủ dự án: « ngoài trắc nghiệm ra còn những trò khác »).
 *
 * Cả ải là MỘT CHUYẾN TÀU trên tuyến métro của chủ đề: mỗi câu là một ga dừng, toa tàu chạy tới sau mỗi câu, hết
 * đường là tới ga. Chín trò ở aiLoTrinh.jsx, luật chọn trò ở shared/troChoiThe.js (check:lotrinh). Tim, sao và XP
 * giữ nguyên: 3 tim, không sai = 3 sao, máy chủ cộng XP một lần cho mỗi ải.
 *
 * Không import storageShim: nhận thẻ và hàm `onXong` từ cha, nên xem thử được ở /preview.html với thẻ giả.
 * `luotThu`: dãy câu dựng sẵn, chỉ trang xem thử dùng.
 * `onXong(sao)` phải trả Promise<{sao}|{loi}>: màn kết quả chờ biên nhận của máy chủ rồi mới nói « đã lưu ». */

const chonNgauNhien = (ds) => ds[Math.floor(Math.random() * ds.length)];
const LOI_DUNG = () => [
  ["tuyet-voi", tr("C'est super !", "C'est super !", "C'est super!")],
  ["yeah", tr("Chính xác! Léon vẫy đuôi rồi nè.", "Exact ! Léon remue la queue.", "Exactly! Léon is wagging his tail.")],
  ["duoc-do", tr("Bravo ! Giỏi lắm!", "Bravo ! Bien joué !", "Bravo! Well done!")],
  ["haha", tr("Dễ như ăn bánh croissant!", "Facile comme un croissant !", "Easy as a croissant!")],
  ["ok", tr("Parfait ! Ga tiếp theo nào!", "Parfait ! Prochaine station !", "Parfait! Next stop!")],
];
const LOI_SAI = () => [
  ["buon", tr("Ohlala… gần đúng rồi!", "Ohlala… presque !", "Ohlala… so close!")],
  ["hum", tr("Hửm, chưa phải rồi. Nhớ lại nhé!", "Hmm, pas tout à fait. Retiens bien !", "Hmm, not quite. Remember this one!")],
  ["co-len", tr("Không sao, allez, courage !", "Pas grave, allez, courage !", "No worries, allez, courage!")],
];
const DO = "#B91C1C";

export default function TroChoiMan({ tieuDe, the, kho, soCau = 9, mau = "#2563EB", so, laTrum = false, luotThu = null, onXong, onDong, t }) {
  const [hat, setHat] = useState(0);                 // đổi để chơi lại: ải mới, trò mới
  const [tieng, setTieng] = useState(amThanhBat);
  const luot = useMemo(() => luotThu ?? sinhLuot(the, { soCau, kho, coNghe: amThanhBat() && coGiongPhap() }), [the, kho, soCau, hat]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [tim, setTim] = useState(SO_TIM);
  const [tuSai, setTuSai] = useState([]);            // mỗi lần sai một mục (có thể lặp từ)
  const [chuoi, setChuoi] = useState(0);
  const [tra, setTra] = useState(null);              // null | { dung, leon }
  const [ketThuc, setKetThuc] = useState(null);      // null | { sao }
  const [luu, setLuu] = useState(null);              // null | "dang" | { sao } | { loi }
  const [hoiThoat, setHoiThoat] = useState(false);
  const saiCau = useRef(0);                          // số lần sai trong câu nhiều bước đang làm
  const nay = useRef({});

  const sai = tuSai.length;
  const cau = luot[i];
  const dangDo = !ketThuc && luot.length > 0 && (i > 0 || sai > 0 || !!tra);
  nay.current = { tim, tra, ketThuc, dangDo, hoiThoat };
  const thoat = () => { if (nay.current.dangDo) setHoiThoat(true); else onDong(); };
  useGiuPhongThi(dangDo, () => setHoiThoat(true));

  const choiLai = () => {
    setHat((n) => n + 1); setI(0); setTim(SO_TIM); setTuSai([]); setChuoi(0);
    setTra(null); setKetThuc(null); setLuu(null); saiCau.current = 0;
  };
  const xong = (sao) => {
    setKetThuc({ sao });
    phat(sao > 0 ? "gaToiGa" : "gaHetTim");
    if (sao > 0) {
      setLuu("dang");
      Promise.resolve(onXong(sao)).then(setLuu, (e) => setLuu({ loi: String(e?.message || e) }));
    }
  };
  const tru = (x) => {
    setTuSai((d) => [...d, x]); setChuoi(0);
    setTimeout(() => phat("gaTimVo"), 200);
    setTim((n) => n - 1);
  };
  /* Câu một đáp án. Trả lời xong thì đọc từ tiếng Pháp lên: học bằng cả tai. */
  const onTra = (dung) => {
    if (nay.current.tra) return;
    if (dung) {
      phat("gaDung", { bac: chuoi });
      setChuoi((n) => n + 1);
    } else { phat("gaSai"); tru(cau.x); }
    setTra({ dung, leon: chonNgauNhien(dung ? LOI_DUNG() : LOI_SAI()) });
    if (amThanhBat()) setTimeout(() => docCau(cau.x.matTruoc), dung ? 520 : 760);
  };
  /* Câu nhiều bước (toa, nối cặp): mỗi lần sai mất một tim, xong hết mới qua ga. */
  const onSai = (x) => { saiCau.current += 1; tru(x); };
  const onXongCau = () => {
    if (nay.current.tim <= 0 || nay.current.tra) return;
    const dung = saiCau.current === 0;
    phat("gaDung", { bac: dung ? chuoi : 0 }); if (dung) setChuoi((n) => n + 1);
    setTra({ dung: true, leon: dung ? chonNgauNhien(LOI_DUNG()) : ["ok", tr("Xong! Xem lại mấy từ vừa nhầm nhé.", "Terminé ! Revoyez les mots ratés.", "Done! Have another look at the ones you missed.")] });
  };
  const tiep = () => {
    if (tim > 0 && i + 1 < luot.length) phat("gaTauChay");
    setTra(null); saiCau.current = 0;
    if (tim <= 0) return xong(0);
    if (i + 1 >= luot.length) return xong(tinhSao(sai, tim));
    setI(i + 1);
  };

  /* Hết tim giữa một câu nhiều bước: câu đó không có dải « Tiếp tục », nên lượt tự kết thúc ở đây. */
  useEffect(() => {
    if (tim > 0 || ketThuc || tra) return undefined;
    const h = setTimeout(() => { if (!nay.current.tra) xong(0); }, 800);
    return () => clearTimeout(h);
  }, [tim]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") { if (nay.current.hoiThoat) setHoiThoat(false); else thoat(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const Tro = cau && TRO[cau.kieu];
  const nhanTieng = tieng ? tr("Tắt âm thanh", "Couper le son", "Mute") : tr("Bật âm thanh", "Activer le son", "Unmute");
  const nutTron = "grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-solid border-line bg-surface p-0 text-ink transition-colors hover:border-primary hover:text-primary";
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-bg font-sans text-ink" role="dialog" aria-modal="true" aria-label={tieuDe} style={{ "--nen": mau }}>
      <div className="relative z-10 border-0 border-b border-solid border-line bg-surface">
        <div className="mx-auto w-full max-w-3xl px-4 pb-2.5 pt-3">
          <div className="flex items-center gap-3 max-sm:gap-2">
            <button type="button" onClick={thoat} aria-label={t("path.g_quit")} className={nutTron}><X size={19} /></button>
            {so != null && <SoTuyen so={so} mau={mau} className="h-9 w-9 text-base max-sm:h-8 max-sm:w-8 max-sm:text-sm" />}
            <p className="m-0 min-w-0 flex-1 truncate text-sm font-extrabold">{tieuDe}</p>
            <button type="button" aria-label={nhanTieng} title={nhanTieng} className={nutTron}
              onClick={() => { const m = !tieng; datAmThanh(m); setTieng(m); if (m) phat("bam"); }}>{tieng ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
            <div className="flex items-center gap-1 text-danger max-sm:gap-0.5" role="img" aria-label={tr(`Còn ${Math.max(tim, 0)} tim`, `${Math.max(tim, 0)} cœurs restants`, `${Math.max(tim, 0)} hearts left`)}>
              {Array.from({ length: SO_TIM }, (_, k) => (
                <Heart key={`${k}-${k === tim ? sai : 0}`} size={21} fill={k < tim ? "currentColor" : "none"} className={k < tim ? "" : k === tim && sai ? "mcf-tim-mat" : "opacity-30"} />
              ))}
            </div>
          </div>
          {luot.length > 0 && <DuongTau n={luot.length} o={ketThuc?.sao ? luot.length : i + (tra ? 1 : 0)} mau={mau} />}
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden bg-[color-mix(in_srgb,var(--nen)_14%,transparent)] dark:bg-[color-mix(in_srgb,var(--nen)_9%,transparent)]">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 max-sm:py-4">
          {!luot.length ? (
            <p className="m-auto text-center text-soft">{t("path.g_too_few")}</p>
          ) : ketThuc ? (
            <KetQua sao={ketThuc.sao} luu={luu} tuSai={tuSai} tieuDe={tieuDe} so={so} mau={mau} laTrum={laTrum} onLai={choiLai} onDong={onDong} t={t} />
          ) : (
            <div key={`${hat}-${i}`} className="mcf-cau-vao my-auto flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <Leon cam={!tra ? (tim <= 0 ? "buon" : "suy-nghi") : tra.leon[0]} size={68} className="shrink-0 max-sm:h-14 max-sm:w-14" />
                <h2 className="relative m-0 min-w-0 rounded-2xl rounded-bl-md border border-solid border-line bg-surface px-4 py-3 text-base font-extrabold leading-snug text-ink shadow-sm">{loiDan(cau.kieu)}</h2>
                {chuoi >= 2 && <span key={chuoi} className="mcf-nay ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold" style={{ background: MAU_BO.cam.nen, color: MUC_BO }}><Flame size={15} fill="currentColor" />{t("path.g_combo", { n: chuoi })}</span>}
              </div>
              <Tro cau={cau} mau={mau} tra={tra} khoa={!!tra || tim <= 0} onTra={onTra} onSai={onSai} onXong={onXongCau} />
            </div>
          )}
        </div>
      </div>

      {!ketThuc && tra && <PhanHoi key={`${hat}-${i}`} {...tra} cau={cau} cuoi={i + 1 >= luot.length && tim > 0} onTiep={tiep} t={t} />}

      {hoiThoat && !ketThuc && (
        <div className="mcf-float fixed inset-0 z-[70] grid place-items-center bg-[rgba(15,23,42,.45)] p-4 backdrop-blur-sm" onClick={() => setHoiThoat(false)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="ai-hoi-thoat" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-[1.75rem] border border-solid border-line bg-surface p-6 text-center shadow-lg">
            <Leon cam="buon" size={92} className="mx-auto" />
            <h2 id="ai-hoi-thoat" className="m-0 mt-2 text-xl font-extrabold text-ink">{tr("Xuống tàu giữa đường?", "Descendre avant l'arrivée ?", "Get off before the last stop?")}</h2>
            <p className="m-0 mt-1.5 text-sm leading-relaxed text-soft">{tr("Tàu chưa tới ga nên lượt này không được tính sao.", "Le trajet n'est pas fini : cette partie ne comptera pas.", "You haven't arrived yet, so this run won't count.")}</p>
            <div className="mt-5 flex flex-col gap-2">
              <button type="button" autoFocus onClick={() => setHoiThoat(false)} className={NUT_CHINH}>{tr("Đi tiếp", "Continuer", "Keep going")}</button>
              <button type="button" onClick={onDong} className={NUT_PHU}>{tr("Thoát", "Quitter", "Exit")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Đường tàu: n ga dừng, toa tàu đứng ở ga thứ `o` (0 = chưa khởi hành). */
function DuongTau({ n, o, mau }) {
  const cho = (k) => `${(k / n) * 100}%`;
  return (
    <div className="mt-2.5 pl-6 pr-6" role="progressbar" aria-valuemin={0} aria-valuemax={n} aria-valuenow={o} aria-label={tr("Quãng đường của ải", "Avancement du trajet", "Progress along the line")}>
      <div className="relative h-6">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line" />
        <span aria-hidden className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: cho(o), background: dam(mau) }} />
        {Array.from({ length: n }, (_, k) => k + 1).map((k) => (
          <span key={k} aria-hidden className={"absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-solid bg-surface transition-colors duration-500 " + (k === n ? "h-5 w-5 " : "h-3 w-3 ") + (k <= o ? "" : "border-line")} style={{ left: cho(k), ...(k <= o ? { borderColor: dam(mau) } : {}) }} />
        ))}
        <svg aria-hidden viewBox="0 0 48 24" width="48" height="24" className="absolute top-0 -translate-x-1/2 transition-[left] duration-700 ease-[cubic-bezier(.5,0,.2,1)] motion-reduce:transition-none" style={{ left: cho(o) }}>
          <circle cx="12" cy="20.5" r="3" fill={MUC_BO} /><circle cx="35" cy="20.5" r="3" fill={MUC_BO} />
          <path d="M6 2.5H32Q44.5 2.5 46 15Q46.5 19.5 42 19.5H6Q2 19.5 2 15.5V6.5Q2 2.5 6 2.5Z" fill="#FFFFFF" stroke={dam(mau)} strokeWidth="2" />
          <path d="M3 13H45.5Q46.2 18.5 42 18.5H6Q3 18.5 3 15.5Z" fill={dam(mau)} />
          <rect x="6" y="5.5" width="7.5" height="5" rx="1.5" fill="#BFE0FF" /><rect x="16" y="5.5" width="7.5" height="5" rx="1.5" fill="#BFE0FF" /><rect x="26" y="5.5" width="7.5" height="5" rx="1.5" fill="#BFE0FF" />
        </svg>
      </div>
    </div>
  );
}

/* Dải phản hồi: khen hay nhắc, rồi luôn nhắc lại cặp từ và nghĩa (kể cả khi đúng). */
function PhanHoi({ dung, leon, cau, cuoi, onTiep, t }) {
  const mo = useRef(Date.now());
  const ref = useRef(onTiep);
  ref.current = onTiep;
  /* Nút tự lấy tiêu điểm nên Enter bấm được ngay; nghe thêm ở window phòng khi tiêu điểm rơi ra ngoài. Chờ một nhịp
     để chính cú Enter vừa nộp câu không bấm luôn « Tiếp tục ». */
  useEffect(() => {
    const k = (e) => {
      if (e.key !== "Enter" || e.repeat || e.target.tagName === "BUTTON" || Date.now() - mo.current < 300) return;
      if (document.querySelector('[role="alertdialog"]')) return;
      e.preventDefault(); ref.current();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const nen = dung ? MAU_BO.la.dam : DO;
  return (
    <div role="status" className="mcf-dai-len relative z-10 text-white shadow-[0_-10px_26px_rgba(27,32,51,0.18)]" style={{ background: nen }}>
      <div className="relative mx-auto flex max-w-3xl items-center gap-4 px-4 py-4 max-sm:flex-wrap max-sm:gap-x-3 max-sm:gap-y-3">
        <span className="relative -mt-11 shrink-0"><Leon cam={leon[0]} size={92} className="mcf-nay max-sm:h-20 max-sm:w-20" />{dung && <PhaoGiay n={16} />}</span>
        <div className="min-w-0 flex-1">
          <p className="m-0 flex items-center gap-2 text-lg font-extrabold leading-snug">
            {dung ? <Check size={20} strokeWidth={3.5} className="shrink-0" /> : <X size={20} strokeWidth={3.5} className="shrink-0" />}<span>{leon[1].replace(/ ([!?])/g, "\u00a0$1")}</span>
          </p>
          {cau.x && (
            <p className="m-0 mt-1.5 inline-flex max-w-full flex-wrap items-center gap-x-1.5 rounded-xl bg-white px-3 py-1.5 text-[15px]" style={{ color: MUC_BO }}>
              <strong lang="fr" className="font-extrabold">{cau.x.matTruoc}</strong><span>: {cau.x.matSau}</span><NutNghe cau={cau.x.matTruoc} />
            </p>
          )}
        </div>
        <button type="button" onClick={onTiep} autoFocus className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-white px-6 py-3.5 font-sans text-base font-extrabold outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-white/50 active:scale-[0.98] motion-reduce:transition-none max-sm:w-full" style={{ color: nen }}>
          {cuoi ? tr("Tới ga", "Arrivée", "Arrive") : t("path.g_continue")}<ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

/* Tới ga: bảng tên ga, sao, biên nhận của máy chủ, rồi những từ vừa nhầm để xem lại. */
function KetQua({ sao, luu, tuSai, tieuDe, so, mau, laTrum, onLai, onDong, t }) {
  useEffect(() => {
    const h = Array.from({ length: sao }, (_, k) => setTimeout(() => phat("gaSao", { bac: k }), 1250 + k * 260));
    return () => h.forEach(clearTimeout);
  }, [sao]);
  const onLaiTu = [...new Map(tuSai.map((x) => [x.id, x])).values()];
  return (
    <div className="mcf-cau-vao m-auto flex w-full max-w-lg flex-col items-center text-center">
      <span className="relative z-10 -mb-4"><Leon cam={sao === 3 ? "yeah" : sao > 0 ? "tuyet-voi" : "co-len"} size={132} className="mcf-nay" />{sao > 0 && <PhaoGiay n={26} />}</span>
      <div className="w-full rounded-[1.75rem] p-1.5 text-white shadow-[0_14px_30px_rgba(27,32,51,0.22)]" style={{ background: MEN }}>
        <div className="rounded-[1.4rem] border-2 border-solid border-white/60 px-5 pb-6 pt-7">
          <h2 className="m-0 text-3xl font-extrabold tracking-tight">{sao > 0 ? (laTrum ? tr("Tới trạm cuối!", "Terminus !", "Last stop!") : tr("Tới ga rồi!", "Arrivée en gare !", "You've arrived!")) : t("path.g_lose")}</h2>
          <p className="m-0 mt-2 inline-flex items-center gap-2 text-[15px] font-semibold text-white/90">{so != null && <SoTuyen so={so} mau={mau} nguoc className="h-6 w-6 text-xs" />}{tieuDe}</p>
          {sao > 0 ? (
            <div className="mt-4 flex items-end justify-center gap-2" role="img" aria-label={tr(`${sao} trên 3 sao`, `${sao} étoiles sur 3`, `${sao} of 3 stars`)}>
              {[1, 2, 3].map((k) => <Star key={k} size={k === 2 ? 64 : 50} strokeWidth={1.5} fill="currentColor" className={(k <= sao ? "text-[#FFC83D]" : "text-white/20") + " mcf-sao-no"} style={{ animationDelay: `${990 + k * 260}ms` }} />)}
            </div>
          ) : <p className="m-0 mt-3 text-sm leading-relaxed text-white/85">{tr("Chơi lại để qua ải: câu hỏi và trò chơi sẽ được xáo mới.", "Rejouez pour passer : les questions et les jeux changeront.", "Play again to pass: the questions and games will change.")}</p>}
          {sao > 0 && (
            <p className="m-0 mt-4 text-sm font-semibold text-white/90" role="status">
              {luu === "dang" ? t("path.g_saving") : luu?.loi ? <span className="rounded-lg bg-white px-3 py-1.5" style={{ color: DO }}>{t("path.g_save_err", { msg: luu.loi })}</span>
                : <span className="inline-flex items-center gap-2"><Check size={15} strokeWidth={3} />{t("path.g_saved")}{luu?.xp > 0 && <strong className="mcf-nay rounded-full px-3 py-1 font-extrabold" style={{ background: MAU_BO.vang.nen, color: MUC_BO }}>+{luu.xp} XP</strong>}</span>}
            </p>
          )}
        </div>
      </div>
      {onLaiTu.length > 0 && (
        <div className="mt-4 w-full rounded-[1.75rem] border border-solid border-line bg-surface p-5 text-left shadow-sm">
          <h3 className="m-0 text-base font-extrabold text-ink">{tr("Xem lại những từ vừa nhầm", "Les mots à revoir", "Words to review")}</h3>
          <ul className="m-0 mt-2 grid list-none gap-1 p-0">
            {onLaiTu.map((x) => <li key={x.id} className="flex items-center gap-2 py-1 text-[15px]"><NutNghe cau={x.matTruoc} /><span className="min-w-0"><strong lang="fr" className="font-extrabold text-ink">{x.matTruoc}</strong><span className="text-soft">: {x.matSau}</span></span></li>)}
          </ul>
        </div>
      )}
      <div className="mt-5 grid w-full grid-cols-2 gap-3">
        <button type="button" onClick={sao > 0 ? onLai : onDong} className={NUT_PHU}>{sao > 0 ? <><RotateCcw size={16} />{t("path.g_retry")}</> : t("path.g_back")}</button>
        <button type="button" autoFocus onClick={sao > 0 ? onDong : onLai} className={NUT_CHINH}>{sao > 0 ? t("path.g_back") : <><RotateCcw size={16} />{t("path.g_retry")}</>}</button>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import { Lock, Play, Crown, Star, Volume2, VolumeX, Trophy } from "lucide-react";
import { batNhac, tatNhac } from "../../shared/nhacNen.js";
import { docKetQua, ghiKetQua, docLoTrinh } from "../../shared/loTrinhStore.js";
import { useT, tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { NhanXp } from "../../shared/MonQua.jsx";
import { XP_CHOI } from "../../shared/tiemQua.js";
import { MAU_BO, MUC_BO, TEN_MAU } from "../../shared/mauBo.js";
import BanDoTuyen, { MEN, SoTuyen, dam } from "../../shared/tuyenMetro.jsx";
import { amThanhBat, datAmThanh } from "../../shared/amThanh.js";
import TroChoiMan from "./TroChoiMan.jsx";
import { coGiongPhap } from "../../shared/docCau.jsx";
import HocTapTab from "./HocTapTab.jsx";
import { useMoHet } from "../../shared/moHet.js";

/* Lộ trình học tập — THEO CHỦ ĐỀ XÃ HỘI (06/10), không theo kỹ năng nữa.
 *
 * ══ NGUỒN DỮ LIỆU ══ (migration 115/116, soạn ở scripts/lo-trinh/chu-de.mjs)
 *   chương  ← 16 chủ đề nghị luận xã hội (lo_trinh_chu_de)
 *   màn     ← 100 màn, mỗi màn 8 mục từ có LOẠI TỪ (lo_trinh_man, lo_trinh_tu)
 *   câu hỏi ← shared/troChoiThe.js: nhiễu CÙNG LOẠI TỪ, cùng chủ đề, độ dài gần
 *             đáp án, để không đoán được đáp án qua hình thức
 *   trùm    ← thử thách 12 câu trộn mọi mục của chương
 *   sao/XP  ← lo_trinh_ket_qua + ghi_ket_qua_man (5 XP màn, 15 XP thử thách,
 *             một lần mỗi màn, máy chủ cộng)
 *
 * ══ TIẾN TRÌNH RIÊNG TỪNG CHỦ ĐỀ ══
 * 100 màn mà khoá xuyên suốt thì phải xong chủ đề 1 mới thấy chủ đề 2. Nên mỗi
 * chủ đề tự mở tuần tự (màn sau mở khi màn trước có ≥1 sao, thử thách mở khi
 * xong mọi màn), và học sinh chọn chủ đề ở dãy nút đầu trang. Màn giáo viên tắt
 * (bat = false) không hiện. Khoá chỉ là giao diện.
 *
 * ══ BẢN ĐỒ MÉTRO (23/12) ══ chủ đề = tuyến, màn = trạm, thử thách = trạm cuối; hình vẽ ở shared/tuyenMetro.jsx. */

const KHUNG = "rounded-[1.75rem] border border-solid border-line bg-surface shadow-sm";

/* `thu` = { lt, ketQua } chỉ dành cho /preview.html: không gọi mạng, không ghi. */
export default function LoTrinh({ thu }) {
  const t = useT();
  const moHet = useMoHet();
  const [lt, setLt] = useState(null);           // null = đang tải, false = lỗi
  const [ketQua, setKetQua] = useState(new Map());
  const [chon, setChon] = useState(null);       // id chủ đề đang xem
  const [chonCh, setChonCh] = useState({});     // chủ đề → số chương đang xem (23/10)
  const [dangChoi, setDangChoi] = useState(null);

  useEffect(() => {
    if (thu) { setLt(thu.lt); setKetQua(thu.ketQua); return undefined; }
    let huy = false;
    Promise.all([docLoTrinh(), docKetQua()]).then(([d, k]) => {
      if (huy) return;
      if (!d) { setLt(false); return; }
      setLt(d);
      if (k) setKetQua(k);
    });
    return () => { huy = true; };
  }, [thu]);

  useEffect(() => { coGiongPhap(); }, []);     // gọi máy nạp danh sách giọng trước, để ải đầu tiên đã có câu nghe

  /* Nhạc nền phiêu lưu (15/10). Trình duyệt chặn phát khi chưa có cú bấm nào,
     nên thử ngay rồi thử lại ở cú bấm đầu tiên; rời trang thì tắt. */
  const [coNhac, setCoNhac] = useState(amThanhBat);
  /* Nút loa ở đâu (đầu trang này, trong màn chơi) cũng bật/tắt luôn nhạc nền. */
  useEffect(() => {
    const nghe = (e) => setCoNhac(!!e.detail);
    window.addEventListener("fracile-am-thanh", nghe);
    return () => window.removeEventListener("fracile-am-thanh", nghe);
  }, []);
  useEffect(() => {
    if (!coNhac || thu) return undefined;
    batNhac();
    const mo = () => batNhac();
    window.addEventListener("pointerdown", mo);
    window.addEventListener("keydown", mo);
    return () => { window.removeEventListener("pointerdown", mo); window.removeEventListener("keydown", mo); tatNhac(); };
  }, [coNhac, thu]);
  const doiNhac = () => { const moi = !coNhac; datAmThanh(moi); };

  /* Mỗi chủ đề: màn đang bật + trạng thái tuần tự riêng. */
  const chuongs = useMemo(() => {
    if (!lt) return [];
    /* 23/10: mỗi chủ đề có nhiều CHƯƠNG (cột lo_trinh_man.chuong). Mở tuần tự trong
       chương; chương sau mở khi đã qua thử thách cuối chương trước. Thử thách chương 1
       giữ khoá cũ 'trum:<id>' để kết quả cũ không mất; chương n > 1 là 'trum:<id>:n'. */
    return lt.chuDe.map((c, viTri) => {
      const soCh = [...new Set(c.man.filter((m) => m.bat && m.tu.length >= 4).map((m) => m.chuong ?? 1))].sort((a, b) => a - b);
      let moChuong = true;
      const cacChuong = soCh.map((so) => {
        let truocDaQua = moChuong, daGapHienTai = false;
        const trangThai = (sao) => {
          if (sao > 0) { truocDaQua = true; return "xong"; }
          if (truocDaQua && !daGapHienTai) { daGapHienTai = true; truocDaQua = false; return "hienTai"; }
          truocDaQua = false;
          return moHet ? "mo" : "khoa";
        };
        const man = c.man.filter((m) => m.bat && m.tu.length >= 4 && (m.chuong ?? 1) === so).map((m) => {
          const sao = ketQua.get("man:" + m.id) || 0;
          return { maMan: "man:" + m.id, tieuDe: m.ten, cap: m.cap, the: m.tu, soCau: m.soCau, soThe: m.tu.length, sao, trangThai: trangThai(sao) };
        });
        const khoaTrum = so === 1 ? "trum:" + c.id : `trum:${c.id}:${so}`;
        const saoTrum = ketQua.get(khoaTrum) || 0;
        const trum = { maMan: khoaTrum, sao: saoTrum, trangThai: trangThai(saoTrum), the: man.flatMap((m) => m.the) };
        const daMo = moChuong || moHet;
        moChuong = saoTrum > 0;
        return { so, man, trum, daMo, caps: [...new Set(man.map((m) => m.cap))] };
      });
      const cuoi = cacChuong[cacChuong.length - 1];
      return { ma: c.id, so: viTri + 1, ten: c.tenVi, tenFr: c.tenFr, mau: c.mau, cacChuong, man: cacChuong.flatMap((x) => x.man), trum: cuoi?.trum ?? { sao: 0 } };
    }).filter((c) => c.man.length);
  }, [lt, ketQua, moHet]);

  /* Mặc định mở chủ đề đầu tiên chưa hạ thử thách. */
  const dangXem = chuongs.find((c) => c.ma === chon) || chuongs.find((c) => !(c.trum.sao > 0)) || chuongs[0];
  const tongSao = chuongs.reduce((n, c) => n + c.cacChuong.reduce((s, ch) => s + ch.man.reduce((a, m) => a + m.sao, 0) + ch.trum.sao, 0), 0);
  const tongMan = chuongs.reduce((n, c) => n + c.cacChuong.reduce((s, ch) => s + ch.man.length + 1, 0), 0);
  /* Chương đang xem của chủ đề: chọn tay, nếu không thì chương đầu tiên chưa hạ thử thách. */
  const chDangXem = dangXem && (dangXem.cacChuong.find((x) => x.so === chonCh[dangXem.ma])
    || dangXem.cacChuong.find((x) => x.daMo && !(x.trum.sao > 0)) || dangXem.cacChuong[0]);

  const mo = (m, laTrum, c) => {
    if (m.trangThai === "khoa") return;
    setDangChoi({
      maMan: m.maMan,
      tieuDe: laTrum ? t("path.boss_of", { ky: c.ten }) : m.tieuDe,
      the: m.the, kho: lt.kho,
      soCau: laTrum ? 12 : (m.soCau || 8) + 1,
      mau: c.mau, so: c.so, laTrum,
    });
  };

  const luuKetQua = async (sao) => {
    const r = thu ? { sao, xp: 0 } : await ghiKetQua(dangChoi.maMan, sao);
    if (!r.loi) setKetQua((k) => new Map(k).set(dangChoi.maMan, r.sao));
    return r;
  };

  if (lt === null) {
    return (
      <div role="status" aria-label={t("nav.path")} className="mx-auto max-w-6xl px-4 pb-24 pt-6">
        <HocTapTab />
        <div className="h-44 animate-pulse rounded-3xl bg-surface2 motion-reduce:animate-none" />
        <div className="mt-6 h-[28rem] animate-pulse rounded-[1.75rem] bg-surface2 motion-reduce:animate-none" />
      </div>
    );
  }

  if (lt === false || !chuongs.length) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface2"><Crown size={28} className="text-soft" /></div>
        <h2 className="m-0 mt-4 text-lg font-extrabold text-ink">{t("path.empty_title")}</h2>
        <p className="mt-2 text-sm text-soft">{lt === false ? t("path.load_error") : t("path.empty_body")}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-6">
      <HocTapTab />
      {/* Khung đầu trang (09/10): Léon + tổng sao + thanh tiến độ. */}
      <DaiDauTrang kieu="lo_trinh" cam="phap" khongDe tieuDe={t("nav.path")}
        moTa={t("path.subtitle_topics", { n: tongMan - chuongs.reduce((n, c) => n + c.cacChuong.length, 0), c: chuongs.length })}
        phai={
          <button type="button" onClick={doiNhac} aria-pressed={coNhac}
            title={coNhac ? tr("Tắt âm thanh và nhạc nền", "Couper le son et la musique", "Mute sound and music") : tr("Bật âm thanh và nhạc nền", "Activer le son et la musique", "Turn on sound and music")}
            aria-label={coNhac ? tr("Tắt âm thanh và nhạc nền", "Couper le son et la musique", "Mute sound and music") : tr("Bật âm thanh và nhạc nền", "Activer le son et la musique", "Turn on sound and music")}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-solid border-line bg-surface p-0 text-soft transition-colors hover:text-primary">
            {coNhac ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
        }
        duoi={
          <div className="flex items-center gap-3">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-black/25">
              <div className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-amber-300 to-amber-400 transition-[width] duration-1000 ease-out" style={{ width: `${Math.max(3, (tongSao / (tongMan * 3)) * 100)}%` }}>
                <span aria-hidden className="mcf-anh-sang absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/20 px-3 py-1 text-sm font-extrabold">
              <Star size={15} className="text-amber-300" fill="currentColor" />{tongSao}<span className="text-white/80">/{tongMan * 3}</span>
            </span>
          </div>
        } />

      {/* Màn rộng: bảng các tuyến ở cột trái. Màn hẹp: dải ngang, con lăn chuột đổi deltaY thành cuộn ngang. */}
      <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:items-start lg:gap-5">
        <nav aria-label={t("path.topics")}
          onWheel={(e) => {
            const el = e.currentTarget;
            if (window.matchMedia("(min-width: 1024px)").matches) return;
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) el.scrollLeft += e.deltaY;
          }}
          className="mcf-cuon-mong -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:sticky lg:top-2 lg:mx-0 lg:mb-0 lg:max-h-[calc(100vh-7rem)] lg:flex-col lg:gap-1 lg:overflow-y-auto lg:overflow-x-hidden lg:rounded-[1.75rem] lg:border lg:border-solid lg:border-line lg:bg-surface lg:p-2.5 lg:shadow-sm">
          {chuongs.map((c) => {
            const xong = c.man.filter((m) => m.sao > 0).length;
            const dang = c.ma === dangXem.ma;
            return (
              <button key={c.ma} type="button" onClick={() => setChon(c.ma)} aria-pressed={dang}
                className={"flex shrink-0 cursor-pointer items-center gap-2.5 rounded-2xl border border-solid px-3 py-2.5 text-left font-sans outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary lg:w-full " + (dang ? "border-transparent text-white" : "border-line bg-surface text-ink hover:bg-surface2 lg:border-transparent")}
                style={dang ? { backgroundColor: dam(c.mau) } : undefined}>
                <SoTuyen so={c.so} mau={c.mau} nguoc={dang} />
                <span className="min-w-0 flex-1">
                  <span className="block max-w-[11rem] truncate text-[13px] font-bold leading-snug lg:max-w-none lg:whitespace-normal">{c.ten}</span>
                  <span className="mt-1.5 flex items-center gap-2">
                    <span className={"block h-1.5 min-w-0 flex-1 overflow-hidden rounded-full " + (dang ? "bg-white/30" : "bg-surface2")}>
                      <span className="block h-full rounded-full" style={{ width: `${(xong / c.man.length) * 100}%`, backgroundColor: dang ? "#fff" : c.mau }} />
                    </span>
                    <span className={"inline-flex items-center gap-1 text-xs font-semibold tabular-nums " + (dang ? "" : "text-soft")}>{xong}/{c.man.length}{c.trum.sao > 0 && <Crown size={13} />}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div key={dangXem.ma} className="grid min-w-0 gap-4">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
            <BangTuyen c={dangXem} ch={chDangXem} t={t}
              onChuong={(so) => setChonCh((x) => ({ ...x, [dangXem.ma]: so }))} />
            <VeTau key={chDangXem.so} mau={dangXem.mau} so={dangXem.so} ch={chDangXem} onMo={(m, laTrum) => mo(m, laTrum, dangXem)} t={t} />
          </div>
          <BanDoTuyen key={dangXem.ma + ":" + chDangXem.so} man={chDangXem.man} trum={{ ...chDangXem.trum, tieuDe: t("path.boss") }} mau={dangXem.mau}
            mauKhac={chuongs.filter((c) => c.ma !== dangXem.ma).slice(0, 4).map((c) => c.mau)}
            nhan={{ khoa: t("path.locked"), khoaCuoi: t("path.boss_hint") }} onMo={(m, laTrum) => mo(m, laTrum, dangXem)} />
          <OnNhanh man={chDangXem.man} />
        </div>
      </div>

      {dangChoi && <TroChoiMan {...dangChoi} t={t} onXong={luuKetQua} onDong={() => setDangChoi(null)} />}
    </div>
  );
}

/* Bảng tên tuyến, tráng men như bảng ở sân ga; bên dưới là các chương (đoạn của tuyến). */
function BangTuyen({ c, ch, onChuong, t }) {
  const qua = ch.man.filter((m) => m.sao > 0).length;
  const sao = ch.man.reduce((n, m) => n + m.sao, 0) + ch.trum.sao;
  const soTu = new Set(ch.man.flatMap((m) => m.the.map((x) => x.matTruoc))).size;
  return (
    <section className="mcf-cau-vao flex flex-col justify-between gap-5 rounded-[1.75rem] p-1.5 text-white shadow-md" style={{ background: MEN }}>
      <div className="flex flex-1 flex-col justify-between gap-5 rounded-[1.4rem] border-2 border-solid border-white/60 p-5 max-sm:p-4">
        <div className="flex items-start gap-4">
          <SoTuyen so={c.so} mau={c.mau} className="h-14 w-14 text-2xl ring-[3px] ring-white max-sm:h-12 max-sm:w-12 max-sm:text-xl" />
          <div className="min-w-0">
            <h2 className="m-0 text-2xl font-extrabold leading-tight tracking-tight [text-wrap:balance] max-sm:text-xl">{c.ten}</h2>
            <p lang="fr" className="m-0 mt-1 text-sm font-medium text-white/85">{c.tenFr}</p>
          </div>
        </div>
        <div>
          <p className="m-0 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
            <span>{t("path.chapter_count", { xong: qua, n: ch.man.length })}</span>
            <span className="inline-flex items-center gap-1.5"><Star size={15} className="text-amber-300" fill="currentColor" />{sao}/{(ch.man.length + 1) * 3}</span>
            <span>{tr(`${soTu} từ`, `${soTu} mots`, `${soTu} words`)}</span>
          </p>
          {c.cacChuong.length > 1 && (
            <div role="tablist" className="mt-3 grid grid-flow-col gap-1.5" style={{ gridAutoColumns: "minmax(0, 1fr)" }}>
              {c.cacChuong.map((x) => {
                const dang = x.so === ch.so;
                return (
                  <button key={x.so} type="button" role="tab" aria-selected={dang} onClick={() => onChuong(x.so)}
                    className={"flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border-0 px-1 py-2 font-sans outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white " + (dang ? "bg-white" : "bg-white/15 text-white hover:bg-white/25")}
                    style={dang ? { color: MEN } : undefined}>
                    <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-extrabold max-sm:gap-1 max-sm:text-[13px]">
                      {!x.daMo ? <Lock size={13} /> : x.trum.sao > 0 ? <Crown size={14} /> : null}{tr(`Chương ${x.so}`, `Chapitre ${x.so}`, `Chapter ${x.so}`)}
                    </span>
                    <span className="text-xs font-semibold">{x.caps.join(", ")}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* Vé tàu tới trạm tiếp theo. Răng cưa hai bên là hai góc khoét của hai nửa vé (mask), nên nền trang lộ ra thật. */
const KHOET = (tren) => {
  const lop = ["0", "100%"].map((x) => `radial-gradient(circle 11px at ${x} ${tren ? "100%" : "0"}, transparent 97%, #000)`).join(", ");
  return { maskImage: lop, WebkitMaskImage: lop, maskComposite: "intersect", WebkitMaskComposite: "source-in" };
};
function VeTau({ mau, so, ch, onMo, t }) {
  const { man, trum, daMo } = ch;
  const tiep = daMo && (man.find((m) => m.trangThai === "hienTai") || (trum.trangThai === "hienTai" ? { ...trum, tieuDe: t("path.boss"), laTrum: true } : null));
  const giay = `color-mix(in srgb, ${mau} 20%, #FFFFFF)`;
  const Hinh = !daMo ? Lock : Trophy;
  if (!tiep) {
    return (
      <section className={`${KHUNG} mcf-cau-vao flex flex-col items-center justify-center p-6 text-center`}>
        <Hinh size={34} className={daMo ? "text-warn" : "text-soft"} />
        <h3 className="m-0 mt-3 text-lg font-extrabold leading-snug text-ink">{daMo ? tr("Đã tới trạm cuối!", "Terminus, bravo !", "End of the line!") : tr("Đoạn này chưa mở", "Tronçon fermé", "This stretch is closed")}</h3>
        <p className="m-0 mt-1 text-sm text-soft">{daMo ? tr("Ghé lại trạm bất kỳ để lấy thêm sao.", "Refaites une station pour gagner des étoiles.", "Replay any station for more stars.")
          : tr("Qua thử thách cuối chương trước để mở chương này.", "Réussissez le défi final du chapitre précédent pour l'ouvrir.", "Beat the previous chapter's final challenge to unlock.")}</p>
      </section>
    );
  }
  return (
    <section className="mcf-cau-vao flex flex-col" style={{ color: MUC_BO }}>
      <div className="rounded-t-[1.75rem] px-5 pb-4 pt-5" style={{ background: giay, ...KHOET(true) }}>
        <div className="flex items-center justify-between gap-3 text-sm font-semibold">
          <span>{tr("Trạm tiếp theo", "Prochaine station", "Next stop")}</span>
          <span className="flex items-center gap-2"><NhanXp title={tr("Nhận một lần, khi qua trạm lần đầu", "Une seule fois, à la première réussite", "Once, the first time you clear it")}>+{tiep.laTrum ? XP_CHOI.tramCuoi : XP_CHOI.tram} XP</NhanXp><SoTuyen so={so} mau={mau} /></span>
        </div>
        <h3 lang="fr" className="m-0 mt-1.5 text-xl font-extrabold leading-tight tracking-tight [text-wrap:balance]">{tiep.tieuDe}</h3>
        {!tiep.laTrum && <p className="m-0 mt-1 text-sm font-medium">{tiep.cap}, {t("path.cards_n", { n: tiep.soThe })}</p>}
      </div>
      <div className="relative flex flex-1 flex-col justify-between gap-4 rounded-b-[1.75rem] px-5 pb-5 pt-4" style={{ background: giay, ...KHOET(false) }}>
        <span aria-hidden className="absolute inset-x-5 top-0 border-0 border-t-2 border-dashed" style={{ borderColor: `color-mix(in srgb, ${mau} 55%, transparent)` }} />
        <div className="flex flex-wrap gap-1.5">
          {tiep.the.slice(0, 4).map((x) => <span key={x.id} lang="fr" className="rounded-lg bg-white/80 px-2 py-1 text-[13px] font-semibold">{x.matTruoc}</span>)}
        </div>
        <button type="button" onClick={() => onMo(tiep, !!tiep.laTrum)}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 px-4 py-3 font-sans text-base font-extrabold text-white outline-none transition-transform hover:brightness-110 focus-visible:ring-4 focus-visible:ring-primary/50 active:scale-[0.98] motion-reduce:transition-none"
          style={{ backgroundColor: dam(mau) }}>
          <Play size={16} fill="currentColor" /> {tr("Lên tàu", "En voiture !", "All aboard")}
        </button>
      </div>
    </section>
  );
}

/* Vài từ của các trạm đã qua, trên thẻ màu như ở Flashcard. */
function OnNhanh({ man }) {
  const ds = man.filter((m) => m.sao > 0).flatMap((m) => m.the).slice(0, 10);
  if (!ds.length) return null;
  return (
    <section className={`${KHUNG} p-5 max-sm:p-4`}>
      <h3 className="m-0 text-lg font-extrabold tracking-tight text-ink">{tr("Ôn nhanh từ đã học", "Révision express", "Quick review")}</h3>
      <ul className="m-0 mt-3 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3 xl:grid-cols-5">
        {ds.map((x, i) => (
          <li key={x.id} className="rounded-2xl px-3 py-2.5 text-center leading-snug" style={{ background: MAU_BO[TEN_MAU[i % TEN_MAU.length]].nen, color: MUC_BO }}>
            <span lang="fr" className="block break-words text-sm font-extrabold">{x.matTruoc}</span>
            <span className="mt-0.5 block break-words text-[13px] font-medium">{x.matSau}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

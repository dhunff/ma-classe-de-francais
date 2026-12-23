import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Search, BookOpen, User, Loader2, Headphones, PenLine, Mic, Puzzle, BookA, Languages, Gamepad2, Compass, X, History } from "lucide-react";
import { tr } from "../shared/i18n.jsx";
import { useMucTim, useTimHocSinh } from "../shared/timKiem.js";
import { timTrong, manhKhop } from "../shared/timKiemLuat.js";

/* Ô tìm kiếm ở thanh trên + bảng kết quả (25/09, làm lại 23/12).
 *
 * Tìm trang, bài học (ngữ pháp, từ vựng), bài tập, trò chơi; giáo viên thêm học sinh. Kết quả khớp nhất đứng đầu và
 * được chọn sẵn, Enter là mở. Ctrl+K (⌘K) để vào ô. Bài tập mở qua state `moBai`, học sinh qua `moHocSinh`.
 * Khách chưa đăng nhập: ô vẫn hiện, bảng nhắc đăng nhập.
 * Màn dưới 1024 px: thanh trên chỉ có nút kính lúp, bấm thì ô tìm (`OTim full`) phủ cả màn hình. Mỗi lúc chỉ
 * dựng MỘT ô, vì hai ô cùng sống là giáo viên hỏi máy chủ hai lần cho mỗi từ. */
const HINH = { "Écoute": Headphones, "Lecture": BookOpen, "Production écrite": PenLine, "Écriture": PenLine, "Production orale": Mic,
  "Grammaire": Puzzle, "Vocabulaire": BookA, "Traduction": Languages, np: Puzzle, tv: BookA };
const hinhCua = (x) => ({ trang: Compass, tro: Gamepad2, hs: User }[x.loai] ?? HINH[x.hinh] ?? BookOpen);
const tenNhom = (l) => ({
  trang: tr("Trang", "Pages", "Pages"), bai_hoc: tr("Bài học", "Leçons", "Lessons"), bai: tr("Bài tập", "Exercices", "Exercises"),
  tro: tr("Trò chơi", "Jeux", "Games"), hs: tr("Học sinh", "Élèves", "Students"),
}[l]);
const GOI_Y = () => (["passé composé", tr("nghe B1", "écoute B1", "listening B1"), "restaurant"]);
const MOI_NHOM = 4, THEM = 20;

const khoaGan = (s) => `mcf-tim-gan-${s?.name ?? ""}`;
const docGan = (s) => { try { return JSON.parse(localStorage.getItem(khoaGan(s)) || "[]").slice(0, 5); } catch { return []; } };
const ghiGan = (s, x) => {
  if (x.loai === "hs") return;   // không để tên học sinh lại trên máy
  const { loai, hinh, id, den, ten, tenPhu, cap, giao } = x;
  try { localStorage.setItem(khoaGan(s), JSON.stringify([{ loai, hinh, id, den, ten, tenPhu, cap, giao }, ...docGan(s).filter((y) => y.loai !== loai || y.id !== id)].slice(0, 5))); } catch { /* máy chặn lưu trữ */ }
};

const ToKhop = ({ chu, tu }) => (tu ? manhKhop(chu, tu).map((m, i) => (m.dam
  ? <mark key={i} className="rounded-sm bg-primary-soft text-primary">{m.chu}</mark> : <React.Fragment key={i}>{m.chu}</React.Fragment>)) : chu);

function Dong({ x, trung, tu, i, chon, onChon, onMo }) {
  const Icon = hinhCua(x);
  const phu = [x.tenPhu, x.giao && tr("Bài giao", "Devoir", "Assignment")].filter(Boolean).join(" · ");
  return (
    <button type="button" id={`tim-${i}`} role="option" aria-selected={chon} tabIndex={-1}
      onMouseDown={(e) => e.preventDefault()} onClick={() => onMo(x)} onMouseMove={() => { if (!chon) onChon(i); }}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 px-3 py-2 text-left font-sans ${chon ? "bg-surface2" : "bg-transparent"}`}>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><Icon size={15} /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink"><ToKhop chu={x.ten} tu={tu} /></span>
        {(trung || phu) && (
          <span className="block truncate text-xs text-soft">
            {trung ? <>{tr("Có từ", "Contient", "Includes")} <ToKhop chu={`${trung.fr} (${trung.vi})`} tu={tu} /></> : <ToKhop chu={phu} tu={tu} />}
          </span>
        )}
      </span>
      {x.cap && <span className="shrink-0 rounded-md bg-surface2 px-1.5 py-0.5 text-[11px] font-bold text-soft">{x.cap}</span>}
    </button>
  );
}

const TieuDe = ({ children }) => <p className="m-0 px-3 pb-1 pt-2 text-xs font-bold text-soft">{children}</p>;
const Loi = ({ children }) => <p className="m-0 px-3 py-2 text-sm text-danger">{children}</p>;

const DANG_LAM_BAI = "[data-che-do-thi],[data-man-doc]";
const laCtrlK = (e) => (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k";
const RONG = "(min-width: 1024px)";   // mốc `lg` của Tailwind

function useManRong() {
  const [rong, setRong] = useState(() => window.matchMedia(RONG).matches);
  useEffect(() => {
    const m = window.matchMedia(RONG);
    const doi = () => setRong(m.matches);
    doi(); m.addEventListener("change", doi);
    return () => m.removeEventListener("change", doi);
  }, []);
  return rong;
}

export default function SearchBox(props) {
  const rong = useManRong();
  return rong ? <OTim {...props} /> : <TimManHep {...props} />;
}

function TimManHep(props) {
  const [mo, setMo] = useState(false);
  const nut = useRef(null);
  const { key } = useLocation();
  const { onQuery } = props;
  useEffect(() => { setMo(false); }, [key]);   // đổi trang (kể cả nút Back của máy) thì đóng
  useEffect(() => {
    const tat = (e) => { if (laCtrlK(e) && !document.querySelector(DANG_LAM_BAI)) { e.preventDefault(); setMo(true); } };
    document.addEventListener("keydown", tat);
    return () => document.removeEventListener("keydown", tat);
  }, []);
  const dong = () => { setMo(false); onQuery(""); nut.current?.focus(); };
  return (
    <>
      <button ref={nut} type="button" onClick={() => setMo(true)} aria-label={tr("Tìm kiếm", "Rechercher", "Search")} aria-haspopup="dialog" aria-expanded={mo}
        className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft transition-colors hover:bg-surface2 hover:text-ink">
        <Search size={19} />
      </button>
      {mo && createPortal(
        <div role="dialog" aria-modal="true" aria-label={tr("Tìm kiếm", "Rechercher", "Search")} className="fixed inset-x-0 top-0 z-[60] h-[100dvh] bg-surface font-sans text-ink">
          <OTim {...props} full onDong={dong} />
        </div>, document.body)}
    </>
  );
}

function OTim({ session, query, onQuery, t, full = false, onDong }) {
  const nav = useNavigate();
  const [moBang, setMo] = useState(false);
  const mo = full || moBang;
  const [daCham, setDaCham] = useState(full);
  const [chon, setChon] = useState(0);
  const [moRong, setMoRong] = useState({});
  const goc = useRef(null), o = useRef(null), khung = useRef(null);
  const gv = session?.role === "prof";
  const tu = (query || "").trim();
  const coTu = tu.length >= 2;
  const { muc, dangTai, hong } = useMucTim({ mo: daCham, bat: !!session, gv, t });
  const hs = useTimHocSinh(query, gv);

  /* Nhóm có kết quả khớp nhất đứng trước; học sinh do máy chủ tìm nên đứng đầu khi có. */
  const nhom = useMemo(() => {
    if (!coTu) return [];
    const theo = new Map();
    for (const r of timTrong(muc, tu)) { if (!theo.has(r.x.loai)) theo.set(r.x.loai, []); theo.get(r.x.loai).push(r); }
    const ra = [...theo].map(([loai, ds]) => ({ loai, ds }));
    if (hs.ds.length) ra.unshift({ loai: "hs", ds: hs.ds.map((x) => ({ x })) });
    return ra.map((n) => ({ ...n, hien: n.ds.slice(0, moRong[n.loai] ? THEM : ra.length === 1 ? 8 : MOI_NHOM) }));
  }, [muc, tu, coTu, hs.ds, moRong]);
  const gan = useMemo(() => (mo && !coTu && session ? docGan(session) : []), [mo, coTu, session]);
  const phang = coTu ? nhom.flatMap((n) => n.hien) : gan.map((x) => ({ x }));

  useEffect(() => { if (full) o.current?.focus(); }, [full]);
  useEffect(() => { setChon(0); setMoRong({}); if (khung.current) khung.current.scrollTop = 0; }, [query]);
  useEffect(() => {
    if (full) return undefined;
    const ngoai = (e) => { if (goc.current && !goc.current.contains(e.target)) setMo(false); };
    const tat = (e) => {
      if (!laCtrlK(e) || !o.current?.offsetParent || document.querySelector(DANG_LAM_BAI)) return;   // ô đang ẩn hoặc đang làm bài
      e.preventDefault(); o.current.focus(); o.current.select();
    };
    document.addEventListener("mousedown", ngoai);
    document.addEventListener("keydown", tat);
    return () => { document.removeEventListener("mousedown", ngoai); document.removeEventListener("keydown", tat); };
  }, [full]);

  const moKetQua = (x) => {
    ghiGan(session, x);
    setMo(false); onQuery(""); o.current?.blur(); onDong?.();
    if (x.loai === "hs") nav("/professeur/eleves", { state: { moHocSinh: x.ten } });
    else if (x.den) nav(x.den);
    else if (gv) nav("/professeur/exercices", x.giao ? undefined : { state: { moBai: x.id } });
    else nav("/etudiant/entrainement", { state: { moBai: x.id } });
  };
  const toi = (i) => { setMo(true); setChon(i); document.getElementById(`tim-${i}`)?.scrollIntoView({ block: "nearest" }); };

  const phim = (e) => {
    if (e.nativeEvent.isComposing) return;   // bộ gõ tiếng Việt đang ghép chữ
    if (e.key === "Escape") { if (query) onQuery(""); else if (full) onDong(); else { setMo(false); o.current?.blur(); } return; }
    if (!phang.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); toi((chon + 1) % phang.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); toi(chon <= 0 ? phang.length - 1 : chon - 1); }
    else if (e.key === "Enter" && mo && phang[chon]) { e.preventDefault(); moKetQua(phang[chon].x); }
  };

  const tai = dangTai || hs.dangTai;
  let dem = -1;
  const dong = (r) => { dem += 1; return <Dong key={r.x.loai + r.x.id} {...r} tu={coTu ? tu : ""} i={dem} chon={chon === dem} onChon={setChon} onMo={moKetQua} />; };
  const nhan = gv ? tr("Tìm bài tập, học sinh…", "Rechercher un exercice, un élève…", "Search exercises, students…")
    : tr("Tìm bài tập, bài học…", "Rechercher un exercice, une leçon…", "Search exercises, lessons…");

  return (
    <div ref={goc} className={full ? "flex h-full flex-col" : "relative"}>
      <div className={full ? "flex shrink-0 items-center gap-1 border-0 border-b border-solid border-line px-2 py-2.5" : ""}>
      {full && (
        <button type="button" onClick={onDong} aria-label={tr("Đóng tìm kiếm", "Fermer la recherche", "Close search")}
          className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink"><ArrowLeft size={20} /></button>
      )}
      <label className={`relative flex items-center ${full ? "min-w-0 flex-1" : ""}`}>
        <Search size={16} className="pointer-events-none absolute left-3 text-soft" />
        <span className="sr-only">{nhan}</span>
        <input
          ref={o} type="search" autoComplete="off" spellCheck={false}
          value={query}
          onChange={(e) => { onQuery(e.target.value); setMo(true); setDaCham(true); }}
          onFocus={() => { setMo(true); setDaCham(true); }}
          onClick={() => setMo(true)}
          onBlur={(e) => { if (!goc.current?.contains(e.relatedTarget)) setMo(false); }}
          onKeyDown={phim}
          placeholder={nhan}
          role="combobox" aria-expanded={mo} aria-controls="tim-ket-qua" aria-autocomplete="list"
          aria-activedescendant={mo && phang.length ? `tim-${chon}` : undefined}
          enterKeyHint="go"
          /* Màn hẹp dùng chữ 16 px: nhỏ hơn thì iPhone tự phóng to trang khi chạm vào ô. */
          className={`${full ? "h-11 w-full text-base" : "h-10 w-56 text-sm xl:w-72"} rounded-md border border-solid border-line bg-surface2 pl-9 pr-16 font-sans text-ink transition-colors placeholder:text-soft focus:border-primary focus:outline-none [&::-webkit-search-cancel-button]:hidden`}
        />
        <span className="absolute right-2 flex items-center gap-1">
          {coTu && tai && <Loader2 size={15} className="animate-spin text-soft" />}
          {query ? (
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { onQuery(""); o.current?.focus(); }}
              aria-label={tr("Xoá chữ đã gõ", "Effacer", "Clear")}
              className="grid h-7 w-7 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-soft hover:text-ink"><X size={15} /></button>
          ) : !full && (
            <kbd aria-hidden className="pointer-events-none rounded-md border border-solid border-line bg-surface px-1.5 py-0.5 font-sans text-[11px] font-semibold text-soft">Ctrl K</kbd>
          )}
        </span>
      </label>
      </div>

      {mo && (
        <div ref={khung} id="tim-ket-qua" role="listbox" aria-label={nhan} onMouseDown={(e) => { if (!full) e.preventDefault(); }}
          className={full ? "min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5 pb-8"
            : "absolute right-0 top-full z-50 mt-2 max-h-[70vh] w-96 overflow-y-auto rounded-2xl border border-solid border-line bg-surface p-1.5 shadow-[0_20px_50px_rgb(0,0,0,0.22)] xl:w-[28rem]"}>
          {!session ? (
            <p className="m-0 px-3 py-3 text-sm text-soft">{t("search.need_login")}</p>
          ) : !coTu ? (
            <>
              {gan.length > 0 && <TieuDe><span className="inline-flex items-center gap-1.5"><History size={13} />{tr("Mở gần đây", "Ouverts récemment", "Recently opened")}</span></TieuDe>}
              {phang.map(dong)}
              <TieuDe>{tr("Thử gõ", "Essayez", "Try")}</TieuDe>
              <div className="flex flex-wrap gap-2 px-3 pb-2 pt-1">
                {GOI_Y().map((g) => (
                  <button key={g} type="button" onClick={() => { onQuery(g); o.current?.focus(); }}
                    className="cursor-pointer rounded-full border border-solid border-line bg-surface px-3 py-1.5 font-sans text-xs font-semibold text-ink hover:border-primary">{g}</button>
                ))}
              </div>
            </>
          ) : (
            <>
              {hong && <Loi>{tr("Chưa tải được danh sách bài tập. Kiểm tra kết nối rồi bấm lại vào ô tìm.", "Liste des exercices indisponible. Vérifiez la connexion.", "Could not load exercises. Check your connection.")}</Loi>}
              {hs.loi && <Loi>{tr("Chưa tìm được trong danh sách học sinh. Kiểm tra kết nối rồi gõ lại.", "Recherche d'élèves impossible. Vérifiez la connexion.", "Could not search students. Check your connection.")}</Loi>}
              {!phang.length && !hong && (
                <p className="m-0 px-3 py-3 text-sm text-soft">{tai ? t("loading")
                  : tr(`Không có gì khớp với « ${tu} ». Thử một từ ngắn hơn, hoặc gõ kỹ năng kèm trình độ như « nghe B1 ».`, `Aucun résultat pour « ${tu} ». Essayez un mot plus court, ou une compétence et un niveau : « écoute B1 ».`, `Nothing matches “${tu}”. Try a shorter word, or a skill and level such as “listening B1”.`)}</p>
              )}
              {nhom.map((n) => (
                <div key={n.loai} role="group" aria-label={tenNhom(n.loai)} className="py-1">
                  <TieuDe>{tenNhom(n.loai)}</TieuDe>
                  {n.hien.map(dong)}
                  {!moRong[n.loai] && n.ds.length > n.hien.length && (
                    <button type="button" tabIndex={-1} onClick={() => setMoRong({ ...moRong, [n.loai]: true })}
                      className="cursor-pointer border-0 bg-transparent px-3 py-1.5 font-sans text-xs font-bold text-primary hover:underline">{tr("Xem thêm", "Voir plus", "Show more")}</button>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

import TheCuaToi from "./TheCuaToi.jsx";
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { AlertTriangle, Layers, Lock, Plus, Swords, Play } from "lucide-react";
import ThachDau from "./ThachDau.jsx";
import TourGioiThieu from "../../shared/TourGioiThieu.jsx";
import { useT, tr } from "../../shared/i18n.jsx";
import { KY_NANG } from "../../shared/kyNang.js";
import { Leon } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { MAU_BO, MUC_BO, mauCuaBo, hinhBo, tenNgan } from "../../shared/mauBo.js";
import { HinhIcons8 } from "./hinhTuVung.jsx";
import { phat } from "../../shared/amThanh.js";
import NutTieng from "../../shared/NutTieng.jsx";

/* Thư viện bộ thẻ: tab ngang ở trên (Luyện thẻ, Thách đấu), nội dung bên dưới.
 *
 * ══ VÌ SAO KHÔNG PHẢI `bg-gray-800/80` ══
 *
 * Bản mô tả yêu cầu màu tối viết cứng. Không dùng, vì dự án đã có token tự đảo
 * theo bản sáng/tối (`styles/tokens.css`): `bg-surface` là #FFFFFF ở bản sáng
 * và #1E1E27 ở bản tối. Viết `bg-gray-800/80` thì bản tối trông đúng ý còn bản
 * sáng thành thẻ xám than trên nền trắng — và `check:design` đo tương phản
 * WCAG sẽ đỏ. Token cho ra đúng cái "Premium Dark Soft UI" mong muốn, và không
 * đánh đổi bản sáng để lấy nó.
 */

const tenKyNang = (ma) => ({ CO: tr("Nghe", "Écouter", "Listening"), CE: tr("Đọc", "Lire", "Reading"), PE: tr("Viết", "Écrire", "Writing"), PO: tr("Nói", "Parler", "Speaking") }[ma] ?? tr("Bộ khác", "Autres paquets", "Other decks"));
const NAY = "ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none";

/* Mỗi bộ là một CHỒNG THẺ thật (23/12), cùng dáng với tấm thẻ ở màn học (TheLat3D): tấm trên mang màu bộ, hình ở góc
   như lá bài, phía sau thò lên một tấm trắng ghi một từ có thật trong bộ; rê chuột thì tấm đó rút lên cao hơn. Màu bộ là
   màu nhận dạng, không đảo theo sáng tối (shared/mauBo.js). `dau`: bộ ĐẦU TIÊN mang id cho tour giới thiệu.
   `thuoc` null = không đọc được tiến độ → bỏ hẳn. Chưa thuộc thẻ nào thì cũng không ghi « 0% » (thẻ nào cũng 0% là nhiễu). */
function TheBo({ b, viTri, onMo, dau = false, thuTu = 0, tu, thuoc }) {
  const { nen, dam } = MAU_BO[b.mau ?? mauCuaBo(viTri)];
  const pt = !b.khoa && thuoc != null && b.soThe ? Math.min(100, Math.round((thuoc / b.soThe) * 100)) : 0;
  const nhan = !b.congKhai ? tr("nháp", "brouillon", "draft") : b.khoa && b.gia ? `${b.gia.toLocaleString("vi-VN")}đ` : null;
  return (
    <button id={dau ? "tour-fc-deck" : undefined} type="button" title={b.moTa || undefined} onClick={() => { phat("lat"); onMo(b); }}
      className="mcf-cau-vao group relative block w-full cursor-pointer border-0 bg-transparent p-0 pb-2 pt-9 text-center font-sans outline-none" style={{ animationDelay: `${Math.min(thuTu, 12) * 35}ms`, color: MUC_BO }}>
      <span aria-hidden className={"absolute inset-x-4 bottom-0 top-16 rounded-3xl transition-transform duration-300 group-hover:translate-y-1.5 " + NAY} style={{ background: `color-mix(in srgb, ${nen} 72%, ${dam})` }} />
      <span aria-hidden className={"absolute inset-x-3 top-1 block h-28 -rotate-1 rounded-3xl px-4 pt-2 shadow-[0_4px_12px_rgba(27,32,51,0.14)] transition-transform duration-300 group-hover:-translate-y-3 group-hover:-rotate-3 " + NAY} style={{ background: `color-mix(in srgb, ${nen} 7%, #FFFFFF)` }}>
        {b.khoa ? <Lock size={15} className="mt-0.5" /> : <span lang="fr" className="block truncate text-sm font-bold">{tu?.[0]}</span>}
      </span>
      <span className={"relative flex h-44 max-sm:h-40 flex-col items-center justify-center overflow-hidden rounded-3xl px-5 max-sm:px-2.5 shadow-[0_10px_22px_rgba(27,32,51,0.16)] transition-transform duration-300 group-hover:translate-y-0.5 group-focus-visible:ring-4 group-focus-visible:ring-primary group-active:scale-[0.98] " + NAY} style={{ background: nen }}>
        <span aria-hidden className="absolute left-4 top-4 max-sm:left-3 max-sm:top-3"><HinhIcons8 id={hinhBo(b)} size={32} /></span>
        <span aria-hidden className="absolute bottom-4 right-4 rotate-180 max-sm:hidden"><HinhIcons8 id={hinhBo(b)} size={32} /></span>
        {nhan && <span className="absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-extrabold text-white" style={{ background: dam }}>{nhan}</span>}
        <span className="line-clamp-3 text-xl max-sm:text-base max-sm:leading-tight font-extrabold leading-tight tracking-tight [text-wrap:balance]">{tenNgan(b.ten)}</span>
        <span id={dau ? "tour-fc-count" : undefined} className="absolute bottom-4 left-5 text-[13px] max-sm:inset-x-1 max-sm:bottom-3 max-sm:text-xs font-bold">
          {b.soThe} {tr("thẻ", "cartes", "cards")}{pt > 0 && <>, {pt}% {tr("đã thuộc", "acquis", "mastered")}</>}
        </span>
        {pt > 0 && <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-white/50"><span className="block h-full" style={{ width: `${pt}%`, background: dam }} /></span>}
      </span>
    </button>
  );
}

/* Bộ của chính học sinh: một dải riêng phía trên, xoè ba thẻ mang TỪ THẬT trong sổ của họ (chưa có từ thì thẻ trống). */
const XOE = [["cam", "-rotate-12 group-hover:-rotate-[18deg]", "left-0"], ["la", "rotate-2 group-hover:-translate-y-2", "left-[4.75rem]"], ["tim", "rotate-12 group-hover:rotate-[18deg]", "left-[9.5rem]"]];
function DaiCuaMinh({ soTu, onHoc }) {
  const co = Array.isArray(soTu) && soTu.length > 0;
  return (
    <section className="mcf-cau-vao group mb-7 flex flex-wrap items-center gap-x-7 gap-y-4 rounded-[1.75rem] border border-solid border-line bg-surface px-6 py-5 shadow-sm max-sm:px-4">
      <div aria-hidden className="relative h-24 w-60 shrink-0 max-sm:hidden">
        {XOE.map(([mau, xoay, cho], i) => (
          <span key={mau} className={`absolute top-1 grid h-[5.5rem] w-20 place-items-center overflow-hidden rounded-xl p-1.5 text-center text-xs font-extrabold leading-tight shadow-md transition-transform duration-300 ${NAY} ${xoay} ${cho}`} style={{ background: MAU_BO[mau].nen, color: MUC_BO }}>
            <span lang="fr" className="line-clamp-3 max-w-full break-words">{co ? soTu[i]?.matTruoc : ""}</span>
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1 basis-52">
        <h2 className="m-0 text-xl font-extrabold tracking-tight text-ink">{tr("Bộ từ của bạn", "Vos propres mots", "Your own words")}</h2>
        <p className="m-0 mt-1 text-sm text-soft">{tr("Từ bạn tự ghi, ôn theo lịch nhắc.", "Vos mots, révisés au bon moment.", "Words you saved, reviewed on time.")}{co && <> {soTu.length} {tr("thẻ", "cartes", "cards")}.</>}</p>
      </div>
      <div className="flex flex-wrap gap-2 max-sm:w-full">
        <Link to="/etudiant/the-cua-toi" className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-solid border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink no-underline transition-colors hover:bg-surface2"><Plus size={16} /> {tr("Thêm từ", "Ajouter", "Add words")}</Link>
        {co && <button type="button" onClick={onHoc} className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-bold text-on-primary transition-transform active:scale-[0.98]"><Play size={14} fill="currentColor" /> {tr("Học ngay", "Étudier", "Study now")}</button>}
      </div>
    </section>
  );
}

const LO_XO = { type: "spring", stiffness: 420, damping: 34 };
const LUOI = "grid grid-cols-2 gap-x-5 gap-y-6 max-sm:gap-x-3 max-sm:gap-y-4 lg:grid-cols-3 xl:grid-cols-4";

/* 15/11 (chủ dự án): `trang` = "choi" (trò Flashcard ở sảnh: tab « Luyện thẻ » + « Thách đấu », gộp
   trò Đấu Flashcard cũ vào) hoặc "cua-toi" (mục riêng « Flashcard của tôi » ở thanh bên: tạo và ôn thẻ). */
export default function ThuVienBoThe({ ds, onMo, soTu, onOnSoTu, onThemThe, onSuaThe, onOnLoc, onXoaThe, ten, trang = "choi", tuMau, daThuoc, apiDau }) {
  const [kyNang, setKyNang] = useState("TAT");
  /* Tab đang xem: ?tab=dau (liên kết cũ /etudiant/thach-dau) thắng; không thì nhớ trong trình duyệt. */
  const [tab, setTab] = useState(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "dau") return "dau";
    try { return localStorage.getItem("mcf-fc-tab") === "dau" ? "dau" : "co-san"; } catch { return "co-san"; }
  });
  const doiTab = (x) => { setTab(x); phat("tiep"); try { localStorage.setItem("mcf-fc-tab", x); } catch { /* bỏ qua */ } };
  const t = useT();

  const hien = useMemo(
    () => (Array.isArray(ds) ? ds.filter((b) => kyNang === "TAT" || b.kyNang === kyNang) : []),
    [ds, kyNang],
  );
  /* « Tất cả » chia theo kỹ năng: 37 bộ dồn một lưới thì không tìm được gì. Bộ thiếu kỹ năng vẫn hiện, ở nhóm cuối. */
  const nhom = [...KY_NANG.map((k) => k.ma), "KHAC"]
    .map((ma) => ({ ma, bo: hien.filter((b) => (ma === "KHAC" ? !KY_NANG.some((k) => k.ma === b.kyNang) : b.kyNang === ma)) }))
    .filter((n) => n.bo.length);
  const TAB = [
    ["co-san", tr("Luyện thẻ", "S'entraîner", "Practise"), Layers],
    ["dau", tr("Thách đấu", "Duel", "Duel"), Swords],
  ];
  const cuaToi = trang === "cua-toi";

  return (
    <MotionConfig reducedMotion="user">
    <div className={"mx-auto px-4 py-6 " + (trang === "cua-toi" ? "max-w-5xl" : "max-w-6xl")}>
      <TourGioiThieu khoa="hasSeenFlashcardTour" choXong="hasSeenGiaoDienTour" sanSang={!cuaToi && tab === "co-san" &&Array.isArray(hien) && hien.length > 0} steps={[
        { target: "#tour-fc-tabs", title: t("tour.fc1_title"), content: t("tour.fc1_body"), placement: "bottom" },
        { target: "#tour-fc-deck", title: t("tour.fc2_title"), content: t("tour.fc2_body") },
        { target: "#tour-fc-count", title: t("tour.fc3_title"), content: t("tour.fc3_body") },
      ]} />
      <DaiDauTrang kieu={cuaToi ? "the_cua_toi" : "bo_the"} cam="hoc" phai={<NutTieng />} khongDe={cuaToi} gon={!cuaToi} tieuDe="Flashcard"
        moTa={cuaToi
          ? tr("Thẻ của riêng bạn: tự tạo, tự xếp nhóm, ôn theo lịch nhắc đúng lúc sắp quên.", "Vos cartes à vous : créez, classez, révisez au bon moment.", "Your own cards: make, group and review them at the right time.")
          : tr("Luyện các bộ thẻ có sẵn hoặc thách đấu bạn bè.", "Révisez les paquets ou défiez vos amis.", "Practise ready-made decks or duel your friends.")} />

      {/* Hai mục nằm ngang (26/10, theo chủ dự án). */}
      {!cuaToi && (
        <LayoutGroup id="tab-flashcard">
          <div role="tablist" className="grid grid-cols-2 gap-1 rounded-2xl border border-solid border-line bg-surface p-1 shadow-sm">
            {TAB.map(([ma, ten, Icon]) => {
              const chon = tab === ma;
              return (
                <button key={ma} type="button" role="tab" aria-selected={chon} onClick={() => doiTab(ma)}
                  className={"relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-transparent px-3 py-2.5 font-sans text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary " + (chon ? "" : "text-soft hover:bg-surface2 hover:text-ink")} style={chon ? { color: MUC_BO } : undefined}>
                  {chon && <motion.span layoutId="o-tab" aria-hidden className="absolute inset-0 rounded-xl" style={{ background: MAU_BO.xanh.nen }} transition={LO_XO} />}
                  <Icon size={17} className="relative" /><span className="relative">{ten}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      )}

      <div className="mt-4">
        {cuaToi ? (
          <TheCuaToi soTu={soTu} ten={ten} onOn={onOnSoTu} onOnLoc={onOnLoc} onThem={onThemThe} onSua={onSuaThe} onXoa={onXoaThe} />
        ) : tab === "dau" ? (
          <ThachDau nhung api={apiDau} />
        ) : (
          <>
            <LayoutGroup id="loc-flashcard">
              <div id="tour-fc-tabs" role="group" aria-label={tr("Lọc theo kỹ năng", "Filtrer par compétence", "Filter by skill")} className="mb-5 flex flex-wrap gap-1">
                {["TAT", ...KY_NANG.map((k) => k.ma)].map((ma) => {
                  const chon = ma === kyNang;
                  const so = Array.isArray(ds) ? ds.filter((b) => ma === "TAT" || b.kyNang === ma).length : null;
                  return (
                    <button key={ma} type="button" onClick={() => { if (!chon) phat("tiep"); setKyNang(ma); }} aria-pressed={chon}
                      className={"relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-4 py-2 max-sm:px-2.5 font-sans text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary " + (chon ? "text-on-primary" : "text-soft hover:text-ink")}>
                      {chon && <motion.span layoutId="o-loc" aria-hidden className="absolute inset-0 rounded-full bg-primary" transition={LO_XO} />}
                      <span className="relative">{ma === "TAT" ? tr("Tất cả", "Tout", "All") : tenKyNang(ma)}</span>{so != null && <span className="relative text-xs">{so}</span>}
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
            {ds === undefined ? (
              <div role="status" aria-label={tr("Đang tải…", "Chargement…", "Loading…")} className={LUOI}>
                {[0, 1, 2, 3].map((i) => <span key={i} className="mt-9 block h-44 animate-pulse rounded-3xl bg-surface2 motion-reduce:animate-none" />)}
              </div>
            ) : ds === null ? (
              /* KHÔNG ĐỌC ĐƯỢC ≠ CHƯA CÓ BỘ NÀO. */
              <div className="rounded-2xl bg-danger-soft p-6 text-center">
                <AlertTriangle size={20} className="mx-auto text-danger" />
                <p className="m-0 mt-2 font-bold text-ink">{tr("Không đọc được thư viện", "Impossible de charger la bibliothèque", "Couldn't load the library")}</p>
                <p className="m-0 mt-1 text-sm text-ink">{tr("Danh sách trống ở đây KHÔNG có nghĩa là chưa có bộ nào: kiểm tra kết nối rồi tải lại.", "Une liste vide ne veut pas dire qu'il n'y a aucun paquet.", "An empty list doesn't mean there are no decks.")}</p>
              </div>
            ) : hien.length === 0 ? (
              <div className="rounded-2xl bg-surface p-8 text-center ring-1 ring-line">
                <Leon cam="buon-ngu" size={84} className="mx-auto block" />
                <p className="m-0 mt-2 font-bold text-ink">{tr("Chưa có bộ thẻ nào cho kỹ năng này", "Aucun paquet pour cette compétence", "No decks for this skill yet")}</p>
              </div>
            ) : (
              <>
                {kyNang === "TAT" && <DaiCuaMinh soTu={soTu} onHoc={onOnSoTu} />}
                {nhom.map(({ ma, bo }) => (
                  <section key={kyNang + ma} className="mb-9">
                    {kyNang === "TAT" && <h2 className="m-0 mb-1 text-lg font-extrabold tracking-tight text-ink">{tenKyNang(ma)}</h2>}
                    <div className={LUOI}>
                      {bo.map((b, i) => <TheBo key={b.id} b={b} viTri={ds.indexOf(b)} onMo={onMo} dau={b === nhom[0].bo[0]} thuTu={i} tu={tuMau?.get(b.id)} thuoc={daThuoc ? daThuoc.get(b.id) ?? 0 : null} />)}
                    </div>
                  </section>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
    </MotionConfig>
  );
}

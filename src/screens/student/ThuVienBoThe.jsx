import TheCuaToi from "./TheCuaToi.jsx";
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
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

/* Màu nhấn theo kỹ năng. NGOẠI LỆ có chủ ý với quy tắc 2, cùng loại với
   `STAT_GRADIENTS` và `LEVEL_COLORS`: đây là màu NHẬN DẠNG, và chữ đặt trên
   nó luôn là trắng nên tương phản không phụ thuộc sáng/tối. */
const SAC = {
  TAT: "from-slate-700 to-slate-900",
  CO: "from-indigo-500 to-blue-600",
  CE: "from-emerald-500 to-teal-600",
  PE: "from-rose-500 to-pink-600",
  PO: "from-amber-500 to-orange-600",
};

/* Hình trên thẻ bộ, dựng từ CHÍNH vài từ đầu của bộ đó: năm kiểu xoay vòng để mỗi thẻ một dáng. Thuần trang trí. */
function HinhBo({ kieu, tu, b, dam }) {
  const nhan = "whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[13px] font-extrabold shadow-md";
  const hinh = <HinhIcons8 id={hinhBo(b)} size={64} className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none" />;
  if (b.khoa || !tu?.length) {
    return <span className="grid h-full place-items-center"><span className="relative">{hinh}{b.khoa && <span className="absolute -bottom-2 -right-3 grid h-9 w-9 place-items-center rounded-full text-white shadow-md" style={{ background: dam }}><Lock size={16} /></span>}</span></span>;
  }
  const boMao = (x) => x.replace(/^(les|le|la|un|une) |^l'/i, "");
  const ngan = tu.map(boMao).find((x) => x.length >= 3 && x.length <= 7 && !/[^\p{L}]/u.test(x));
  if (kieu === 1 && ngan) {               // ô chữ rời: chỉ khi có từ đủ ngắn, không cắt cụt từ dài
    const chu = [...ngan];
    return (
      <span className="flex h-full flex-col items-center justify-center gap-3">{hinh}
        <span className="flex gap-1">{chu.map((c, i) => <span key={i} className="grid h-8 w-6 place-items-center rounded-md bg-white text-sm font-extrabold uppercase shadow" style={{ transform: `rotate(${i % 2 ? 4 : -4}deg)` }}>{c.trim()}</span>)}</span>
      </span>
    );
  }
  if (kieu === 2) {                       // bóng thoại
    return (
      <span className="flex h-full flex-col justify-center gap-2 px-1">
        <span className="flex items-end gap-1.5"><HinhIcons8 id={hinhBo(b)} size={40} /><span className="min-w-0 truncate rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[13px] font-extrabold shadow-md">{tu[0]}</span></span>
        {tu[1] && <span className="max-w-[85%] self-end truncate rounded-2xl rounded-br-md px-3 py-2 text-[13px] font-extrabold text-white shadow-md" style={{ background: dam }}>{tu[1]}</span>}
        {tu[2] && <span className="max-w-[85%] self-start truncate rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[13px] font-extrabold shadow-md">{tu[2]}</span>}
      </span>
    );
  }
  if (kieu === 3) {                       // xấp giấy
    return (
      <span className="relative mx-auto block h-full w-40">
        <span className="absolute inset-x-1 inset-y-2 rotate-6 rounded-2xl bg-white/50" /><span className="absolute inset-x-1 inset-y-2 -rotate-3 rounded-2xl bg-white/70" />
        <span className="absolute inset-x-1 inset-y-2 flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-white px-2 text-center shadow-lg transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transition-none"><HinhIcons8 id={hinhBo(b)} size={46} /><span className="text-sm font-extrabold leading-tight">{tu[0]}</span></span>
      </span>
    );
  }
  if (kieu === 4) {                       // nhãn nghiêng quanh hình
    return (
      <span className="relative block h-full">
        <span className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">{hinh}</span>
        {tu.slice(0, 3).map((x, i) => <span key={x} className={"absolute max-w-[75%] truncate " + nhan + [" left-0 -top-1 -rotate-6", " bottom-6 right-0 rotate-3", " -bottom-2 left-1 -rotate-2"][i]}>{x}</span>)}
      </span>
    );
  }
  return (                                // chồng nhãn
    <span className="flex h-full flex-col items-center justify-center">{hinh}
      {tu.slice(0, 2).map((x, i) => <span key={x} className={"max-w-full truncate " + nhan} style={{ marginTop: i ? -2 : 6, transform: `rotate(${i ? 2 : -3}deg)`, ...(i ? { background: dam, color: "#FFFFFF" } : {}) }}>{x}</span>)}
    </span>
  );
}

/* Thẻ bộ từ (22/12, theo mẫu chủ dự án gửi): cả thẻ mang màu của bộ, tên lớn ở giữa, hình dưới. Màu bộ là màu nhận
   dạng, không đảo theo sáng tối (shared/mauBo.js). `dau`: thẻ ĐẦU TIÊN trong lưới mang id cho tour giới thiệu.
   `thuoc` null = không đọc được tiến độ → bỏ phần trăm, không ghi 0. */
const KHUNG_THE = "mcf-cau-vao group flex min-h-[19.5rem] w-full flex-col rounded-[1.75rem] border-0 p-5 text-center font-sans shadow-sm";
function TheBo({ b, viTri, onMo, dau = false, thuTu = 0, tu, thuoc }) {
  const { nen, dam } = MAU_BO[b.mau ?? mauCuaBo(viTri)];
  const pt = thuoc != null && b.soThe ? Math.min(100, Math.round((thuoc / b.soThe) * 100)) : null;
  return (
    <button id={dau ? "tour-fc-deck" : undefined} type="button" onClick={() => { phat("lat"); onMo(b); }}
      className={KHUNG_THE + " cursor-pointer outline-none transition-[transform,box-shadow] duration-200 hover:-translate-y-1.5 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-primary motion-reduce:transition-none"}
      style={{ animationDelay: `${Math.min(thuTu, 12) * 40}ms`, background: nen, color: MUC_BO }}>
      <span className="block text-xl font-extrabold leading-tight tracking-tight [text-wrap:balance]">{tenNgan(b.ten)}</span>
      {b.moTa && <span className="mt-1.5 line-clamp-2 text-[13px] leading-snug">{b.moTa}</span>}
      <span id={dau ? "tour-fc-count" : undefined} className="mt-2 block text-xs font-extrabold uppercase tracking-[0.06em]">
        {b.soThe} {tr("thẻ", "cartes", "cards")}{!b.khoa && pt != null && <> · {pt}% {tr("đã thuộc", "acquis", "mastered")}</>}
      </span>
      {(!b.congKhai || (b.khoa && b.gia)) && (
        <span className="mx-auto mt-2 rounded-full px-2.5 py-1 text-xs font-extrabold text-white" style={{ background: dam }}>{!b.congKhai ? tr("nháp", "brouillon", "draft") : `${b.gia.toLocaleString("vi-VN")}đ`}</span>
      )}
      <span aria-hidden className="mt-auto block h-36 w-full pt-3 [background-image:radial-gradient(rgba(255,255,255,.75)_1.5px,transparent_1.5px)] [background-size:14px_14px]"><HinhBo kieu={viTri % 5} tu={tu} b={b} dam={dam} /></span>
    </button>
  );
}

/* Bộ của chính học sinh, luôn đứng đầu. Thẻ nền tối cố định ở cả hai bản sáng tối. */
function TheCuaMinh({ soTu, onHoc }) {
  const co = Array.isArray(soTu) && soTu.length > 0;
  return (
    <div className={KHUNG_THE + " text-white"} style={{ background: MUC_BO }}>
      <h2 className="m-0 text-xl font-extrabold leading-tight tracking-tight text-white">{tr("Bộ từ của bạn", "Vos propres mots", "Your own words")}</h2>
      <p className="m-0 mt-1.5 text-[13px] leading-snug text-white/80">{tr("Từ bạn tự ghi, ôn theo lịch nhắc", "Vos mots, révisés au bon moment", "Words you saved, reviewed on time")}</p>
      {Array.isArray(soTu) && <p className="m-0 mt-2 text-xs font-extrabold uppercase tracking-[0.06em]">{soTu.length} {tr("thẻ", "cartes", "cards")}</p>}
      <div className="mt-auto grid gap-2.5 pt-4">
        <Link to="/etudiant/the-cua-toi" className="grid h-24 place-items-center rounded-2xl border-2 border-dashed border-white/40 text-sm font-extrabold text-white no-underline transition-colors hover:border-white hover:bg-white/10">
          <span className="inline-flex items-center gap-1.5"><Plus size={17} /> {tr("Thêm từ của bạn", "Ajouter un mot", "Add your words")}</span>
        </Link>
        {co && <button type="button" onClick={onHoc} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-white px-4 py-2.5 font-sans text-sm font-extrabold" style={{ color: MUC_BO }}><Play size={14} fill="currentColor" /> {tr("Học ngay", "Étudier", "Study now")}</button>}
      </div>
    </div>
  );
}

/* 15/11 (chủ dự án): `trang` = "choi" (trò Flashcard ở sảnh: tab « Luyện thẻ » + « Thách đấu », gộp
   trò Đấu Flashcard cũ vào) hoặc "cua-toi" (mục riêng « Flashcard của tôi » ở thanh bên: tạo và ôn thẻ). */
export default function ThuVienBoThe({ ds, onMo, soTu, onOnSoTu, onThemThe, onSuaThe, onOnLoc, onXoaThe, ten, trang = "choi", tuMau, daThuoc }) {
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
  const TAB = [
    ["co-san", tr("Luyện thẻ", "S'entraîner", "Practise"), Layers],
    ["dau", tr("Thách đấu", "Duel", "Duel"), Swords],
  ];
  const cuaToi = trang === "cua-toi";

  return (
    <div className={"mx-auto px-4 py-6 " + (trang === "cua-toi" ? "max-w-5xl" : "max-w-6xl")}>
      <TourGioiThieu khoa="hasSeenFlashcardTour" choXong="hasSeenGiaoDienTour" sanSang={!cuaToi && tab === "co-san" &&Array.isArray(hien) && hien.length > 0} steps={[
        { target: "#tour-fc-tabs", title: t("tour.fc1_title"), content: t("tour.fc1_body"), placement: "bottom" },
        { target: "#tour-fc-deck", title: t("tour.fc2_title"), content: t("tour.fc2_body") },
        { target: "#tour-fc-count", title: t("tour.fc3_title"), content: t("tour.fc3_body") },
      ]} />
      <DaiDauTrang kieu={cuaToi ? "the_cua_toi" : "bo_the"} cam="hoc" phai={<NutTieng />} khongDe={cuaToi} tieuDe="Flashcard"
        moTa={cuaToi
          ? tr("Thẻ của riêng bạn: tự tạo, tự xếp nhóm, ôn theo lịch nhắc đúng lúc sắp quên.", "Vos cartes à vous : créez, classez, révisez au bon moment.", "Your own cards: make, group and review them at the right time.")
          : tr("Luyện các bộ thẻ có sẵn hoặc thách đấu bạn bè.", "Révisez les paquets ou défiez vos amis.", "Practise ready-made decks or duel your friends.")} />

      {/* Hai mục nằm ngang (26/10, theo chủ dự án). */}
      {!cuaToi && (
        <div role="tablist" className="relative -mt-12 mx-3 grid grid-cols-2 gap-1.5 rounded-2xl border border-solid border-line bg-surface2 p-1.5 shadow-sm sm:mx-8">
          {TAB.map(([ma, ten, Icon]) => (
            <button key={ma} type="button" role="tab" aria-selected={tab === ma} onClick={() => doiTab(ma)}
              className={"inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-0 px-3 py-2.5 font-sans text-sm font-extrabold transition-colors duration-200 "
                + (tab === ma ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft hover:text-ink")}>
              <Icon size={16} className={tab === ma ? (ma === "dau" ? "text-fuchsia-600" : "text-primary") : ""} />{ten}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4">
        {cuaToi ? (
          <TheCuaToi soTu={soTu} ten={ten} onOn={onOnSoTu} onOnLoc={onOnLoc} onThem={onThemThe} onSua={onSuaThe} onXoa={onXoaThe} />
        ) : tab === "dau" ? (
          <ThachDau nhung />
        ) : (
          <>
            <div id="tour-fc-tabs" className="mb-3 flex flex-wrap gap-2">
              {[{ ma: "TAT", ten: tr("Tất cả", "Tout", "All") }, ...KY_NANG].map((k) => {
                const chon = k.ma === kyNang;
                const so = Array.isArray(ds) ? ds.filter((b) => k.ma === "TAT" || b.kyNang === k.ma).length : null;
                return (
                  <button key={k.ma} type="button" onClick={() => { if (!chon) phat("tiep"); setKyNang(k.ma); }} aria-pressed={chon}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-4 py-2 font-sans text-sm font-bold transition-colors duration-200 ${
                      chon ? `bg-gradient-to-r ${SAC[k.ma]} text-white shadow-md` : "bg-surface text-soft ring-1 ring-line hover:text-ink"}`}>
                    {k.ten}{so != null && <span className={"text-[11px] " + (chon ? "text-white/80" : "text-soft")}>{so}</span>}
                  </button>
                );
              })}
            </div>
            {ds === undefined ? (
              <p className="m-0 py-10 text-center text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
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
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {kyNang === "TAT" && <TheCuaMinh soTu={soTu} onHoc={onOnSoTu} />}
                {hien.map((b, i) => <TheBo key={b.id} b={b} viTri={ds.indexOf(b)} onMo={onMo} dau={i === 0} thuTu={i} tu={tuMau?.get(b.id)} thuoc={daThuoc ? daThuoc.get(b.id) ?? 0 : null} />)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

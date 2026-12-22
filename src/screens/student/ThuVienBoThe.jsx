import TheCuaToi from "./TheCuaToi.jsx";
import React, { useMemo, useState } from "react";
import { AlertTriangle, Layers, Lock, Unlock, Plus, Trash2, Swords } from "lucide-react";
import ThachDau from "./ThachDau.jsx";
import TourGioiThieu from "../../shared/TourGioiThieu.jsx";
import { useT, tr } from "../../shared/i18n.jsx";
import { KY_NANG } from "../../shared/kyNang.js";
import { Leon } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { ChanThe, HinhChim, OMau, THE_BAM } from "../../shared/TheNoiDung.jsx";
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
  CO: "from-indigo-500 to-blue-600",
  CE: "from-emerald-500 to-teal-600",
  PE: "from-rose-500 to-pink-600",
  PO: "from-amber-500 to-orange-600",
};

function ChuCaiDau({ ten, avatar }) {
  if (avatar) {
    return <img src={avatar} alt="" className="h-6 w-6 rounded-full object-cover" />;
  }
  /* Không dùng dịch vụ ảnh đại diện ngẫu nhiên — chúng phục vụ chân dung người
     thật. Thiếu ảnh thì chữ cái đầu, đúng cách avatars.jsx đã làm từ lâu. */
  const chu = String(ten || "?").trim().split(/\s+/).slice(-1)[0]?.[0] ?? "?";
  return (
    <span className="grid h-6 w-6 place-items-center rounded-full bg-primary-soft text-[10px] font-extrabold text-primary">
      {chu.toUpperCase()}
    </span>
  );
}

/* `dau`: thẻ ĐẦU TIÊN trong lưới mang id cho tour giới thiệu.
   22/12: cùng khuôn thẻ với Thi thử (shared/TheNoiDung.jsx), ô màu kỹ năng mang số thẻ. */
function TheBo({ b, onMo, dau = false, thuTu = 0 }) {
  return (
    <button
      id={dau ? "tour-fc-deck" : undefined}
      type="button"
      onClick={() => { phat("lat"); onMo(b); }}
      style={{ animationDelay: `${60 + thuTu * 40}ms` }}
      className={`mcf-cau-vao ${THE_BAM} flex h-full w-full cursor-pointer flex-col p-5 text-left font-sans`}
    >
      <HinhChim Icon={Layers} />
      <span className="flex w-full items-start justify-between gap-2">
        <span id={dau ? "tour-fc-count" : undefined}><OMau mau={SAC[b.kyNang] ?? SAC.CO} nhan={tr("thẻ", "cartes", "cards")}>{b.soThe}</OMau></span>
        <span className="flex flex-wrap items-center justify-end gap-1.5">
          {!b.congKhai && <span className="rounded-full bg-warn-soft px-2 py-1 text-[10px] font-bold text-warn">{tr("nháp", "brouillon", "draft")}</span>}
          {b.traPhi && b.khoa && b.gia ? <span className="rounded-full bg-warn-soft px-2 py-1 text-[10px] font-bold text-warn">{b.gia.toLocaleString("vi-VN")}đ</span> : null}
          {b.traPhi && (
            <span className={`grid h-6 w-6 place-items-center rounded-full ${b.khoa ? "bg-amber-400 text-amber-950" : "bg-ok-soft text-ok"}`}>
              {b.khoa ? <Lock size={12} /> : <Unlock size={12} />}
            </span>
          )}
        </span>
      </span>
      <span className="mt-4 block text-base font-extrabold leading-snug text-ink">{b.ten}</span>
      {b.moTa && <span className="mt-1 line-clamp-2 text-sm text-soft">{b.moTa}</span>}
      <span className="mt-2.5 flex w-full min-w-0 items-center gap-1.5">
        <ChuCaiDau ten={b.tacGia.ten} avatar={b.tacGia.avatar} />
        <span className="truncate text-[11px] font-semibold text-soft">{b.tacGia.ten}</span>
      </span>
      <ChanThe mau={SAC[b.kyNang] ?? SAC.CO}>{tr("Luyện bộ thẻ", "Réviser ce paquet", "Study this deck")}</ChanThe>
    </button>
  );
}

/* 15/11 (chủ dự án): `trang` = "choi" (trò Flashcard ở sảnh: tab « Luyện thẻ » + « Thách đấu », gộp
   trò Đấu Flashcard cũ vào) hoặc "cua-toi" (mục riêng « Flashcard của tôi » ở thanh bên: tạo và ôn thẻ). */
export default function ThuVienBoThe({ ds, onMo, soTu, onOnSoTu, onThemThe, onSuaThe, onOnLoc, onXoaThe, ten, trang = "choi" }) {
  const [kyNang, setKyNang] = useState("CO");
  /* Tab đang xem: ?tab=dau (liên kết cũ /etudiant/thach-dau) thắng; không thì nhớ trong trình duyệt. */
  const [tab, setTab] = useState(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "dau") return "dau";
    try { return localStorage.getItem("mcf-fc-tab") === "dau" ? "dau" : "co-san"; } catch { return "co-san"; }
  });
  const doiTab = (x) => { setTab(x); phat("tiep"); try { localStorage.setItem("mcf-fc-tab", x); } catch { /* bỏ qua */ } };
  const t = useT();

  const hien = useMemo(
    () => (Array.isArray(ds) ? ds.filter((b) => b.kyNang === kyNang) : []),
    [ds, kyNang],
  );
  const TAB = [
    ["co-san", tr("Luyện thẻ", "S'entraîner", "Practise"), Layers],
    ["dau", tr("Thách đấu", "Duel", "Duel"), Swords],
  ];
  const cuaToi = trang === "cua-toi";

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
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
              {KY_NANG.map((k) => {
                const chon = k.ma === kyNang;
                const so = Array.isArray(ds) ? ds.filter((b) => b.kyNang === k.ma).length : null;
                return (
                  <button key={k.ma} type="button" onClick={() => { if (!chon) phat("tiep"); setKyNang(k.ma); }} aria-pressed={chon}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-4 py-2 font-sans text-sm font-bold transition-colors duration-200 ${
                      chon ? `bg-gradient-to-r ${SAC[k.ma] ?? SAC.CO} text-white shadow-md` : "bg-surface text-soft ring-1 ring-line hover:text-ink"}`}>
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
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {hien.map((b, i) => <TheBo key={b.id} b={b} onMo={onMo} dau={i === 0} thuTu={i} />)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

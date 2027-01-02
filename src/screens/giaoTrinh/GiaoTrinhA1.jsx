import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronLeft, Check, Lock, LockOpen, Play, Flag, BookOpen, PenLine, GraduationCap, Users, Trophy, Layers, ClipboardCheck, X, RotateCcw, Download, ChevronRight, Headphones, Mic, MessagesSquare, Languages, Puzzle, FileText, Target } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Leon } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { DauThe, MAU_O, OMau, THE_BAM, THE_NEN } from "../../shared/TheNoiDung.jsx";
import { NutNghe } from "../../shared/docCau.jsx";
import { GIAO_TRINH_A1 } from "../../content/giaoTrinh/a1/index.js";
import { khoaChang, maChangNay, xongChang, tienTrinhGiaoTrinh, moDuoc, baiKeSau, batDauTuDiem, goiYKyNang, kyKiemTra, nenOnA1, baiNoiBat, sauChuDe } from "../../shared/tienTrinhGiaoTrinh.js";
import { anhChuDe, anhCong } from "../../content/giaoTrinh/anhChuDe.js";
import { chuBia, coO, tachTen } from "../../shared/biaBai.js";
import { tiLe } from "../../shared/tienTrinhLuyenTap.js";
import { docGiaoTrinh, datDoiTuong, datBatDau, danhDauDoc, luuTuDanhGia, docDiemViet, docNenA1 } from "../../shared/giaoTrinhDuLieu.js";
import { NoiDungGT, luuYGT } from "./KhoiGiaoTrinh.jsx";
import PhieuTongKet from "./PhieuTongKet.jsx";
import HopTuDanhGia, { demMuc } from "./HopTuDanhGia.jsx";
import { MungXongA1 } from "./ChungNhanA1.jsx";
import { gomLuyenDe, MetaLuyenDe } from "./LuyenDeGT.jsx";
import ManDoc from "../practice/ManDoc.jsx";
import { TheLuyenThem, BanCoBiet } from "./LuyenThemGT.jsx";
import { GIU_SO_DO } from "../../content/giaoTrinh/a1/luyenThem/index.js";
import { luyenThemCua } from "../../content/giaoTrinh/luyenThem.js";
import { locKhoiTheoBan } from "../../shared/locBan.js";
import { CapGT, useCapGT, capCuaMa } from "./capGT.js";
import { useMoHet } from "../../shared/moHet.js";
import { ghepLich, theCuaChuDe } from "../../shared/theGiaoTrinh.js";
import { nguonTheGiaoTrinh } from "../../shared/soTu.js";
import { ngayCong } from "../../shared/sm2.js";
import { khoaViTri, phanMoTuSach } from "../../shared/sachGiaoTrinh.js";

const LuyenBoThe = React.lazy(() => import("../student/LuyenBoThe.jsx"));

/* Giáo trình DELF A1, A2 trong Luyện thi (08/12/2026, docs/thiet-ke-giao-trinh-A1.md; A2 từ 27/12/2026,
 * docs/khung-giao-trinh-A2.md). MỘT màn cho mọi trình độ: `gt` là khung nội dung, `gt.cap` là trình độ.
 * Bản đồ chặng → trang chủ đề → trang bài học. Luật mở bài ở shared/tienTrinhGiaoTrinh.js.
 * KHÔNG hiện số đếm (quy tắc chung): tiến độ chủ đề chỉ là một thanh, không chữ số (chủ dự án 08/12).
 * `duLieu` (chỉ dùng ở preview.html) thay cho phần đọc máy chủ; khi đó các lệnh ghi chỉ đổi state tại chỗ. */

/* Vị trí đang xem nhớ riêng từng trình độ, không lẫn A1 với A2. */
/* Trình độ nền của mỗi giáo trình: bài xếp lớp có 12 câu nền, thiếu thì gợi ý ôn lại trình độ này. */
const CAP_NEN = { A2: "A1", B1: "A2" };
/* 19/12: nút « Bài tiếp theo » ở màn kết quả của bài tập cuối trong một bài học. Giáo trình mở lại ở phần
   sau của cùng chủ đề (tính lúc dựng, khi đã có điểm mới), không phải ở bản đồ. Xoá vị trí cuộn cũ để
   PracticeHub không kéo trang về chỗ của bài vừa xong. */
/* Phần tử đang cuộn trang: <main> trong vỏ app (AppLayout), cả tài liệu ở trang khách. */
export function khungCuon() {
  const m = typeof document !== "undefined" ? document.querySelector("main") : null;
  return m && /auto|scroll/.test(window.getComputedStyle(m).overflowY) ? m : document.scrollingElement;
}
/* 19/12 (chủ dự án): « Thoát » khỏi một bài (hoặc chủ đề) thì quay về đúng dòng vừa rời, không lên đỉnh trang.
   Mã mục lưu ở sessionStorage; trang danh sách dựng xong thì tìm [data-gt-muc] và cuộn mượt tới giữa màn hình. */
const KHOA_CUON_VE = "mcf-gt-cuon-ve";
export const nhoCuon = (ma) => { try { if (ma) sessionStorage.setItem(KHOA_CUON_VE, ma); } catch { /* bỏ qua */ } };
function useCuonVeMuc(khoa) {
  useEffect(() => {
    let ma = null;
    try { ma = sessionStorage.getItem(KHOA_CUON_VE); } catch { /* bỏ qua */ }
    if (!ma) return undefined;
    let lan = 0;
    /* Danh sách hiện dần (accordion, hoạt ảnh vào trang): thử vài nhịp cho tới khi dòng có trong DOM. */
    const t = setInterval(() => {
      const el = [...document.querySelectorAll("[data-gt-muc]")].find((x) => x.getAttribute("data-gt-muc") === ma);
      if (el || ++lan > 20) {
        clearInterval(t);
        try { sessionStorage.removeItem(KHOA_CUON_VE); } catch { /* bỏ qua */ }
        const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        el?.scrollIntoView({ block: "center", behavior: giam ? "auto" : "smooth" });
      }
    }, 80);
    return () => clearInterval(t);
  }, [khoa]);
}
export function diTiepGiaoTrinh(maBai) {
  try {
    sessionStorage.setItem(khoaViTri(capCuaMa(maBai)), JSON.stringify({ trang: "tiep", tu: maBai }));
    const m = JSON.parse(sessionStorage.getItem("mcf-lt-cuon") || "{}");
    delete m.home;
    sessionStorage.setItem("mcf-lt-cuon", JSON.stringify(m));
  } catch { /* bỏ qua */ }
}
const tenVi = (x) => x.tenVi || x.ten;
const NHOM = () => [
  ["hoc", tr("Học nền tảng", "Les bases", "Foundations"), BookOpen, MAU_O.xanh],
  ["luyenDe", tr("Luyện đề DELF", "Entraînement DELF", "DELF practice"), Target, MAU_O.do],
  ["tongKet", tr("Tổng kết", "Bilan", "Wrap-up"), Trophy, MAU_O.luc],
];
/* Ảnh thật từng chủ đề (content/giaoTrinh/anhChuDe.js). Dải màu chỉ lộ ra khi ảnh chưa tải xong hoặc hỏng; là
 * ngoại lệ có chủ ý với token, như chữ trắng trên ảnh: lớp tối ở đáy ảnh giữ tương phản ở cả bản sáng lẫn tối. */
const MAU_CHU_DE = ["from-sky-500 to-blue-600", "from-rose-500 to-pink-600", "from-amber-500 to-orange-600", "from-emerald-500 to-green-600", "from-indigo-500 to-violet-600", "from-teal-500 to-cyan-600", "from-fuchsia-500 to-purple-600", "from-red-500 to-rose-600", "from-cyan-500 to-sky-600"];
const mauCua = (ma) => MAU_CHU_DE[(Number(ma.slice(-1)) || 1) - 1];
function AnhChuDe({ ma, className = "" }) {
  const src = anhChuDe(ma);
  if (!src) return null;
  return <img src={src} alt="" width={800} height={600} loading="lazy" draggable={false} className={`h-full w-full object-cover ${className}`} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />;
}
const EASE = [0.22, 1, 0.36, 1];
const LO_XO = { type: "spring", stiffness: 360, damping: 24 };
/* Lớp trang trí chung của các dải màu: hai vòng tròn mờ + lưới chấm. */
function NenTrangTri() {
  return (
    <>
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
      <span aria-hidden className="pointer-events-none absolute -bottom-14 -left-10 h-32 w-32 rounded-full bg-black/10" />
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(to_left,black,transparent_75%)]" />
    </>
  );
}
/* ── Mở khoá (09/12, chủ dự án) ──
 * Mục vừa mở (chủ đề, kiểm tra giữa chặng, khối B/C) so với danh sách ĐÃ MỪNG lưu trên máy
 * (localStorage). Lần đầu chưa có danh sách thì ghi lặng lẽ, không mừng mọi thứ đang mở sẵn. Mỗi
 * mục mừng một lần trên một máy; chỉ là tiện ích hiển thị, không phải hàng rào tiến trình. */
const khoaDaMo = (cap) => `mcf-gt-${cap.toLowerCase()}-da-mo`;
const dsDangMo = (r) => [
  ...r.chang.flatMap((ch) => [
    ...ch.chuDe.filter((x) => x.tt !== "khoa" && x.tt !== "sapCo").map((x) => `cd:${x.cd.ma}`),
    ...(ch.kiemTra && moDuoc(ch.kiemTra) ? [`kt:${ch.kiemTra.bai.ma}`] : []),
  ]),
  ...[r.khoiB, r.khoiC].filter((k) => k && k.tt === "mo").map((k) => `k:${k.ma}`),
];
function useVuaMo(r) {
  const KHOA_DA_MO = khoaDaMo(useCapGT());
  const hien = dsDangMo(r);
  const khoa = hien.join("|");
  const [vuaMo, setVuaMo] = useState(null);
  useEffect(() => {
    let cu = null;
    try { cu = JSON.parse(localStorage.getItem(KHOA_DA_MO)); } catch { /* bỏ qua */ }
    const luu = (ds) => { try { localStorage.setItem(KHOA_DA_MO, JSON.stringify(ds)); } catch { /* bỏ qua */ } };
    if (!Array.isArray(cu)) { luu(hien); return; }
    const moi = hien.filter((k) => !cu.includes(k));
    if (!moi.length) return;
    luu([...new Set([...cu, ...hien])]);
    setVuaMo(moi[0]);
  }, [khoa]); // eslint-disable-line react-hooks/exhaustive-deps
  return [vuaMo, () => setVuaMo(null)];
}

/* Pháo giấy bắn ra từ một điểm. Hướng và tầm bay tính từ chỉ số (góc vàng), không ngẫu nhiên. */
const MAU_GIAY = ["bg-amber-400", "bg-rose-500", "bg-sky-500", "bg-emerald-500", "bg-violet-500", "bg-pink-400"];
function PhaoGiay({ tre = 0, so = 22 }) {
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/3 z-30">
      {Array.from({ length: so }, (_, i) => {
        const g = (i * 137.5 * Math.PI) / 180;
        const xa = 80 + ((i * 53) % 90);
        return (
          <motion.span key={i} className={`absolute block h-2.5 w-1.5 rounded-[2px] ${MAU_GIAY[i % MAU_GIAY.length]}`}
            initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
            animate={{ x: Math.cos(g) * xa, y: [0, Math.sin(g) * xa * 0.7 - 50, Math.sin(g) * xa * 0.7 + 110], opacity: [0, 1, 1, 0], rotate: 300 + ((i * 47) % 360) }}
            transition={{ duration: 1.7, delay: tre + (i % 5) * 0.03, ease: "easeOut" }} />
        );
      })}
    </span>
  );
}
/* Vòng sáng toả ra quanh mục vừa mở. */
/* `ngang`: thẻ rộng hết hàng, nới theo bề ngang ít hơn kẻo vòng bị mép khung chặng cắt. */
function VongSang({ tre = 0, bo = "rounded-3xl", ngang = false }) {
  return (
    <motion.span aria-hidden className={`pointer-events-none absolute inset-0 z-20 border-4 border-solid border-primary ${bo}`}
      initial={{ opacity: 0, scale: 1 }} animate={{ opacity: [0, 0.9, 0], scaleX: ngang ? [1, 1.01, 1.02] : [1, 1.06, 1.12], scaleY: ngang ? [1, 1.05, 1.1] : [1, 1.06, 1.12] }}
      transition={{ duration: 1.1, delay: tre, repeat: 2, repeatDelay: 0.25 }} />
  );
}
/* Ổ khoá to giữa thẻ ảnh lúc đang mừng: lắc (pha 0) rồi bật mở, bay lên (pha 1). Dùng cho thẻ chủ đề và bài kiểm tra chặng. */
function OKhoaMung({ pha }) {
  return (
    <motion.span aria-hidden className="absolute inset-0 z-10 grid place-items-center bg-black/15" initial={{ opacity: 1 }} animate={{ opacity: pha === 1 ? 0 : 1 }} transition={{ delay: 0.35, duration: 0.3 }}>
      <motion.span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-slate-900 shadow-xl"
        animate={pha === 0 ? { rotate: [0, -14, 14, -10, 10, -4, 0] } : { y: -46, scale: 1.2, rotate: 0 }}
        transition={pha === 0 ? { duration: 0.7 } : { duration: 0.5, ease: EASE }}>
        {pha === 0 ? <Lock size={28} /> : <LockOpen size={28} className="text-blue-600" />}
      </motion.span>
    </motion.span>
  );
}
/* Chạy hiệu ứng khi `bat` chuyển sang true: cuộn tới phần tử, phát âm, trả về pha 0 → 3. */
function useMoKhoa(bat, ref) {
  const giam = useReducedMotion();
  const [pha, setPha] = useState(3);
  useEffect(() => {
    if (!bat) return undefined;
    setPha(0);
    ref.current?.scrollIntoView({ behavior: giam ? "auto" : "smooth", block: "center" });
    const t = [setTimeout(() => { setPha(1); phat("moKhoa"); }, 750), setTimeout(() => setPha(2), 1350), setTimeout(() => setPha(3), 2700)];
    return () => t.forEach(clearTimeout);
  }, [bat]); // eslint-disable-line react-hooks/exhaustive-deps
  return [pha, giam];
}

/* Bóng thoại của Léon báo mục vừa mở, dính đáy màn hình (portal ra body: cha có transform làm kẹt `fixed`). */
function ThongBaoMoKhoa({ ten, loai, onVao, onDong }) {
  useEffect(() => { const t = setTimeout(onDong, 10000); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tieuDe = loai === "cd" ? tr("Mở khoá chủ đề mới!", "Nouveau thème débloqué !", "New topic unlocked!")
    : loai === "kt" ? tr("Bài kiểm tra giữa chặng đã mở!", "Évaluation débloquée !", "Stage test unlocked!")
    : tr("Mở khoá phần mới!", "Nouvelle partie débloquée !", "New section unlocked!");
  return createPortal(
    <motion.div role="status" initial={{ opacity: 0, y: 40, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...LO_XO, delay: 1.5 }}
      className="fixed inset-x-3 bottom-5 z-50 mx-auto flex max-w-md items-center gap-3 rounded-3xl border border-solid border-line bg-surface p-3 pr-4 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.45)]">
      <motion.span className="shrink-0" initial={{ rotate: -12, scale: 0.6 }} animate={{ rotate: [-12, 8, -4, 0], scale: 1 }} transition={{ duration: 0.8, delay: 1.6 }}>
        <Leon cam="yeah" size={56} />
      </motion.span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-extrabold uppercase tracking-wide text-primary">{tieuDe}</span>
        <span lang="fr" className="block truncate text-base font-extrabold text-ink">{ten}</span>
      </span>
      {onVao && (
        <button type="button" onClick={() => { onDong(); onVao(); }}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border-0 bg-primary px-3 py-2 font-sans text-sm font-extrabold text-on-primary">
          {loai === "kt" ? tr("Làm bài", "Commencer", "Start") : tr("Vào học", "Y aller", "Start")} <ArrowRight size={15} />
        </button>
      )}
      <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")}
        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:bg-surface2"><X size={16} /></button>
    </motion.div>,
    document.body,
  );
}
const nutPhu = "inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-line bg-surface py-2 pl-2.5 pr-4 font-sans text-sm font-bold text-ink transition-colors hover:border-primary hover:text-primary";

function DauBai({ tt }) {
  if (tt === "xong") return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ok text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.18),0_4px_10px_-4px_rgba(0,0,0,0.35)]">
      <Check size={18} strokeWidth={3.5} />
    </span>
  );
  if (tt === "hienTai") return <span className="mcf-lt-nhip grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-on-primary"><Play size={13} className="ml-0.5 fill-current" /></span>;
  /* 19/12 (chủ dự án): bài đã mở dùng quyển sách mở, ổ khoá chỉ cho bài còn khoá (ổ khoá mở hé ở cỡ nhỏ trông như khoá). */
  if (tt === "mo") return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><BookOpen size={15} /></span>;
  if (tt === "khoa") return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface2 text-soft"><Lock size={14} /></span>;
  return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-dashed border-line-strong bg-surface text-soft"><PenLine size={13} /></span>;
}

function NhanBai({ tt, o }) {
  if (tt === "xong") return <ChipXong o={o} />;
  if (tt === "hienTai") return <span className="text-xs font-bold text-primary">{tr("Học tiếp ở đây", "Continuez ici", "Continue here")}</span>;
  if (tt === "mo") return <span className="text-xs font-semibold text-primary">{tr("Đã mở", "Ouvert", "Open")}</span>;
  if (tt === "khoa" && o?.noi?.phan === "khoi") return <span className="text-xs font-semibold text-soft">{tr("Mở sau Kiểm tra giữa chặng 3", "Après l'évaluation de l'étape 3", "Opens after the stage 3 test")}</span>;
  if (tt === "khoa") return <span className="text-xs font-semibold text-soft">{tr("Làm xong bài trước", "Après la leçon précédente", "After the previous lesson")}</span>;
  return <span className="text-xs font-semibold text-soft">{tr("Đang soạn", "En préparation", "Being prepared")}</span>;
}

/* Dòng phụ bài đã xong: số bài tập của bài + điểm trung bình (nếu có điểm máy chấm). */
function ChipXong({ o }) {
  const n = o?.baiTap?.length || 0, d = o?.tl;
  return (
    <span className="flex flex-wrap items-center gap-x-1.5 text-xs font-bold text-ok">
      <span>{tr("Đã hoàn thành", "Terminé", "Completed")}</span>
      {n > 0 && <><span aria-hidden className="text-ok/50">•</span><span>{tr(`${n}/${n} bài tập`, `${n}/${n} exercices`, `${n}/${n} exercises`)}</span></>}
      {d != null && <><span aria-hidden className="text-ok/50">•</span><span>{tr(`điểm ${Math.round(d * 100)}%`, `score ${Math.round(d * 100)} %`, `score ${Math.round(d * 100)}%`)}</span></>}
    </span>
  );
}

/* Thanh tiến độ: chỉ vẽ, không in số (aria-label nói bằng chữ, cũng không có số). */
function ThanhTienDo({ x, nen = "bg-surface2", mau = "bg-primary" }) {
  const nhan = x >= 1 ? tr("Đã xong", "Terminé", "Done") : x > 0 ? tr("Đang học", "En cours", "In progress") : tr("Chưa bắt đầu", "Pas commencé", "Not started");
  return (
    <span role="img" aria-label={nhan} className={`block h-2 w-full overflow-hidden rounded-full ${nen}`}>
      <motion.span className={`block h-full rounded-full ${mau}`} initial={{ width: 0 }} animate={{ width: `${x * 100}%` }} transition={{ duration: 0.8, delay: 0.25, ease: EASE }} />
    </span>
  );
}

function ChonDoiTuong({ onChon, dangLuu, loi }) {
  const cap = useCapGT();
  const o = [
    ["TP", tr("Tout public", "Tout public", "Tout public"), tr("Người lớn, sinh viên, người đi làm: bối cảnh công việc, du lịch, đời sống.", "Adultes : travail, voyages, vie quotidienne.", "Adults: work, travel, daily life."), Users],
    ["JR", tr("Junior", "Junior", "Junior"), tr("Học sinh 12 đến 17 tuổi: bối cảnh trường lớp, gia đình, bạn bè.", "Collégiens et lycéens : école, famille, amis.", "Teenagers: school, family, friends."), GraduationCap],
  ];
  return (
    <div className="mcf-cau-vao rounded-3xl border border-solid border-line bg-surface p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <Leon cam="chao" size={64} className="shrink-0" />
        <div>
          <h2 className="m-0 text-xl font-extrabold text-ink">{tr(`Bạn ôn DELF ${cap} bản nào?`, `Quelle version du DELF ${cap} ?`, `Which DELF ${cap} version?`)}</h2>
          <p className="m-0 mt-1 text-sm text-soft">{tr("Hai bản cùng khung đề, khác bối cảnh. Bạn đổi lại được sau.", "Même examen, contextes différents. Modifiable plus tard.", "Same exam, different contexts. You can change it later.")}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {o.map(([ma, ten, mo, Icon]) => (
          <button key={ma} type="button" disabled={dangLuu} onClick={() => { phat("bam"); onChon(ma); }}
            className="flex cursor-pointer items-start gap-3 rounded-2xl border border-solid border-line bg-surface p-4 text-left font-sans transition-colors hover:border-primary">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><Icon size={22} /></span>
            <span><span className="block text-base font-extrabold text-ink">DELF {cap} {ten}</span><span className="mt-0.5 block text-sm text-soft">{mo}</span></span>
          </button>
        ))}
      </div>
      {loi && <p className="m-0 mt-3 text-sm font-bold text-danger">{tr("Chưa lưu được lựa chọn, bạn thử lại nhé.", "Choix non enregistré, réessayez.", "Couldn't save your choice, please try again.")}</p>}
    </div>
  );
}

/* Nhãn trạng thái chủ đề trên dải màu (chữ, không số). */
function NhanChuDe({ tt }) {
  const [chu, lop] = {
    dang: [tr("Đang học", "En cours", "In progress"), "bg-white text-slate-900"],
    xong: [tr("Đã xong", "Terminé", "Done"), "bg-white text-ok"],
    khoa: [tr("Chưa mở", "Verrouillé", "Locked"), "bg-black/55 text-white"],
    sapCo: [tr("Đang soạn", "En préparation", "Being prepared"), "bg-black/55 text-white"],
  }[tt] || [tr("Đã mở", "Ouvert", "Open"), "bg-white/90 text-slate-900"];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold backdrop-blur ${lop}`}>
      {tt === "dang" && <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-primary" /></span>}
      {tt === "xong" && <Check size={12} strokeWidth={3} />}
      {tt === "khoa" && <Lock size={11} />}
      {chu}
    </span>
  );
}

function TheChuDe({ x, so, k, onMo, vuaMo }) {
  const ref = useRef(null);
  const [pha, giam] = useMoKhoa(vuaMo, ref);
  // Lúc đang mừng (pha 0, 1) thẻ còn trông như chưa mở: nhạt màu, có ổ khoá; pha 2 ảnh lên màu.
  const tat = x.tt === "khoa" || x.tt === "sapCo" || pha < 2;
  const dang = x.tt === "dang";
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 22, scale: 0.96 }} animate={pha === 2 && !giam ? { opacity: 1, y: [0, -10, 0], scale: [1, 1.04, 1] } : { opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: pha === 2 ? 0.6 : 0.45, delay: pha < 3 ? 0 : 0.06 * k, ease: EASE }} className="relative h-full">
      {vuaMo && pha < 3 && !giam && <VongSang tre={0.6} />}
      {vuaMo && pha >= 1 && pha < 3 && !giam && <PhaoGiay />}
      <motion.button type="button" data-gt-muc={x.cd.ma} onClick={() => onMo(x)} initial="nghi" animate={pha === 2 ? "mo" : "nghi"} whileHover={tat ? undefined : "mo"} whileFocus={tat ? undefined : "mo"} whileTap={{ scale: 0.98 }}
        variants={{ nghi: { y: 0 }, mo: { y: -5 } }} transition={LO_XO}
        className={`group relative isolate flex h-full min-h-[232px] w-full cursor-pointer flex-col overflow-hidden rounded-3xl border-0 bg-gradient-to-br ${mauCua(x.cd.ma)} p-0 text-left font-sans text-white shadow-sm transition-shadow duration-300 hover:shadow-xl ${dang ? "ring-2 ring-primary ring-offset-2 ring-offset-bg" : ""}`}>
        <span aria-hidden className={`absolute inset-0 -z-10 transition-[filter] duration-700 ${tat ? "saturate-[.3]" : ""}`}>
          <AnhChuDe ma={x.cd.ma} className="transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 via-40% to-transparent" />
        </span>
          {vuaMo && pha < 2 && !giam && <OKhoaMung pha={pha} />}
        <span className="flex items-center justify-between p-4">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-solid border-white/50 bg-black/55 text-[15px] font-extrabold tabular-nums backdrop-blur-sm">{so}</span>
          <NhanChuDe tt={pha < 2 ? "khoa" : x.tt} />
        </span>
        <span className="mt-auto block p-4 pt-8">
          <span className="flex items-end gap-3">
            <span className="min-w-0 flex-1">
              <span lang="fr" className="block text-[26px] font-extrabold leading-[1.08] tracking-[-0.025em] [text-wrap:balance]">{x.cd.ten}</span>
              <span className="mt-1.5 block text-[13px] font-semibold leading-snug text-white/85">{tenVi(x.cd)}</span>
            </span>
            {!tat && (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-slate-900 shadow-md transition-transform duration-300 group-hover:translate-x-1">
                <ArrowRight size={17} strokeWidth={2.5} />
              </span>
            )}
          </span>
          {x.tt !== "sapCo" && !tat && <span className="mt-3 block"><ThanhTienDo x={x.tienDo} nen="bg-white/30" mau={x.tt === "xong" ? "bg-emerald-400" : "bg-white"} /></span>}
        </span>
      </motion.button>
    </motion.div>
  );
}

/* Cổng kiểm tra giữa chặng: thẻ ảnh ngang cùng kiểu thẻ chủ đề (01/01/2027, chủ dự án), dưới tên bài là các chủ đề
 * được kiểm tra. Ảnh leo núi theo số chặng (ANH_CONG). */
function DongCong({ o, so, chuDe, k = 0, onMo, vuaMo }) {
  const ref = useRef(null);
  const [pha, giam] = useMoKhoa(vuaMo, ref);
  if (!o) return null;
  const mo = moDuoc(o) && pha >= 2, xong = o.tt === "xong", src = anhCong(so);
  return (
    <div ref={ref} className="relative">
    {vuaMo && pha < 3 && !giam && <VongSang tre={0.5} ngang />}
    {vuaMo && pha >= 1 && pha < 3 && !giam && <PhaoGiay so={16} />}
    <motion.button type="button" onClick={() => onMo(o)} initial={{ opacity: 0, y: 14 }} animate={pha === 2 && !giam ? { opacity: 1, y: [0, -6, 0] } : { opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: pha < 3 ? 0 : 0.06 * k, ease: EASE }}
      whileHover={{ y: -3 }} whileTap={{ scale: 0.99 }}
      className={`group relative isolate flex min-h-[168px] w-full cursor-pointer flex-col overflow-hidden rounded-3xl border-0 bg-gradient-to-br from-amber-600 to-orange-800 p-0 text-left font-sans text-white shadow-sm transition-shadow duration-300 hover:shadow-xl ${o.tt === "hienTai" ? "ring-2 ring-primary ring-offset-2 ring-offset-bg" : ""}`}>
      <span aria-hidden className={`absolute inset-0 -z-10 transition-[filter] duration-700 ${mo ? "" : "saturate-[.3]"}`}>
        {src && <img src={src} alt="" loading="lazy" draggable={false} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />}
        <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/10 sm:bg-gradient-to-r sm:from-slate-950/90 sm:via-slate-950/60 sm:to-slate-950/5" />
      </span>
      {vuaMo && pha < 2 && !giam && <OKhoaMung pha={pha} />}
      <span className="flex items-center justify-between p-4">
        <span className="grid h-9 w-9 place-items-center rounded-full border border-solid border-white/50 bg-black/55">{xong ? <Trophy size={17} /> : mo ? <Flag size={17} /> : <ClipboardCheck size={17} />}</span>
        <NhanChuDe tt={!mo && o.tt !== "sapCo" ? "khoa" : o.tt} />
      </span>
      <span className="mt-auto flex items-end gap-3 p-4 pt-2">
        <span className="min-w-0 flex-1">
          <span className="block text-[26px] font-extrabold leading-[1.08] tracking-[-0.025em] [text-wrap:balance]">{o.bai.ten}</span>
          <span lang="fr" className="mt-1.5 block text-[13px] font-semibold leading-snug text-white/85">{chuDe.join(" · ")}</span>
          {mo && xong && o.tl != null && <span className="mt-1 block text-[13px] font-bold">{tr(`Điểm ${Math.round(o.tl * 100)}%`, `Score ${Math.round(o.tl * 100)} %`, `Score ${Math.round(o.tl * 100)}%`)}</span>}
        </span>
        {mo && (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-slate-900 shadow-md transition-transform duration-300 group-hover:translate-x-1"><ArrowRight size={17} strokeWidth={2.5} /></span>
        )}
      </span>
    </motion.button>
    </div>
  );
}

/* ── Đường nối giữa các chặng (01/01/2027, chủ dự án) ──
 * Khung chiếm chỗ là h-9 với lề âm; trục bên trong vươn thêm 8px mỗi đầu (-inset-y-2) để hai chốt neo nằm đúng
 * trên viền thẻ trên và thẻ dưới. `tt`: "xong" | "mo" | "khoa". Chỉ là trang trí nên ẩn với trình đọc màn hình. */
const CHOT = "absolute box-content h-1.5 w-1.5 -translate-x-1/2 rounded-full border-2 border-solid border-surface";
function NutKhop({ tt }) {
  const [lop, Icon, co, net] = {
    xong: ["border-0 bg-ok text-white", Check, 12, 3.5],
    mo: ["border border-solid border-primary/30 bg-surface text-primary shadow-sm", ChevronDown, 13, 2.75],
    khoa: ["border border-solid border-line bg-surface2 text-soft", Lock, 10, 2.5],
  }[tt];
  return <span className={`absolute left-1/2 top-1/2 z-10 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${lop}`}><Icon size={co} strokeWidth={net} /></span>;
}
function DuongNoi({ tt, className = "" }) {
  const giam = useReducedMotion();
  const truc = { xong: "w-[3px] bg-ok", mo: "w-[3px] bg-gradient-to-b from-amber-400 to-primary", khoa: "w-0.5 bg-[repeating-linear-gradient(to_bottom,var(--mcf-line-strong)_0_3px,transparent_3px_5px)]" }[tt];
  const [chotTren, chotDuoi] = { xong: ["bg-ok", "bg-ok"], mo: ["bg-amber-400", "bg-primary"], khoa: ["bg-line-strong", "bg-line-strong"] }[tt];
  return (
    <div aria-hidden className={`pointer-events-none relative z-10 -my-3 h-9 ${className}`}>
      <span className="absolute -inset-y-2 left-1/2 w-0">
        <span className={`absolute inset-y-1 left-0 -translate-x-1/2 ${truc}`} />
        {tt === "mo" && !giam && (
          <motion.span className="absolute -left-[3px] h-1.5 w-1.5 rounded-full bg-primary" animate={{ top: ["8%", "82%"], opacity: [0, 1, 1, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }} />
        )}
        <span className={`${CHOT} -top-px left-0 ${chotTren}`} />
        <span className={`${CHOT} -bottom-px left-0 ${chotDuoi}`} />
      </span>
      <NutKhop tt={tt} />
    </div>
  );
}
/* Nhánh chữ T ngược từ chặng cuối xuống Khối B và Khối C. Hai thẻ cách nhau gap-4 nên tâm mỗi thẻ ở 25% − 4px
   tính từ mép ngoài. Điện thoại: hai thẻ xếp dọc, chỉ cần một trục thẳng. */
function DuongNoiKhoi({ tt }) {
  const [vien, nen] = { xong: ["border-solid border-ok", "bg-ok"], mo: ["border-solid border-primary/60", "bg-primary"], khoa: ["border-dashed border-line-strong", "bg-line-strong"] }[tt];
  return (
    <>
      <DuongNoi tt={tt} className="md:hidden" />
      <div aria-hidden className="pointer-events-none relative z-10 -my-3 hidden h-9 md:block">
        <span className="absolute -inset-y-2 inset-x-0">
          <span className={`absolute left-1/2 top-1 h-[calc(50%-4px)] -translate-x-1/2 border-0 border-l-2 ${vien}`} />
          <span className={`absolute bottom-1 left-[calc(25%-4px)] right-[calc(25%-4px)] top-1/2 -translate-y-px rounded-t-xl border-x-2 border-b-0 border-t-2 ${vien}`} />
          <span className={`${CHOT} -top-px left-1/2 ${nen}`} />
          <span className={`${CHOT} -bottom-px left-[calc(25%-3px)] ${nen}`} />
          <span className={`${CHOT} -bottom-px left-[calc(75%+3px)] ${nen}`} />
        </span>
        <NutKhop tt={tt} />
      </div>
    </>
  );
}

/* Chặng nào đang mở: mặc định chỉ chặng hiện tại, học viên bấm thì nhớ trong phiên. Sang chặng mới thì bỏ các
   lựa chọn cũ, nên chặng hiện tại luôn mở sẵn. Vừa rời một chủ đề thì chặng chứa nó cũng mở, để useCuonVeMuc
   có chỗ cuộn về; vừa mở khoá một mục thì chặng của mục đó mở ra để thấy pháo giấy. */
function useChangMo(r, maNay, vuaMo) {
  const khoa = `mcf-gt-chang-mo-${useCapGT().toLowerCase()}`;
  const [chon, setChon] = useState(() => {
    let cu = {}, ve = null;
    try { const d = JSON.parse(sessionStorage.getItem(khoa)); if (d?.nay === maNay) cu = d.mo || {}; ve = sessionStorage.getItem(KHOA_CUON_VE); } catch { /* bỏ qua */ }
    const chVe = ve && r.chang.find((c) => c.chuDe.some((x) => x.cd.ma === ve));
    return chVe ? { ...cu, [chVe.ch.ma]: true } : cu;
  });
  const dat = (mo) => setChon((c) => {
    const m = { ...c, ...mo };
    try { sessionStorage.setItem(khoa, JSON.stringify({ nay: maNay, mo: m })); } catch { /* bỏ qua */ }
    return m;
  });
  useEffect(() => {
    const ma = vuaMo?.slice(vuaMo.indexOf(":") + 1);
    const ch = ma && r.chang.find((c) => c.kiemTra?.bai.ma === ma || c.chuDe.some((x) => x.cd.ma === ma));
    if (ch) dat({ [ch.ch.ma]: true });
  }, [vuaMo]); // eslint-disable-line react-hooks/exhaustive-deps
  return [(ma) => chon[ma] ?? ma === maNay, dat];
}

/* Một chặng: thanh tiêu đề là nút đóng mở; đóng thì còn một dòng vẫn đủ tên chủ đề và trạng thái. */
function TheChang({ ch, i, nay, mo, onDoi, children }) {
  const xong = xongChang(ch), khoa = khoaChang(ch), soan = ch.chuDe.every((x) => x.tt === "sapCo");
  const than = `gt-chang-${ch.ch.ma}`;
  const nhan = xong ? tr("Đã xong", "Terminé", "Done") : soan ? tr("Đang soạn", "En préparation", "Being prepared") : khoa ? tr("Chưa mở", "Verrouillé", "Locked") : "";
  return (
    <motion.section initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 * i, ease: EASE }}
      className="relative overflow-hidden rounded-[28px] border border-solid border-line bg-surface">
      <h3 className="m-0">
        <button type="button" onClick={onDoi} aria-expanded={mo} aria-controls={than}
          className={`group flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-4 text-left font-sans transition-colors hover:bg-surface2/60 sm:px-5 ${mo ? "pb-3 pt-4" : "py-3"}`}>
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-lg font-extrabold shadow-sm ${xong ? "bg-ok text-white" : khoa ? "bg-surface2 text-soft" : nay ? "bg-primary text-on-primary" : "bg-primary-soft text-primary"}`}>
            {xong ? <Check size={20} strokeWidth={3} /> : khoa ? <Lock size={17} /> : i + 1}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2.5 text-xs font-bold text-soft">
              <span className="uppercase tracking-wide">{tr(`Chặng ${i + 1}`, `Étape ${i + 1}`, `Stage ${i + 1}`)}</span>
              {!mo && (
                <span aria-hidden className="flex items-center gap-1">
                  {ch.chuDe.map((x) => <span key={x.cd.ma} className={`h-1.5 w-4 rounded-full ${x.tt === "xong" ? "bg-ok" : x.tt === "dang" ? "bg-primary" : "bg-line-strong"}`} />)}
                </span>
              )}
              {!mo && nhan && <span className={xong ? "text-ok" : ""}>{nhan}</span>}
            </span>
            <span lang="fr" className="block text-base font-extrabold leading-snug text-ink">{ch.chuDe.map((x) => x.cd.ten).join(" · ")}</span>
          </span>
          {nay && !xong && !khoa && <span className="hidden shrink-0 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary sm:inline">{tr("Bạn đang ở đây", "Vous êtes ici", "You are here")}</span>}
          <ChevronDown size={20} aria-hidden className={`shrink-0 text-soft transition-transform duration-300 motion-reduce:transition-none ${mo ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={than} hidden={!mo} className="px-4 pb-4 sm:px-5 sm:pb-5">{mo && children}</div>
    </motion.section>
  );
}

function BanDo({ r, onOnA1, doiTuong, onDoiDoiTuong, onMoChuDe, onMoBai, onMoKhoi, onOnKyNang, onThiThu }) {
  const cap = useCapGT(), khoaLamQuen = cap === "A1" ? "mcf-gt-lam-quen" : `mcf-gt-lam-quen-${cap}`;
  const tiep = r.hienTai;
  /* « Làm quen kỳ thi » mở hay đóng: nhớ trong phiên, để mở một bài rồi quay ra vẫn còn mở (19/12). */
  const [moLamQuen, setMoLamQuen] = useState(() => { try { return sessionStorage.getItem(khoaLamQuen) === "1"; } catch { return false; } });
  const [vuaMo, xongMung] = useVuaMo(r);
  const [loaiMo, maMo] = vuaMo ? [vuaMo.split(":")[0], vuaMo.slice(vuaMo.indexOf(":") + 1)] : [];
  const cdMo = loaiMo === "cd" ? r.chang.flatMap((c) => c.chuDe).find((x) => x.cd.ma === maMo) : null;
  const ktMo = loaiMo === "kt" ? r.chang.map((c) => c.kiemTra).find((o) => o?.bai.ma === maMo) : null;
  const maNay = maChangNay(r);
  const [dangMo, datMo] = useChangMo(r, maNay, vuaMo);
  const moCaChang = r.chang.every((ch) => dangMo(ch.ch.ma));
  const ttNoi = (truoc, ch) => (khoaChang(ch) ? "khoa" : xongChang(truoc) && xongChang(ch) ? "xong" : "mo");
  const dsKhoi = [r.khoiB, r.khoiC].filter(Boolean), baiKhoi = dsKhoi.flatMap((k) => k.bai).filter((o) => o.tt !== "sapCo");
  const ttKhoi = !dsKhoi.some((k) => k.tt === "mo") ? "khoa" : baiKhoi.length && baiKhoi.every((o) => o.tt === "xong") ? "xong" : "mo";
  const khoiMo = loaiMo === "k" ? [r.khoiB, r.khoiC].find((x) => x?.ma === maMo) : null;
  return (
    <div className="grid gap-4">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}
        className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-4 text-white shadow-[0_20px_50px_-20px_rgba(49,46,129,0.6)] sm:p-5">
        <NenTrangTri />
        {/* Ba hình bay nhẹ phía phải, lấy từ ba chủ đề đầu (trang trí). */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-4 hidden w-56 sm:block">
          {[1, 4, 7].map((n) => `${cap.toLowerCase()}-cd${n}`).filter(anhChuDe).map((ma, j) => (
            <motion.span key={ma} className={`absolute block h-16 w-16 rounded-2xl bg-white p-[3px] shadow-lg ${["right-36 top-5", "right-16 top-14", "right-2 top-3"][j]}`}
              initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1, y: [0, -8, 0], rotate: [j % 2 ? -6 : 6, j % 2 ? 4 : -4, j % 2 ? -6 : 6] }}
              transition={{ opacity: { duration: 0.4, delay: 0.2 + j * 0.1 }, scale: { ...LO_XO, delay: 0.2 + j * 0.1 }, y: { duration: 3.4 + j * 0.6, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 5 + j, repeat: Infinity, ease: "easeInOut" } }}>
              <AnhChuDe ma={ma} className="rounded-[13px]" />
            </motion.span>
          ))}
        </span>
        <div className="relative flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur">{doiTuong === "JR" ? "Junior" : "Tout public"}</span>
          <button type="button" onClick={onDoiDoiTuong} className="cursor-pointer rounded-full border-0 bg-transparent px-2 py-1 font-sans text-xs font-bold text-white/90 underline-offset-2 hover:underline">{tr("Đổi bản", "Changer", "Switch")}</button>
        </div>
        <h2 className="relative m-0 mt-1.5 text-xl font-extrabold sm:text-2xl">{tr(`Giáo trình DELF ${cap}`, `Parcours DELF ${cap}`, `DELF ${cap} course`)}</h2>
        <p className="relative m-0 mt-1 max-w-md text-sm text-white/85">{cap === "A1"
          ? tr("Đi từng bước, từ câu chào đầu tiên tới ngày thi.", "Pas à pas, du premier bonjour jusqu'à l'examen.", "Step by step, from your first hello to exam day.")
          : cap === "B1"
          ? tr("Kể trải nghiệm, nêu ý kiến có lý do, xoay xở khi có chuyện bất ngờ, tới ngày thi.", "Raconter ses expériences, défendre son avis, faire face aux imprévus, jusqu'à l'examen.", "Share experiences, back up opinions, handle the unexpected, all the way to exam day.")
          : tr("Kể chuyện đã qua, xoay xở trong đời sống, nói về dự định, tới ngày thi.", "Raconter, se débrouiller au quotidien, parler de ses projets, jusqu'à l'examen.", "Tell stories, handle everyday life, talk about plans, all the way to exam day.")}</p>
        {tiep ? (
          <motion.button type="button" onClick={() => onMoBai(tiep)} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} transition={LO_XO}
            className="group relative mt-3 flex w-full max-w-xl cursor-pointer flex-wrap items-center gap-3 rounded-2xl border-0 bg-white px-3 py-2 text-left font-sans text-ink shadow-lg">
            <Leon cam="lam-viec" size={44} className="shrink-0" />
            <span className="min-w-[10rem] flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-primary">{tr("Bài tiếp theo của bạn", "Votre prochaine leçon", "Your next lesson")}</span>
              <span className="mt-0.5 block text-base font-extrabold leading-snug">{tiep.bai.ten}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-extrabold text-on-primary">
              {tr("Học tiếp", "Continuer", "Continue")} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </span>
          </motion.button>
        ) : null}
      </motion.div>

      {onOnA1 && (
        <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-solid border-line bg-warn-soft p-4 text-sm text-ink">
          <Leon cam="suy-nghi" size={44} className="shrink-0" />
          <span className="min-w-[14rem] flex-1">
            <span className="block font-extrabold">{tr(`Nên ôn lại ${CAP_NEN[cap]} một chút`, `Revoyez un peu le ${CAP_NEN[cap]}`, `Review a little ${CAP_NEN[cap]} first`)}</span>
            <span className="block">{tr(`Bài xếp lớp cho thấy vài kiến thức nền ${CAP_NEN[cap]} chưa chắc. Ôn nhanh Chặng 3 và Khối B của giáo trình ${CAP_NEN[cap]} rồi quay lại, bạn sẽ học ${cap} nhẹ hơn. Bạn vẫn có thể học ${cap} ngay.`, `Le test montre que certaines bases du ${CAP_NEN[cap]} sont fragiles. Revoyez l'étape 3 et le bloc B du parcours ${CAP_NEN[cap]}. Vous pouvez aussi commencer le ${cap} tout de suite.`, `The placement test shows some ${CAP_NEN[cap]} basics are shaky. Review Stage 3 and Block B of the ${CAP_NEN[cap]} course first. You can also start ${cap} right away.`)}</span>
          </span>
          <button type="button" onClick={onOnA1} className="cursor-pointer rounded-xl border-0 bg-primary px-4 py-2.5 font-sans text-sm font-extrabold text-on-primary">{tr(`Mở giáo trình ${CAP_NEN[cap]}`, `Ouvrir le parcours ${CAP_NEN[cap]}`, `Open the ${CAP_NEN[cap]} course`)}</button>
        </div>
      )}

      {/* 17/12: xong mọi chủ đề và mọi bài kiểm tra chặng thì mừng bằng poster Léon + chứng nhận cả giáo trình. */}
      {r.chang.length > 0 && r.chang.every((ch) => ch.chuDe.every((x) => x.tt === "xong") && (!ch.kiemTra || ch.kiemTra.tt === "xong")) && (
        <MungXongA1 chuDe={r.chang.flatMap((ch) => ch.chuDe.map((x) => ({ ma: x.cd.ma, ten: x.cd.ten, tenVi: x.cd.tenVi })))} />
      )}

      {/* « Làm quen kỳ thi » (Phần 0) LUÔN thu một dòng, bấm mới mở (10/12, chủ dự án: « đừng để phần 0,
          để thành làm quen kỳ thi thôi, ấn vào mới hiện »). Chưa xếp lớp thì lời nhắc nằm ngay dưới tên. */}
      <details open={moLamQuen} onToggle={(e) => { const mo = e.currentTarget.open; setMoLamQuen(mo); try { sessionStorage.setItem(khoaLamQuen, mo ? "1" : "0"); } catch { /* bỏ qua */ } }}
        className="group rounded-3xl border border-solid border-line bg-surface p-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-extrabold text-ink">
          {r.daXepLop && <span className="grid h-7 w-7 place-items-center rounded-full bg-ok text-white"><Check size={14} strokeWidth={3} /></span>}
          <span className="min-w-0 flex-1">
            {tr("Làm quen kỳ thi", `Découvrir le DELF ${cap}`, "Getting to know the exam")}
            {!r.daXepLop && <span className="mt-0.5 block text-xs font-semibold text-soft">{tr("Làm bài kiểm tra xếp lớp để mở các chủ đề.", "Faites le test de positionnement pour ouvrir les thèmes.", "Take the placement test to open the topics.")}</span>}
          </span>
          <ChevronLeft size={18} className="-rotate-90 text-soft transition-transform group-open:rotate-90" />
        </summary>
        <ol className="m-0 mt-3 grid list-none gap-3 p-0 md:grid-cols-2">
          {r.phan0.bai.map((o, j) => <DongBai key={o.bai.ma} o={o} k={j} onMo={onMoBai} />)}
        </ol>
      </details>

      {r.chang.length > 1 && (
        <div className="-my-2 flex justify-end">
          <button type="button" onClick={() => { phat("bam"); datMo(Object.fromEntries(r.chang.map((ch) => [ch.ch.ma, !moCaChang || ch.ch.ma === maNay]))); }}
            className="cursor-pointer rounded-full border-0 bg-transparent px-2 py-1 font-sans text-xs font-bold text-primary underline-offset-2 hover:underline">
            {moCaChang ? tr("Thu gọn chặng khác", "Réduire les autres étapes", "Collapse other stages") : tr("Mở hết các chặng", "Ouvrir toutes les étapes", "Expand all stages")}
          </button>
        </div>
      )}

      {r.chang.map((ch, i) => (
        <React.Fragment key={ch.ch.ma}>
          {i > 0 && <DuongNoi tt={ttNoi(r.chang[i - 1], ch)} />}
          <TheChang ch={ch} i={i} nay={ch.ch.ma === maNay} mo={dangMo(ch.ch.ma)} onDoi={() => { phat("bam"); datMo({ [ch.ch.ma]: !dangMo(ch.ch.ma) }); }}>
            <div className="grid gap-4 md:grid-cols-3">
              {ch.chuDe.map((x, j) => <TheChuDe key={x.cd.ma} x={x} so={i * 3 + j + 1} k={j} onMo={onMoChuDe} vuaMo={cdMo === x} />)}
            </div>
            <div className="mt-4">
              <DongCong o={ch.kiemTra} so={i + 1} chuDe={ch.chuDe.map((x) => x.cd.ten)} k={3} onMo={onMoBai} vuaMo={!!ktMo && ktMo === ch.kiemTra} />
            </div>
          </TheChang>
        </React.Fragment>
      ))}

      {r.chang.length > 0 && dsKhoi.length === 2 && <DuongNoiKhoi tt={ttKhoi} />}
      <div className="grid gap-4 md:grid-cols-2">
        {[[r.khoiB, Layers, "from-violet-500 to-indigo-700", onOnKyNang], [r.khoiC, Trophy, "from-orange-500 to-rose-600", onThiThu]].filter(([k]) => k).map(([k, Icon, mau, diNgoai], j) => {
          /* 19/12: khối chưa có bài không khoá chết: B sang « Ôn theo kỹ năng » cùng trình độ, C sang Thi thử.
             25/12: khối có bài thì thẻ luôn mở TRANG KHỐI, kể cả khi còn khoá (xem trước các bài, và lối sang
             « Ôn theo kỹ năng » nằm trong đó, trước đây ở ngay thẻ này); từng bài vẫn khoá theo luật. */
          const coBai = k.bai.length > 0;
          const thay = coBai ? () => onMoKhoi(k) : diNgoai || null;
          const mo = k.tt === "mo" || (!coBai && !!thay);
          const The = thay ? motion.button : motion.div;
          return (
            <KhoiMoKhoa key={k.ma} vuaMo={khoiMo === k}>
            <The {...(thay ? { type: "button", onClick: () => { phat("bam"); thay(); }, whileHover: { y: -3 }, whileTap: { scale: 0.98 } } : {})}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3 + 0.08 * j, ease: EASE }}
              className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-3xl border-0 bg-gradient-to-br p-5 text-left font-sans text-white shadow-md ${thay ? "cursor-pointer hover:shadow-lg" : ""} ${mo ? mau : "from-slate-500 to-slate-700"}`}>
              <NenTrangTri />
              <motion.span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20 backdrop-blur" whileHover={{ rotate: -8, scale: 1.06 }} transition={LO_XO}>
                {mo ? <Icon size={26} /> : <Lock size={22} />}
              </motion.span>
              <span className="relative min-w-0 flex-1">
                <span className="block text-base font-extrabold">{k.ten}</span>
                <span className="block text-sm font-semibold text-white/90">{tenVi(k)}</span>
                <span className="mt-1 block text-xs text-white/85">{thay && !coBai
                  ? (k === r.khoiB
                    ? tr("Đang soạn. Trong lúc chờ, luyện ngay ở Ôn theo kỹ năng.", "En préparation. En attendant, entraînez-vous par compétence.", "Being prepared. Meanwhile, practise by skill.")
                    : tr("Đang soạn. Trong lúc chờ, làm đề ở Thi thử.", "En préparation. En attendant, faites un examen blanc.", "Being prepared. Meanwhile, take a mock exam."))
                  : mo ? (k.bai.length ? tr("Đã mở", "Ouvert", "Open") : tr("Đang soạn", "En préparation", "Being prepared")) : tr("Mở sau Kiểm tra giữa chặng 3", "Après l'évaluation de l'étape 3", "Opens after the stage 3 test")}</span>
              </span>
              {thay && <ArrowRight size={20} className="relative shrink-0 transition-transform group-hover:translate-x-1" />}
            </The>
            </KhoiMoKhoa>
          );
        })}
      </div>
      {vuaMo && (cdMo || ktMo || khoiMo) && (
        <ThongBaoMoKhoa loai={loaiMo} onDong={xongMung}
          ten={cdMo ? cdMo.cd.ten : ktMo ? ktMo.bai.ten : `${khoiMo.ten} · ${tenVi(khoiMo)}`}
          onVao={cdMo ? () => onMoChuDe(cdMo) : ktMo ? () => onMoBai(ktMo) : khoiMo?.bai.length ? () => onMoKhoi(khoiMo) : null} />
      )}
    </div>
  );
}

/* Bọc khối B/C để mừng lúc vừa mở (vòng sáng + pháo giấy). */
function KhoiMoKhoa({ vuaMo, children }) {
  const ref = useRef(null);
  const [pha, giam] = useMoKhoa(vuaMo, ref);
  return (
    <div ref={ref} className="relative">
      {vuaMo && pha < 3 && !giam && <VongSang tre={0.5} />}
      {vuaMo && pha >= 1 && pha < 3 && !giam && <PhaoGiay so={18} />}
      {children}
    </div>
  );
}

/* Thẻ bài học (22/12, chủ dự án: « thiết kế lại phần này sao cho đồng bộ »): MỌI trạng thái cùng một khuôn thẻ
   của TheNoiDung, ô màu theo kỹ năng. Trạng thái chỉ đổi dấu ở góc ô, dòng phụ và phần bên phải; không tô cả
   dòng xanh nữa (bài xong từng là thanh xanh nặng, bài chưa xong thì trơ không khung). */
function DongBai({ o, k = 0, onMo }) {
  const [nhan, Icon, mau] = tagBai(o.bai);
  const dong = o.tt === "khoa" || o.tt === "sapCo", dang = o.tt === "hienTai", xong = o.tt === "xong";
  return (
    <motion.li data-gt-muc={o.bai.ma} className="min-w-0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(0.03 * k, 0.4), ease: EASE }}>
      <button type="button" onClick={() => onMo(o)}
        className={`${THE_BAM} flex h-full w-full cursor-pointer items-center gap-3 p-3 text-left font-sans ${dang ? "!border-primary ring-4 ring-primary/15" : ""}`}>
        <span className="relative shrink-0">
          <OMau mau={dong ? MAU_O.xam : mau} Icon={dong ? (o.tt === "khoa" ? Lock : PenLine) : Icon} className={`h-11 w-11 [&>svg]:h-5 [&>svg]:w-5 ${dong ? "opacity-60" : ""}`} />
          {xong && <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-solid border-surface bg-ok text-surface"><Check size={11} strokeWidth={4} /></span>}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold text-soft">{nhan}</span>
          <span className={`block text-sm font-extrabold leading-snug ${dong ? "text-soft" : "text-ink"}`}>{o.bai.ten}</span>
          <NhanBai tt={o.tt} o={o} />
        </span>
        {dang ? <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-extrabold text-on-primary">{tr("Học ngay", "Commencer", "Start")} <ArrowRight size={13} /></span>
          : !dong && <ChevronRight size={17} className="shrink-0 text-soft transition-transform group-hover:translate-x-1 group-hover:text-primary" />}
      </button>
    </motion.li>
  );
}

/* Kỹ năng của bài: [nhãn, biểu tượng, màu ô], suy từ mã bài, không cần thêm dữ liệu. */
function tagBai(b) {
  if (b.loai === "kiemTra" || b.loai === "xepLop") return [tr("Kiểm tra", "Évaluation", "Test"), Flag, MAU_O.do];
  if (/-tv-/.test(b.ma)) return [tr("Từ vựng", "Vocabulaire", "Vocabulary"), Languages, MAU_O.luc];
  if (/-np-/.test(b.ma)) return [tr("Ngữ pháp", "Grammaire", "Grammar"), Puzzle, MAU_O.tim];
  if (/de-noi|kb-noi/.test(b.ma)) return [tr("Nói", "Oral", "Speaking"), Mic, MAU_O.tim];
  if (/giao-tiep/.test(b.ma)) return [tr("Hội thoại", "Dialogue", "Conversation"), MessagesSquare, MAU_O.hong];
  if (/doc-hieu|de-doc|kb-doc/.test(b.ma)) return [tr("Đọc hiểu", "Lecture", "Reading"), BookOpen, MAU_O.troi];
  if (/de-viet|kb-viet/.test(b.ma)) return [tr("Viết", "Écrit", "Writing"), PenLine, MAU_O.cam];
  if (/de-nghe|kb-nghe/.test(b.ma)) return [tr("Nghe", "Écoute", "Listening"), Headphones, MAU_O.xanh];
  if (/ngu-am/.test(b.ma)) return [tr("Phát âm", "Prononciation", "Pronunciation"), Mic, MAU_O.cam];
  if (/on-lai/.test(b.ma)) return [tr("Ôn lại", "Révision", "Review"), RotateCcw, MAU_O.troi];
  return [tr("Bài đọc", "Leçon", "Lesson"), FileText, MAU_O.xanh];
}

/* Chia nhóm « Học » thành cụm nhỏ: từ vựng (tối đa 4 bài một cụm) rồi ngữ pháp. Tên cụm riêng cho
   từng chủ đề ở TEN_CUM (nếu có), không thì tên chung. */
const TEN_CUM = () => ({
  "a1-cd1": [tr("Giao tiếp cơ bản và chào hỏi", "Communication de base", "Basic communication"),
    tr("Bản thân, quê quán và công việc", "Identité, pays et métier", "Self, country and job"),
    tr("Ngữ pháp và câu hỏi A1", "Grammaire et questions A1", "A1 grammar and questions")],
});
function chiaCum(ds, maCd) {
  const tv = ds.filter((o) => /-tv-/.test(o.bai.ma)), np = ds.filter((o) => /-np-/.test(o.bai.ma));
  const khac = ds.filter((o) => !tv.includes(o) && !np.includes(o));
  if (!tv.length || !np.length) return [[null, ds]];
  const soCumTv = Math.ceil(tv.length / 4), co = Math.ceil(tv.length / soCumTv);
  const cum = [];
  for (let i = 0; i < tv.length; i += co) cum.push(tv.slice(i, i + co));
  cum.push([...np, ...khac]);
  const ten = TEN_CUM()[maCd];
  return cum.map((c, i) => [ten && ten.length === cum.length ? ten[i] : (i < cum.length - 1 ? tr("Từ vựng", "Vocabulaire", "Vocabulary") : tr("Ngữ pháp", "Grammaire", "Grammar")), c]);
}

/* ── Lộ trình dọc của trang chủ đề (31/12, chủ dự án: « Vertical Milestone Path ») ──
   Mọi hàng xếp sát nhau, khoảng cách nằm trong padding, nên trục dọc liền mạch. Mỗi hàng vẽ nửa trên theo bài
   TRƯỚC và nửa dưới theo chính nó: xong thì nét liền xanh, chưa xong thì nét đứt xám. */
const NetTruc = ({ xong, className }) => (
  <span aria-hidden className={`absolute left-1/2 -translate-x-1/2 ${xong ? "w-[3px] bg-ok" : "w-0 border-0 border-l-2 border-dashed border-line-strong"} ${className}`} />
);
function HangTruc({ tren, duoi, nut, className = "py-1.5", children }) {
  return (
    <div className="flex gap-3 sm:gap-4">
      <span className="relative w-9 shrink-0 sm:w-10">
        {tren !== null && <NetTruc xong={tren} className="bottom-1/2 top-0" />}
        {duoi !== null && <NetTruc xong={duoi} className="bottom-0 top-1/2" />}
        {nut && <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">{nut}</span>}
      </span>
      <div className={`min-w-0 flex-1 ${className}`}>{children}</div>
    </div>
  );
}

/* Bìa thẻ: màu theo kỹ năng (đổi sắc nhẹ giữa các bài liền nhau), chữ Pháp lớn lấy từ chính bài (biaBai.js). Chữ trắng
   trên nền bậc 700 trở lên, cố định ở cả bản sáng và tối. */
const SAC = {
  tv: ["from-emerald-700 to-teal-800", "from-teal-700 to-cyan-800", "from-green-700 to-emerald-900"],
  np: ["from-violet-700 to-purple-800", "from-indigo-700 to-violet-800", "from-purple-700 to-fuchsia-800"],
};
const sacCua = (bai, mau, i) => (/-tv-/.test(bai.ma) ? SAC.tv[i % 3] : /-np-/.test(bai.ma) ? SAC.np[i % 3] : mau);

const RONG = { 2: "lg:col-span-2", 3: "lg:col-span-3", 6: "lg:col-span-6" };
/* Vòng điểm trên thẻ bài đã xong: cung tròn theo điểm, 100% thì vàng; bài không có điểm thì vòng kín với dấu tích. */
function VongDiem({ tl }) {
  const c = 2 * Math.PI * 26, x = tl ?? 1;
  return (
    <span className="relative grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full bg-black/20">
      <svg aria-hidden viewBox="0 0 60 60" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="30" cy="30" r="26" fill="none" stroke="currentColor" strokeWidth="5" className="opacity-25" />
        <circle cx="30" cy="30" r="26" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${c * x} ${c}`} className={tl >= 0.995 ? "text-amber-300" : ""} />
      </svg>
      {tl != null ? <span className="relative text-[13px] font-extrabold tabular-nums">{Math.round(tl * 100)}%</span>
        : <><Check size={24} strokeWidth={3.5} className="relative" /><span className="sr-only">{tr("Đã xong", "Terminé", "Done")}</span></>}
    </span>
  );
}
/* Bài đã xong (01/01/2027, chủ dự án): cả thẻ phủ màu kỹ năng, gọn hơn thẻ chưa học, vòng điểm bên phải. */
function TheXong({ o, so, lop, onMo }) {
  const [nhan, Icon, mau] = tagBai(o.bai), [ten] = tachTen(o.bai), chu = chuBia(o.bai);
  return (
    <li data-gt-muc={o.bai.ma} className={`min-w-0 ${lop}`}>
      <button type="button" onClick={() => onMo(o)}
        className={`group relative isolate flex h-full min-h-[132px] w-full cursor-pointer items-stretch gap-3 overflow-hidden rounded-3xl border-0 bg-gradient-to-br p-4 text-left font-sans text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${sacCua(o.bai, mau, so)}`}>
        <NenTrangTri />
        <span className="relative flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-white/90"><span className="text-xs font-extrabold tabular-nums">{String(so).padStart(2, "0")}</span><Icon size={12} /> {nhan}</span>
          <span className="mt-auto block pt-3">
            <span lang="fr" className={`block font-extrabold leading-[1.12] tracking-[-0.02em] [text-wrap:balance] ${chu.length > 24 ? "text-base" : chu.length > 13 ? "text-xl" : "text-2xl"}`}>{chu}</span>
            <span className="mt-1 block text-[13px] font-semibold leading-snug text-white/90">{ten}</span>
          </span>
        </span>
        <span className="relative flex shrink-0 flex-col items-center justify-between gap-2">
          <VongDiem tl={o.tl} />
          <span className="inline-flex items-center gap-1 text-xs font-bold text-white/90">{tr("Ôn lại", "Revoir", "Review")} <ArrowRight size={13} className="transition-transform duration-150 group-hover:translate-x-0.5" /></span>
        </span>
      </button>
    </li>
  );
}

/* Thẻ một bài CHƯA xong trong lưới. Điện thoại: bìa nằm bên trái; từ sm: bìa ở trên. */
function TheBuoc({ o, so, noi, lop, onMo }) {
  const [nhan, Icon, mau] = tagBai(o.bai), [ten] = tachTen(o.bai), chu = chuBia(o.bai);
  const khoa = o.tt === "khoa", soan = o.tt === "sapCo", dong = khoa || soan;
  return (
    <li data-gt-muc={o.bai.ma} className={`min-w-0 ${lop}`}>
      <button type="button" onClick={() => onMo(o)}
        className={`${THE_BAM} flex h-full w-full cursor-pointer items-stretch overflow-hidden !rounded-3xl p-0 text-left font-sans sm:flex-col ${noi ? "!border-primary ring-4 ring-primary/15" : ""}`}>
        <span aria-hidden className={`relative isolate flex w-[104px] shrink-0 flex-col justify-end overflow-hidden bg-gradient-to-br p-3 text-white sm:h-[124px] sm:w-full sm:p-4 ${soan ? "from-slate-500 to-slate-700" : sacCua(o.bai, mau, so)} ${khoa ? "saturate-[.55]" : ""}`}>
          <NenTrangTri />
          <Icon size={104} strokeWidth={1.25} className="absolute -right-5 -top-5 -z-10 rotate-12 opacity-20 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110 motion-reduce:transition-none" />
          <span className="absolute left-3 top-3 text-xs font-extrabold tabular-nums text-white/85 sm:left-4 sm:top-3.5">{String(so).padStart(2, "0")}</span>
          <span lang="fr" className={`relative line-clamp-5 pt-1.5 font-extrabold leading-[1.1] tracking-[-0.02em] [overflow-wrap:anywhere] [text-wrap:balance] sm:line-clamp-2 ${chu.length > 24 ? "text-xs sm:text-lg" : chu.length > 13 ? "text-sm sm:text-[22px]" : "text-base sm:text-[28px]"}`}>{chu}</span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1 p-3.5 sm:p-4">
          <span className="flex items-center justify-between gap-2 text-[11px] font-bold text-soft">
            <span className="inline-flex items-center gap-1"><Icon size={12} /> {nhan}</span>
            {khoa && <Lock size={13} />}
            {soan && <PenLine size={13} />}
          </span>
          <span className={`block text-[15px] font-extrabold leading-snug ${dong ? "text-soft" : "text-ink"}`}>{ten}</span>
          <span className="mt-auto flex items-center justify-between gap-2 pt-1">
            {noi ? <span className="text-xs font-bold text-primary">{tr("Bài tiếp theo", "Prochaine leçon", "Next up")}</span> : <NhanBai tt={o.tt} o={o} />}
            {!dong && <ArrowRight size={16} className="shrink-0 text-soft transition-transform duration-150 group-hover:translate-x-1 group-hover:text-primary" />}
          </span>
        </span>
      </button>
    </li>
  );
}

/* Thẻ « Bài tiếp theo » ở đầu trang: ảnh chủ đề làm nền, một việc duy nhất cần bấm. */
function TheTiep({ o, maCd, daHoc, onMo }) {
  const [nhan, Icon] = tagBai(o.bai), [ten] = tachTen(o.bai), chu = chuBia(o.bai), n = o.baiTap?.length || 0;
  return (
    <button type="button" onClick={() => onMo(o)}
      className={`group relative isolate flex w-full cursor-pointer flex-col overflow-hidden rounded-3xl border-0 bg-gradient-to-br ${mauCua(maCd)} p-5 text-left font-sans text-white shadow-lg transition-shadow duration-300 hover:shadow-xl sm:min-h-[220px] sm:p-7`}>
      <span aria-hidden className="absolute inset-0 -z-10">
        <AnhChuDe ma={maCd} className="transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
        <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/70 to-slate-950/40 sm:bg-gradient-to-r sm:from-slate-950/90 sm:via-slate-950/65 sm:to-slate-950/10" />
      </span>
      <span className="flex items-center gap-2">
        <Leon cam="co-len" size={48} className="shrink-0" alt="" />
        <span className="rounded-2xl rounded-bl-sm bg-white px-3 py-1.5 text-xs font-bold text-slate-900 shadow-sm">{daHoc ? tr("Tiếp tục bài này nhé!", "On continue ici !", "Let's carry on here!") : tr("Bắt đầu từ bài này nhé!", "On commence ici !", "Let's start here!")}</span>
      </span>
      <span className="mt-auto flex flex-col gap-4 pt-5 sm:flex-row sm:items-end">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-white/90"><Icon size={14} /> {nhan}{n > 0 && <><span aria-hidden>•</span>{tr(`${n} bài tập`, `${n} exercice${n > 1 ? "s" : ""}`, `${n} exercise${n > 1 ? "s" : ""}`)}</>}</span>
          <span lang="fr" className={`mt-1 block font-extrabold leading-[1.08] tracking-[-0.025em] [text-wrap:balance] ${chu.length > 24 ? "text-2xl sm:text-[28px]" : "text-[30px] sm:text-[38px]"}`}>{chu}</span>
          <span className="mt-1.5 block text-base font-bold text-white/90">{ten}</span>
        </span>
        <span className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-6 text-sm font-extrabold text-slate-900 shadow-md">{tr("Học ngay", "Commencer", "Start")} <ArrowRight size={16} className="transition-transform duration-150 group-hover:translate-x-0.5" /></span>
      </span>
    </button>
  );
}

/* Trạm đích ở chân trục. `sau` (sauChuDe): chủ đề kế hoặc bài kiểm tra giữa chặng; null là hết đường chính. */
/* Khối của một công cụ (Tự đánh giá, Phiếu tổng kết), chỉ phần của bản học sinh đã chọn. */
const khoiCongCu = (o, doiTuong) => (moDuoc(o) ? locKhoiTheoBan(o.bai.khoi.filter((k) => !k.doiTuong || k.doiTuong === doiTuong), doiTuong).khoi : []);

function TheCongCu({ mau, Icon, ten, phu, tienDo = null, onMo }) {
  return (
    <button type="button" onClick={onMo} className={`${THE_BAM} group flex w-full min-w-0 cursor-pointer items-center gap-3 p-3.5 text-left font-sans`}>
      <OMau mau={mau} Icon={Icon} className="h-10 w-10" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold leading-snug text-ink">{ten}</span>
        <span className="block text-xs font-semibold text-soft">{phu}</span>
        {tienDo !== null && <span className="mt-1.5 block"><ThanhTienDo x={tienDo} /></span>}
      </span>
      <ChevronRight size={17} className="shrink-0 text-soft transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
    </button>
  );
}

function TramDich({ x, sau, onSau, onBack, congCu = null }) {
  const xong = x.tt === "xong";
  return (
    <div className="rounded-3xl border border-solid border-primary/40 bg-gradient-to-br from-primary-soft to-surface p-4 sm:p-5">
    <div className="flex flex-wrap items-center gap-4 sm:flex-nowrap">
      <Leon cam={xong ? "tuyet-voi" : "nhay-mat"} size={84} className="shrink-0" />
      <div className="min-w-0 flex-1 basis-40">
        <h2 className="m-0 text-base font-extrabold text-ink">{xong ? tr("Bravo! Bạn đã tới đích", "Bravo ! Vous êtes arrivé·e", "Bravo! You made it") : tr("Đích đến của chủ đề", "L'arrivée du thème", "The finish line")}</h2>
        <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{xong
          ? tr(`Bạn đã hoàn thành chủ đề « ${tenVi(x.cd)} ». Léon tự hào về bạn!`, `Vous avez terminé le thème « ${x.cd.ten} ». Léon est fier de vous !`, `You finished « ${x.cd.ten} ». Léon is proud of you!`)
          : tr(`Đi hết lộ trình này là bạn sẵn sàng cho chủ đề « ${tenVi(x.cd)} » bằng tiếng Pháp rồi đấy!`, `Au bout de ce chemin, vous serez prêt·e pour le thème « ${x.cd.ten} » !`, `Reach the end and you'll be ready for « ${x.cd.ten} » in French!`)}</p>
        {xong && (
          <button type="button" onClick={sau ? onSau : onBack} className="group mt-3 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-primary px-3 font-sans text-[13px] font-extrabold text-on-primary transition-opacity duration-150 hover:opacity-90 sm:w-auto sm:px-5 sm:text-sm">
            {!sau ? tr("Về giáo trình", "Retour au parcours", "Back to the course") : sau.chuDe ? tr("Chuyển sang Chủ đề tiếp theo", "Passer au thème suivant", "Go to the next topic") : tr("Làm bài kiểm tra giữa chặng", "Passer l'évaluation d'étape", "Take the stage test")} <ArrowRight size={16} className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
          </button>
        )}
      </div>
    </div>
    {congCu}
    </div>
  );
}

/* Thẻ ghi nhớ của chủ đề (01/01/2027, chín chủ đề A1): chỉ từ của các bài từ vựng đã học xong, đúng bản TP hoặc JR. */
const theDaHoc = (x, doiTuong) => theCuaChuDe(x.bai.filter((o) => o.tt === "xong").map((o) => o.bai), doiTuong);

function NutOnThe({ onMo }) {
  return (
    <button type="button" data-on-the onClick={onMo}
      className={`${THE_BAM} group flex w-full cursor-pointer items-center gap-3 p-3.5 text-left font-sans`}>
      <span aria-hidden className="relative h-10 w-10 shrink-0">
        <span className="absolute inset-0 rotate-6 rounded-xl bg-primary-soft" />
        <span className="absolute inset-0 -rotate-3 grid place-items-center rounded-xl bg-primary text-on-primary transition-transform duration-150 group-hover:-rotate-12"><Layers size={19} /></span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold leading-snug text-ink">{tr("Ôn bằng thẻ", "Réviser avec les cartes", "Review with cards")}</span>
        <span className="block text-xs font-semibold text-soft">{tr("Từ của các bài bạn đã học. Từ nào quên sẽ tự quay lại.", "Les mots des leçons terminées. Ceux que vous oubliez reviennent.", "Words from lessons you finished. Forgotten ones come back.")}</span>
      </span>
      <ChevronRight size={17} className="shrink-0 text-soft transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
    </button>
  );
}

function TrangThe({ x, doiTuong, mau, onBack }) {
  const ds = useMemo(() => theDaHoc(x, doiTuong), [x.cd.ma, doiTuong]), // eslint-disable-line react-hooks/exhaustive-deps
    ten = tenVi(x.cd);
  const nguon = useMemo(() => nguonTheGiaoTrinh(x.cd.ma, ten, ds), [x.cd.ma]); // eslint-disable-line react-hooks/exhaustive-deps
  const theMau = useMemo(() => (mau ? ghepLich(ds, [], ngayCong(0)) : undefined), [mau, x.cd.ma]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Suspense fallback={<p className="m-0 text-sm text-soft">{tr("Đang tải thẻ…", "Chargement des cartes…", "Loading cards…")}</p>}>
      <LuyenBoThe bo={{ id: `gt-the-${x.cd.ma}`, ten, nhanVe: tr("Về chủ đề", "Retour au thème", "Back to the topic") }} nguon={nguon} theMau={theMau} onThoat={onBack} />
    </Suspense>
  );
}

/* Đầu một nhóm bài (tên, thanh tiến độ, nhãn hoàn thành) và lưới thẻ: dùng chung cho trang chủ đề và Khối B. */
function DauNhom({ ten, ds, dau = null }) {
  const c = ds.filter((o) => o.tt !== "sapCo"), xn = c.filter((o) => o.tt === "xong").length, du = c.length > 0 && xn === c.length;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      {dau}
      <h2 className="m-0 text-lg font-extrabold leading-tight text-ink sm:text-xl">{ten}</h2>
      {c.length > 0 && <>
        <div className="order-last min-w-0 flex-1 basis-full sm:order-none sm:basis-24"><ThanhTienDo x={xn / c.length} nen="bg-line" mau={du ? "bg-ok" : "bg-primary"} /></div>
        <span className={`ml-auto shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${du ? "bg-ok-soft text-ok" : "bg-surface2 text-soft"}`}>
          {du && <Check size={11} strokeWidth={3.5} className="-mt-0.5 mr-1 inline" />}{tr(`${xn}/${c.length} hoàn thành`, `${xn}/${c.length} terminé`, `${xn}/${c.length} done`)}
        </span>
      </>}
    </div>
  );
}
function LuoiBai({ ds, noi, onMo, tu = 1, className = "" }) {
  return (
    <ol className={`m-0 grid list-none gap-3 p-0 sm:grid-cols-2 sm:gap-4 lg:grid-cols-6 ${className}`}>
      {ds.map((o, j) => {
        const chung = { o, so: tu + j, onMo, lop: `${ds.length % 2 && j === ds.length - 1 ? "sm:col-span-2" : ""} ${RONG[coO(ds.length, j)]}` };
        return o.tt === "xong" ? <TheXong key={o.bai.ma} {...chung} /> : <TheBuoc key={o.bai.ma} {...chung} noi={o === noi} />;
      })}
    </ol>
  );
}

function TrangChuDe({ x, soCd, sau, doiTuong, tuDanhGia, thu, moSan = null, onLuuTuDanhGia, onSau, onBack, onMoBai, onMoThe }) {
  /* Hai công cụ cuối chủ đề mở bằng hộp ngay tại trang, không qua trang bài học. */
  const [hop, setHop] = useState(moSan);
  const mucTdg = useMemo(() => khoiCongCu(x.tuDanhGia, doiTuong).flatMap((k) => (k.loai === "tuDanhGia" ? k.muc : [])), [x, doiTuong]);
  const khoiPhieu = useMemo(() => khoiCongCu(x.tongKet, doiTuong), [x, doiTuong]);
  const daCham = demMuc(mucTdg, tuDanhGia[x.tuDanhGia?.bai.ma]);
  const moHop = (h) => { phat("bam"); setHop(h); };
  const coThe = useMemo(() => theDaHoc(x, doiTuong).length > 0, [x, doiTuong]);
  const coBai = x.bai.filter((o) => o.tt !== "sapCo"), soXong = coBai.filter((o) => o.tt === "xong").length;
  const noi = baiNoiBat(x.bai);
  const chang = NHOM().map(([nhom, ...c]) => [nhom, ...c, x.bai.filter((o) => o.bai.nhom === nhom)]).filter((c) => c[4].length);
  /* Thứ tự hiện ra (chiaCum xếp lại từ vựng trước ngữ pháp): số bước và nét trục phải theo thứ tự này. */
  const cumCua = new Map(chang.map(([nhom, , , , ds]) => [nhom, chiaCum(ds, x.cd.ma)]));
  const thuTu = chang.flatMap(([nhom]) => cumCua.get(nhom).flatMap(([, c]) => c));
  const viTri = new Map(thuTu.map((o, i) => [o.bai.ma, i]));
  const xongO = (i) => thuTu[i]?.tt === "xong";
  /* Nét nối vào hàng tiêu đề đứng trước bài thứ i: theo bài ngay trước, ở đầu trang thì theo chính bài đầu. */
  const truoc = (i) => xongO(i > 0 ? i - 1 : 0);
  return (
    <div className="grid gap-4">
      <button type="button" onClick={onBack} className={`${nutPhu} justify-self-start`}><ChevronLeft size={17} /> {tr("Giáo trình", "Parcours", "Course")}</button>
      <DaiDauTrang kieu={x.cd.ma.replace(/^[ab]\d-/, "gt_")} gon cam={null} nhan={tenVi(x.cd)} tieuDe={<span lang="fr">{x.cd.ten}</span>}
        phai={!noi && (/* có thẻ « Bài tiếp theo » thì ảnh và Léon nằm ở đó, không lặp ở đây */
          <div className="hidden items-end sm:flex">
            <span aria-hidden className="block h-32 w-44 rotate-2 overflow-hidden rounded-2xl border-4 border-solid border-white bg-white shadow-lg"><AnhChuDe ma={x.cd.ma} /></span>
            <Leon cam="chao" size={96} className="-ml-3 hidden shrink-0 drop-shadow-lg xl:block" />
          </div>
        )}>
        <div className="flex w-full max-w-md flex-wrap items-center gap-x-3 gap-y-2">
          <div className="min-w-[160px] flex-1"><ThanhTienDo x={x.tienDo} nen="bg-white/30" mau="bg-white" /></div>
          {coBai.length > 0 && <span className="shrink-0 rounded-full bg-black/20 px-2.5 py-1 text-xs font-extrabold">{soXong}/{coBai.length} {tr("bài", "leçons", "lessons")} • {Math.round((soXong / coBai.length) * 100)}%</span>}
        </div>
      </DaiDauTrang>
      {x.hocNhanh && x.tt !== "xong" && (
        <div className="mx-auto flex w-full max-w-[760px] items-center gap-3 rounded-2xl bg-ok-soft p-4">
          <Leon cam="yeah" size={56} className="shrink-0" />
          <p className="m-0 text-sm text-ink">{tr("Bạn đã có nền tảng tốt ở chủ đề này! Léon đã mở khoá sẵn phần Luyện đề DELF và Tổng kết để bạn học nhanh, hoặc bạn vẫn có thể ôn bất kỳ bài nào bên dưới.",
            "Tu as déjà de bonnes bases sur ce thème ! Léon a débloqué l'entraînement DELF et le bilan pour que tu avances vite, ou révise n'importe quelle leçon ci-dessous.",
            "You already have a good base in this topic! Léon has unlocked DELF practice and the review so you can go fast, or you can still study any lesson below.")}</p>
        </div>
      )}
      {x.tt === "sapCo" && <p className="m-0 rounded-2xl bg-surface2 p-4 text-sm text-soft">{tr("Chủ đề này đang được soạn. Bạn học các chủ đề khác trước nhé.", "Ce thème est en préparation.", "This topic is being prepared.")}</p>}
      {noi && <TheTiep o={noi} maCd={x.cd.ma} daHoc={soXong > 0} onMo={onMoBai} />}
      <div className="w-full">
        {chang.map(([nhom, ten, Icon, mau, ds], k) => {
          const dau = viTri.get(cumCua.get(nhom)[0][1][0].bai.ma);
          return (
            <section key={nhom}>
              {k > 0 && <HangTruc tren={truoc(dau)} duoi={truoc(dau)} className="h-10" />}
              <HangTruc tren={k > 0 ? truoc(dau) : null} duoi={truoc(dau)} className="py-3"
                nut={<OMau mau={mau} Icon={Icon} className="h-9 w-9 !rounded-full ring-4 ring-bg sm:h-10 sm:w-10 [&>svg]:h-[18px] [&>svg]:w-[18px]" />}>
                <DauNhom ten={`${k + 1}. ${ten}`} ds={ds} />
              </HangTruc>
              {cumCua.get(nhom).map(([tenCum, bai], ci) => {
                const t = truoc(viTri.get(bai[0].bai.ma));
                return (
                  <React.Fragment key={ci}>
                    {tenCum && (
                      <HangTruc tren={t} duoi={t} className={ci > 0 ? "py-4" : "pb-2 pt-1"} nut={<span className="block h-3 w-3 rounded-full bg-primary ring-4 ring-bg" />}>
                        <div className="flex items-center gap-2">
                          <h3 className="m-0 min-w-0 text-[13px] font-extrabold text-ink">{tenCum}</h3>
                          <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-bold text-primary">{tr(`${bai.length} bài`, `${bai.length} leçon${bai.length > 1 ? "s" : ""}`, `${bai.length} lesson${bai.length > 1 ? "s" : ""}`)}</span>
                        </div>
                      </HangTruc>
                    )}
                    <HangTruc tren={t} duoi={bai.every((o) => o.tt === "xong")} className="pb-3 pt-1">
                      <LuoiBai ds={bai} noi={noi} onMo={onMoBai} tu={viTri.get(bai[0].bai.ma) + 1} />
                    </HangTruc>
                    {/* Sau cụm từ vựng CUỐI: hết phần từ vựng thì ôn lại, rồi mới sang ngữ pháp. */}
                    {coThe && /-tv-/.test(bai[0].bai.ma) && !cumCua.get(nhom)[ci + 1]?.[1].some((o) => /-tv-/.test(o.bai.ma)) && (
                      <HangTruc tren={xongO(viTri.get(bai[bai.length - 1].bai.ma))} duoi={xongO(viTri.get(bai[bai.length - 1].bai.ma))}
                        nut={<span className="block h-3 w-3 rounded-full bg-primary ring-4 ring-bg" />}>
                        <NutOnThe onMo={onMoThe} />
                      </HangTruc>
                    )}
                  </React.Fragment>
                );
              })}
            </section>
          );
        })}
        {coBai.length > 0 && (
          <HangTruc tren={xongO(thuTu.length - 1)} duoi={null} className="pb-4 pt-10"
            nut={<span className={`grid h-9 w-9 place-items-center rounded-full ring-4 ring-bg sm:h-10 sm:w-10 ${x.tt === "xong" ? "bg-ok text-surface" : "border-2 border-solid border-line-strong bg-surface text-soft"}`}><Flag size={17} /></span>}>
            <TramDich x={x} sau={sau} onSau={onSau} onBack={onBack} congCu={(mucTdg.length > 0 || khoiPhieu.length > 0) && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {mucTdg.length > 0 && <TheCongCu mau={MAU_O.xanh} Icon={ClipboardCheck} ten={tr("Tự đánh giá năng lực", "Auto-évaluation", "Self-assessment")} onMo={() => moHop("tuDanhGia")}
                  phu={daCham.xong ? tr(`Đã đánh giá ${daCham.xong}/${daCham.n} mục`, `${daCham.xong}/${daCham.n} points évalués`, `${daCham.xong}/${daCham.n} items rated`) : tr(`Tự rà soát ${daCham.n} kỹ năng`, `${daCham.n} compétences à vérifier`, `Check ${daCham.n} skills yourself`)}
                  tienDo={daCham.xong ? daCham.xong / daCham.n : null} />}
                {khoiPhieu.length > 0 && <TheCongCu mau={MAU_O.luc} Icon={Download} ten={tr("Phiếu tổng kết & PDF", "Fiche bilan et PDF", "Summary sheet & PDF")} onMo={() => moHop("tongKet")}
                  phu={tr("Xem nhanh, in ra, kèm chứng nhận chủ đề", "À lire, à imprimer, avec le certificat du thème", "Read it, print it, with the topic certificate")} />}
              </div>
            )} />
          </HangTruc>
        )}
      </div>
      {hop === "tuDanhGia" && mucTdg.length > 0 && (
        <HopTuDanhGia cd={x.cd} muc={mucTdg} giaTri={tuDanhGia[x.tuDanhGia.bai.ma]} xongChuDe={x.tt === "xong"} onDong={() => setHop(null)}
          onLuu={(m) => onLuuTuDanhGia(x.tuDanhGia.bai.ma, m)} onPhieu={khoiPhieu.length ? () => moHop("tongKet") : null} onThe={coThe ? onMoThe : null} />
      )}
      {hop === "tongKet" && khoiPhieu.length > 0 && <PhieuTongKet soCd={soCd} chuDe={x} khoi={khoiPhieu} thu={thu} onDong={() => setHop(null)} />}
    </div>
  );
}

/* Trang Khối B (25/12, docs/dan-y-khoi-B-A1.md): bốn kỹ năng, chọn kỹ năng nào trước cũng được. Kỹ năng chưa soạn
   hiện một dòng « Đang soạn ». Khối còn khoá vẫn xem được danh sách bài. */
const KY_KHOI = () => [
  ["nghe", tr("Nghe", "Compréhension de l'oral", "Listening"), Headphones, MAU_O.xanh],
  ["doc", tr("Đọc", "Compréhension des écrits", "Reading"), BookOpen, MAU_O.troi],
  ["viet", tr("Viết", "Production écrite", "Writing"), PenLine, MAU_O.cam],
  ["noi", tr("Nói", "Production orale", "Speaking"), Mic, MAU_O.tim],
];
/* Thẻ gợi ý đầu Khối B (25/12): kỹ năng thấp điểm nhất ở các bài kiểm tra chặng (goiYKyNang). Không in điểm.
   Đã học hết bài của mọi kỹ năng có điểm (« het ») thì không hiện gì. */
function GoiYKyNang({ g, onMoBai }) {
  if (!g || g.tt === "het") return null;
  const ky = KY_KHOI(), ten = (ma) => ky.find((x) => x[0] === ma)[1];
  const chua = g.chuaCo.map(ten).join(", ");
  if (g.tt !== "goiY") return (
    <p className="m-0 flex items-start gap-2.5 rounded-2xl bg-primary-soft p-4 text-sm text-ink"><Target size={17} className="mt-0.5 shrink-0 text-primary" />
      <span>{g.tt === "deu"
        ? tr("Các kỹ năng đã có điểm của bạn đang ngang nhau. Bạn bắt đầu từ kỹ năng nào cũng được.", "Vos compétences évaluées sont au même niveau. Commencez par celle de votre choix.", "Your scored skills are level. Start with any of them.")
        : tr("Chưa đủ điểm để gợi ý kỹ năng nên luyện trước. Khi ít nhất hai kỹ năng có điểm ở các bài kiểm tra giữa chặng, gợi ý sẽ hiện ở đây.", "Pas encore assez de notes pour vous conseiller. Il faut au moins deux compétences notées dans les évaluations d'étape.", "Not enough scores for a suggestion yet. It appears once at least two skills are scored in the stage tests.")}</span></p>
  );
  const [, tenKy, Icon, mau] = ky.find((x) => x[0] === g.ky);
  return (
    <section className={`${THE_NEN} flex flex-wrap items-center gap-4 p-4`}>
      <OMau mau={mau} Icon={Icon} className="h-12 w-12 shrink-0 [&>svg]:h-6 [&>svg]:w-6" />
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="m-0 text-base font-extrabold text-ink">{tr(`Nên luyện trước: ${tenKy}`, `À travailler d'abord : ${tenKy}`, `Practise first: ${tenKy}`)}</h2>
        <p className="m-0 mt-1 text-sm text-soft">{tr("Trong các bài kiểm tra giữa chặng, đây là kỹ năng điểm còn thấp mà bạn chưa học hết bài.", "Dans les évaluations d'étape, c'est la compétence la moins réussie dont il vous reste des leçons.", "In the stage tests, this is your lowest-scoring skill with lessons left.")}
          {chua && <> {tr(`Chưa có điểm để so: ${chua}.`, `Pas encore de note : ${chua}.`, `Not scored yet: ${chua}.`)}</>}</p>
      </div>
      <button type="button" onClick={() => onMoBai(g.bai)} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-4 py-2.5 font-sans text-sm font-extrabold text-on-primary">{tr("Học ngay", "Commencer", "Start")} <ArrowRight size={16} /></button>
    </section>
  );
}

function TrangKhoi({ k, goiY = null, onBack, onMoBai, onOnKyNang }) {
  const cap = useCapGT();
  const ky = KY_KHOI().map(([ma, ...x]) => [ma, ...x, k.bai.filter((o) => o.bai.ma.startsWith(`${k.ma}-${ma}-`))]);
  const co = ky.filter((x) => x[4].length), cho = ky.filter((x) => !x[4].length);
  return (
    <div className="grid gap-4">
      <button type="button" onClick={onBack} className={`${nutPhu} justify-self-start`}><ChevronLeft size={17} /> {tr("Giáo trình", "Parcours", "Course")}</button>
      <DaiDauTrang kieu="gt_cd9" gon cam={null} nhan={k.ten} tieuDe={tenVi(k)}>
        <p className="m-0 max-w-xl text-sm font-semibold">{tr(`Luyện theo từng dạng bài của đề DELF ${cap}. Bạn chọn kỹ năng nào trước cũng được; học xong các bài của một kỹ năng thì làm bài kiểm tra.`,
          `Entraînez-vous par type d'exercice du DELF ${cap}. Commencez par la compétence de votre choix, puis mesurez-vous.`, `Practise each DELF ${cap} task type. Start with any skill, then take its timed test.`)}</p>
      </DaiDauTrang>
      {k.tt !== "mo" && (
        <p className="m-0 flex items-center gap-2.5 rounded-2xl bg-warn-soft p-4 text-sm text-ink"><Lock size={17} className="shrink-0 text-warn" />
          {tr("Các bài này mở khi bạn đạt Kiểm tra giữa chặng 3. Bây giờ bạn xem trước danh sách được.", "Ces leçons s'ouvrent après l'évaluation de l'étape 3.", "These lessons open once you pass the stage 3 test.")}</p>
      )}
      {k.tt === "mo" && <GoiYKyNang g={goiY} onMoBai={onMoBai} />}
      {co.map(([ma, ten, Icon, mau, ds]) => (
        <section key={ma} className="mt-4">
          <DauNhom ten={ten} ds={ds} dau={<OMau mau={mau} Icon={Icon} className="h-10 w-10 shrink-0 !rounded-full [&>svg]:h-[18px] [&>svg]:w-[18px]" />} />
          <LuoiBai ds={ds} noi={k.tt === "mo" && goiY?.tt === "goiY" ? goiY.bai : null} onMo={onMoBai} className="mt-4" />
        </section>
      ))}
      {cho.length > 0 && (
        <section className="mt-2">
          <p className="m-0 mb-3 text-sm font-extrabold text-soft">{tr("Đang soạn", "En préparation", "Being prepared")}</p>
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
            {cho.map(([ma, ten, Icon]) => (
              <li key={ma} className="flex items-center gap-3 rounded-2xl border border-dashed border-line-strong bg-surface p-3">
                <OMau mau={MAU_O.xam} Icon={Icon} className="h-10 w-10 opacity-60 [&>svg]:h-5 [&>svg]:w-5" />
                <span className="text-sm font-extrabold text-soft">{ten}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {onOnKyNang && (
        <button type="button" onClick={() => { phat("bam"); onOnKyNang(); }} className={`${THE_BAM} mt-2 flex w-full cursor-pointer items-center gap-3 p-4 text-left font-sans`}>
          <OMau mau={MAU_O.xanh} Icon={Layers} className="h-11 w-11 shrink-0 [&>svg]:h-5 [&>svg]:w-5" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-extrabold text-ink">{tr("Ôn theo kỹ năng", "Révision par compétence", "Practise by skill")}</span>
            <span className="block text-xs text-soft">{tr(`Muốn luyện thêm: các bài ${cap} xếp theo từng kỹ năng nhỏ.`, `Pour aller plus loin : les exercices ${cap} classés par compétence.`, `For more practice: ${cap} exercises sorted by skill.`)}</span>
          </span>
          <ArrowRight size={17} className="shrink-0 text-primary" />
        </button>
      )}
    </div>
  );
}

/* Bài không có phần đọc, chỉ có bài tập (01/01/2027, chủ dự án): « Ôn lại Chủ đề 1 đến 3 », kiểm tra giữa chặng B1.
 * Dải ảnh lớn với một nút vào bài, bên dưới là các chủ đề nằm trong bài để mở xem lại trước khi làm.
 * Bài đang soạn (chưa có gì) dùng cùng khung, nút là « Về giáo trình ».
 * Nhiều bài tập thì dải ảnh không có nút, danh sách bài tập (`dsBaiTap`) nằm ngay dưới.
 * Kiểm tra giữa chặng có phần hướng dẫn (A1, A2) cũng dùng khung này: `huongDan` nằm dưới danh sách bài tập. */
function TrangChiBaiTap({ o, maCd, soChang, onLai, hist, onMoBai, onMoChuDe, onBack, dsBaiTap, huongDan = null }) {
  const ex = o.baiTap.length === 1 ? o.baiTap[0] : null;
  const daLam = !!ex && (hist[ex.id]?.tries ?? 0) > 0, tl = daLam ? tiLe(hist[ex.id]) : null;
  const kem = tl !== null && tl + 1e-9 < 0.5, soCau = ex?.questions?.length || 0;
  const soan = !o.baiTap.length, laKiemTra = o.bai.loai === "kiemTra", anh = soChang ? anhCong(soChang) : null;
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-7 py-2 sm:py-6">
      <section className={`relative isolate flex min-h-[300px] flex-col overflow-hidden rounded-3xl bg-gradient-to-br ${maCd ? mauCua(maCd) : "from-slate-700 to-slate-900"} p-5 text-white shadow-lg sm:min-h-[340px] sm:p-8`}>
        <span aria-hidden className="absolute inset-0 -z-10">
          {anh ? <img src={anh} alt="" draggable={false} className="h-full w-full object-cover" /> : <AnhChuDe ma={maCd} />}
          <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/70 to-slate-950/40 sm:bg-gradient-to-r sm:from-slate-950/90 sm:via-slate-950/65 sm:to-slate-950/10" />
        </span>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Leon cam={daLam && !kem ? "tuyet-voi" : "co-len"} size={56} className="shrink-0" alt="" />
            <span className="rounded-2xl rounded-bl-sm bg-white px-3 py-1.5 text-[13px] font-bold text-slate-900 shadow-sm">
              {soan ? tr("Bài này đang được soạn, bạn cứ học tiếp nhé!", "Leçon en préparation, continuez sans attendre !", "This lesson is being prepared, just carry on!")
                : kem ? tr("Xem lại rồi làm lại nhé, lần này sẽ khá hơn!", "Révisez, puis réessayez !", "Review, then try again!")
                : daLam ? tr("Bạn làm xong bài này rồi!", "C'est fait, bravo !", "You've done this one!")
                : laKiemTra ? tr("Xem bạn đã nắm tới đâu nhé!", "Voyons où vous en êtes !", "Let's see how far you've come!")
                : tr("Ôn một chút cho nhớ lâu nhé!", "On révise un peu !", "A little review to make it stick!")}
            </span>
          </div>
          {daLam && tl !== null && <VongDiem tl={tl} />}
        </div>
        <div className="mt-auto pt-8">
          <p lang="fr" className="m-0 text-sm font-bold text-white/90">{chuBia(o.bai)}</p>
          <h1 className="m-0 mt-1 text-[30px] font-extrabold leading-[1.12] tracking-[-0.025em] text-white [text-wrap:balance] sm:text-[42px]">{o.bai.ten}</h1>
          {soan && (
            <button type="button" onClick={onBack} className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 bg-white px-6 py-3.5 font-sans text-base font-extrabold text-slate-900 shadow-md">
              <ChevronLeft size={18} strokeWidth={2.5} /> {tr("Về giáo trình", "Retour au parcours", "Back to the course")}
            </button>
          )}
          {ex && (
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button type="button" onClick={() => onMoBai(ex)}
                className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-white px-7 py-3.5 font-sans text-base font-extrabold text-slate-900 shadow-md transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-auto">
                {daLam ? <><RotateCcw size={17} strokeWidth={2.5} /> {tr("Làm lại", "Refaire", "Redo")}</> : <>{tr("Bắt đầu", "Commencer", "Start")} <ArrowRight size={18} strokeWidth={2.5} className="transition-transform duration-200 group-hover:translate-x-1" /></>}
              </button>
              <span className="text-sm font-bold text-white/90">
                {soCau > 0 && tr(`${soCau} câu`, `${soCau} questions`, `${soCau} questions`)}
                {kem && <>{soCau > 0 && " • "}{tr("Làm lại để đi tiếp", "À refaire pour continuer", "Redo it to continue")}</>}
              </span>
            </div>
          )}
        </div>
      </section>
      {!ex && o.baiTap.length > 0 && <div className="sm:[&_ol]:grid-cols-2">{dsBaiTap}</div>}
      {huongDan && <article className="grid min-w-0 gap-4">{huongDan}</article>}
      {!soan && onLai.length > 0 && (
        <section>
          <h2 className="m-0 text-lg font-extrabold text-ink">{tr("Xem lại trước khi làm", "À revoir avant de commencer", "Review before you start")}</h2>
          <p className="m-0 mt-1 text-sm text-soft">{tr("Chỗ nào chưa chắc, mở lại chủ đề đó rồi quay về làm bài.", "Un doute ? Rouvrez le thème, puis revenez faire l'exercice.", "Not sure about something? Reopen that topic, then come back.")}</p>
          <ul className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-6">
            {onLai.map((x, i) => (
              <li key={x.cd.ma} className={{ 2: "sm:col-span-2", 3: "sm:col-span-3", 6: "sm:col-span-6" }[coO(onLai.length, i)]}>
                <button type="button" onClick={() => onMoChuDe(x)}
                  className={`group relative isolate flex h-full min-h-[112px] w-full cursor-pointer items-end gap-3 overflow-hidden rounded-3xl border-0 bg-gradient-to-br ${mauCua(x.cd.ma)} p-4 text-left font-sans text-white shadow-sm transition-shadow duration-300 hover:shadow-lg sm:min-h-[148px]`}>
                  <span aria-hidden className="absolute inset-0 -z-10">
                    <AnhChuDe ma={x.cd.ma} className="transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                    <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/10" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span lang="fr" className="block text-xl font-extrabold leading-tight tracking-[-0.02em] [text-wrap:balance]">{x.cd.ten}</span>
                    <span className="mt-0.5 block text-[13px] font-semibold leading-snug text-white/90">{tenVi(x.cd)}</span>
                  </span>
                  <ArrowRight size={18} strokeWidth={2.5} className="mb-0.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function TrangBai({ o, onLai = [], soChang = 0, onMoChuDe, luyenThem, onMoLuyenThem, hist, du, doiTuong, chuDe, luu, onBack, onMoBai, onDaDoc, onLuuTuDanhGia, onTiep }) {
  const cap = useCapGT();
  const [dangGhi, setDangGhi] = useState(false);
  const [loi, setLoi] = useState(false);
  // Khối gắn [TP] hoặc [JR] chỉ hiện cho bản học sinh đã chọn.
  /* Phần 7 (20/12): lọc sâu thêm bên trong khối (dòng bảng, đoạn « [TP] … / [JR] … ») bằng locKhoiTheoBan.
     « Xem thêm bản kia » tắt lọc cho riêng trang này, không đổi bản đã chọn. */
  const [caHaiBan, setCaHaiBan] = useState(false);
  const banKia = doiTuong === "JR" ? "TP" : "JR";
  const khoiTho = (o.bai.khoi || []).filter((k) => !k.doiTuong || k.doiTuong === doiTuong || (caHaiBan && k.doiTuong === banKia));
  const locBan = useMemo(() => (caHaiBan ? { khoi: khoiTho, daLoc: true } : locKhoiTheoBan(khoiTho, doiTuong)), [o.bai, doiTuong, caHaiBan]);
  // Bài có ảnh thật cho từng từ thì bỏ tranh vẽ của bài, ảnh thật lên đầu (01/01/2027, chủ dự án). Tranh chỉ còn là bản dự phòng; riêng tranh sơ đồ (GIU_SO_DO) thì giữ bên dưới ảnh.
  const anhTu = useMemo(() => luyenThem.anh.filter((a) => !a.chu), [luyenThem.anh]);
  const khoi = useMemo(() => {
    if (!anhTu.length) return locBan.khoi;
    const hinh = GIU_SO_DO.has(o.bai.ma) ? locBan.khoi.filter((k) => k.loai === "hinh") : [], con = locBan.khoi.filter((k) => k.loai !== "hinh");
    const sau = con.findIndex((k) => k.loai === "bang") + 1;   // sơ đồ đứng ngay sau bảng từ có ảnh
    return [...con.slice(0, sau), ...hinh, ...con.slice(sau)];
  }, [locBan.khoi, anhTu, o.bai.ma]);
  const coBanKia = (o.bai.khoi || []).some((k) => k.doiTuong === banKia) || locBan.daLoc;
  const chiDoc = !o.baiTap.length && !o.bai.exam && khoi.length > 0;
  const daLamHet = o.baiTap.length > 0 && o.baiTap.every((e) => (hist[e.id]?.tries ?? 0) > 0);
  const xongDoc = async () => {
    setLoi(false); setDangGhi(true);
    try { if (chiDoc && !du.daDoc.has(o.bai.ma)) await onDaDoc(o.bai.ma); onTiep(); } catch { setLoi(true); } finally { setDangGhi(false); }
  };
  /* Trang bài mở TOÀN MÀN HÌNH bằng khung ManDoc một cột (11/12, chủ dự án): không thanh bên, có bút tô,
     ghi chú, tra nghĩa (Léon), cỡ chữ, bản tối như bài kỹ năng. Đoạn tô + ghi chú lưu ở so_tu với mã « gt:<mã bài> »
     (cột exercise_id là text, không khoá ngoại). Báo lỗi gửi mã « gt:<mã bài> » (migration 285), giáo viên đọc ở
     tab « Bài luyện » của /admin/bao-loi-ngu-phap. */
  const coTiep = chiDoc || o.tt === "xong";
  const nutTiep = coTiep && (
    <span className="flex items-center gap-2">
      <button type="button" onClick={xongDoc} disabled={dangGhi}
        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-0 bg-primary px-4 py-2.5 font-sans text-sm font-extrabold text-on-primary disabled:opacity-60">
        {chiDoc && !du.daDoc.has(o.bai.ma) ? tr("Đã đọc xong, học tiếp", "J'ai fini, continuer", "Done reading, continue") : tr("Học tiếp", "Continuer", "Continue")} <ArrowRight size={16} />
      </button>
    </span>
  );
  /* Bố cục hai cột 65 / 35 (11/12, chủ dự án): trái là kiến thức (đoạn, bảng từ, tóm tắt…), phải là « góc ngữ cảnh »
     (hội thoại mẫu, mẹo của Léon từ khối luuY, lỗi hay mắc) và thẻ bài tập, dính khi cuộn. Không có gì cho cột phải
     thì một cột rộng vừa đọc. Mọi chữ lấy từ khối có sẵn của bài, không thêm hội thoại hay mẹo nào. */
  /* Màn hẹp (dưới lg) giữ NGUYÊN thứ tự khối của bài: hội thoại « a) » thường mở đầu cho « b) Quan sát ». */
  const rong = useManRong();
  const LOAI_PHAI = new Set(["hoiThoai", "luuY", "loi"]);
  const khoiTrai = rong ? khoi.filter((k) => !LOAI_PHAI.has(k.loai)) : khoi;
  const THU_TU_PHAI = { luuY: 0, hoiThoai: 1, loi: 2 }; // mẹo lên đầu cột phải (11/12, chủ dự án)
  const khoiPhai = rong ? khoi.filter((k) => LOAI_PHAI.has(k.loai)).sort((a, b) => THU_TU_PHAI[a.loai] - THU_TU_PHAI[b.loai]) : [];
  const laLuyenDe = o.bai.nhom === "luyenDe";
  const coPhai = khoiPhai.length > 0 || o.baiTap.length > 0 || luyenThem.baiTap.length > 0 || !!o.bai.exam;
  // Bài luyện đề: mẹo chép lời thoại thành bong bóng, mẹo « 1. … 2. … » thành danh sách (luuYGT).
  const noiDung = (ds, anh) => <NoiDungGT khoi={ds} anh={anh} ma={o.bai.ma} tuVung={/-tv-/.test(o.bai.ma)} daLam={daLamHet} tuDanhGia={du.tuDanhGia[o.bai.ma]}
    onLuuTuDanhGia={(muc) => onLuuTuDanhGia(o.bai.ma, muc)}
    dungRieng={(k) => (k.loai === "luuY" ? ((laLuyenDe && luuYGT(k)) || <MeoLeon k={k} />) : null)} />;

  /* Thanh dưới: vị trí bài trong chủ đề (« Phần 2/9 »), chủ dự án yêu cầu hiện 11/12. */
  const dsBai = chuDe?.bai ?? [];
  const viTriBai = dsBai.findIndex((x) => x.bai.ma === o.bai.ma);
  const giuaChan = viTriBai >= 0 && dsBai.length > 1 && (
    <div className="flex w-full max-w-md flex-col gap-1.5">
      <p className="m-0 truncate text-center text-xs font-bold text-soft">
        <span className="text-ink">{tr(`Phần ${viTriBai + 1}/${dsBai.length}`, `Partie ${viTriBai + 1}/${dsBai.length}`, `Part ${viTriBai + 1}/${dsBai.length}`)}</span> · {o.bai.ten}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface2">
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${((viTriBai + 1) / dsBai.length) * 100}%` }} />
      </div>
    </div>
  );

  const theBaiTap = o.baiTap.length > 0 && (
    <section className={`${THE_NEN} min-w-0 !rounded-3xl p-4 sm:p-5`}>
      <DauThe mau={MAU_O.xanh} Icon={ClipboardCheck} tieuDe={tr("Bài tập thực hành", "Exercices pratiques", "Practice")} className="mb-3.5" />
      <ol className="m-0 grid list-none gap-2.5 p-0">
        {o.baiTap.map((ex) => {
          const daLam = (hist[ex.id]?.tries ?? 0) > 0;
          const kem = daLam && tiLe(hist[ex.id]) !== null && tiLe(hist[ex.id]) + 1e-9 < 0.5;
          const xong = daLam && !kem;
          const soCau = ex.questions?.length || 0;
          return (
            <li key={ex.id} className={"rounded-2xl p-3.5 " + (kem ? "bg-danger-soft" : "bg-surface2")}>
              <div className="flex items-start gap-3">
                <DauBai tt={xong ? "xong" : "hienTai"} />
                <div className="min-w-0 flex-1">
                  <p lang="fr" className="m-0 text-sm font-extrabold leading-snug text-ink">{ex.title}</p>
                  <p className="m-0 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold">
                    {soCau > 0 && <span className="text-soft">{tr(`${soCau} câu`, `${soCau} questions`, `${soCau} questions`)}</span>}
                    {daLam && tiLe(hist[ex.id]) !== null && <span className="text-soft">{tr("Điểm", "Score", "Score")} {Math.round(tiLe(hist[ex.id]) * 100)}%</span>}
                    <span className={xong ? "text-ok" : kem ? "text-danger" : "text-soft"}>{xong ? tr("Hoàn thành", "Terminé", "Completed") : kem ? tr("Làm lại để đi tiếp", "À refaire pour continuer", "Redo it to continue") : tr("Chưa làm", "À faire", "To do")}</span>
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => onMoBai(ex)}
                className={"mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl py-2.5 font-sans text-sm font-extrabold transition-colors " + (xong ? "border border-solid border-line bg-surface text-ink hover:border-primary" : kem ? "border-0 bg-danger text-white" : "border-0 bg-primary text-on-primary hover:opacity-90")}>
                {daLam ? <><RotateCcw size={15} strokeWidth={2.5} /> {tr("Làm lại", "Refaire", "Redo")}</> : <>{tr("Bắt đầu", "Commencer", "Start")} <ArrowRight size={15} /></>}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );

  const trai = (
    <div className="grid min-w-0 content-start gap-4">
      {o.tt === "sapCo" && <p className="m-0 rounded-2xl bg-surface2 p-4 text-sm text-soft">{tr("Bài này đang được soạn và không chặn đường đi của bạn.", "Leçon en préparation, elle ne bloque pas la suite.", "This lesson is being prepared and doesn't block your path.")}</p>}
      {coBanKia && (
        <button type="button" onClick={() => setCaHaiBan((v) => !v)}
          className="justify-self-start cursor-pointer rounded-full border border-solid border-line bg-surface px-3 py-1 font-sans text-xs font-bold text-soft hover:text-ink">
          {caHaiBan ? tr(`Chỉ xem bản ${doiTuong === "JR" ? "Junior" : "Tout public"}`, "Ma version seulement", "My version only")
            : tr(`Xem thêm bản ${banKia === "JR" ? "Junior" : "Tout public"}`, `Voir aussi la version ${banKia === "JR" ? "Junior" : "Tout public"}`, `Also show the ${banKia === "JR" ? "Junior" : "Tout public"} version`)}
        </button>
      )}
      {khoiTrai.length > 0 && (laLuyenDe
        /* Bài luyện đề (18/12): khối nhận dạng được thành thẻ, mỗi mục cách nhau rõ (LuyenDeGT.jsx). */
        ? <article className="grid min-w-0 gap-4">{gomLuyenDe(khoiTrai).map((m, i) => m.dung ? <div key={i} className={`${THE_NEN} min-w-0 !rounded-3xl p-4 sm:p-5`}>{m.dung}</div> : <React.Fragment key={i}>{noiDung(m.ds)}</React.Fragment>)}</article>
        : <article className="grid min-w-0 gap-4">{noiDung(khoiTrai, anhTu)}</article>)}
      <BanCoBiet ds={luyenThem.anh} />
      {loi && <p className="m-0 text-right text-sm font-bold text-danger">{tr("Chưa lưu được, bạn bấm lại nhé.", "Non enregistré, réessayez.", "Not saved, please try again.")}</p>}
    </div>
  );
  const phai = coPhai && (
    <aside className="grid min-w-0 content-start gap-4 lg:sticky lg:top-0">
      {khoiPhai.length > 0 && noiDung(khoiPhai)}
      {theBaiTap}
      <TheLuyenThem ds={luyenThem.baiTap} hist={hist} onMo={onMoLuyenThem} />
      {o.bai.exam && (
        <p className="m-0 rounded-2xl bg-warn-soft p-4 text-sm text-ink">
          {tr("Bài kiểm tra này làm ở mục Thi thử, như một đề thi thật.", "Cette évaluation se passe dans Examens blancs.", "This test is taken in Mock exams.")}{" "}
          <Link to="/etudiant/examen" className="font-bold text-primary no-underline hover:underline">{tr("Vào Thi thử", "Aller aux examens blancs", "Go to mock exams")}</Link>
        </p>
      )}
    </aside>
  );

  const chiBaiTap = !khoi.length && (o.baiTap.length > 0 || o.tt === "sapCo") && !o.bai.exam && !coBanKia && !luyenThem.anh.length && !luyenThem.baiTap.length;

  const daiKiemTra = soChang > 0 && o.baiTap.length > 1 && !coBanKia && khoi.length > 0;

  /* Portal ra body: khung giáo trình nằm trong phần tử có transform (framer-motion) nên `fixed` bị kẹt trong thẻ. */
  return createPortal(
    <ManDoc ex={{ id: `gt:${o.bai.ma}`, title: o.bai.ten }} luu={luu} motTrang tenPhan="" giuaChan={giuaChan}
      tieuDeGiua={chuDe?.cd?.ten ?? tr(`Giáo trình ${cap}`, `Parcours ${cap}`, `${cap} course`)}
      onThoat={onBack} moTaThoat={tr("Về giáo trình. Bài đã học vẫn được lưu.", "Retour au parcours. Votre progression est gardée.", "Back to the course. Your progress is kept.")}
      nutPhai={nutTiep} anTieuDe={chiBaiTap || daiKiemTra} deTrai={chiBaiTap || daiKiemTra ? <>
        <TrangChiBaiTap o={o} maCd={chuDe?.cd.ma} soChang={soChang} onLai={onLai} hist={hist} onMoBai={onMoBai} onMoChuDe={onMoChuDe} onBack={onBack} dsBaiTap={theBaiTap} huongDan={daiKiemTra ? noiDung(khoi) : null} />
        {loi && <p className="m-0 text-center text-sm font-bold text-danger">{tr("Chưa lưu được, bạn bấm lại nhé.", "Non enregistré, réessayez.", "Not saved, please try again.")}</p>}
      </> : <>
        {laLuyenDe && <MetaLuyenDe ten={o.bai.ten} />}
        {coPhai
          ? <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)] 2xl:grid-cols-[minmax(0,1fr)_520px]">{trai}{phai}</div>
          : trai}
      </>} />, document.body
  );
}

function useManRong() {
  const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(min-width: 1024px)") : null;
  const [rong, setRong] = useState(() => !!mq?.matches);
  useEffect(() => {
    if (!mq) return undefined;
    const doi = () => setRong(mq.matches);
    mq.addEventListener("change", doi);
    return () => mq.removeEventListener("change", doi);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return rong;
}

/* Khối « luuY » ở cột phải: Léon nhắc mẹo (chữ là nguyên văn khối của bài). */
/* Nhãn cho một mẹo, suy từ chữ (chỉ để quét mắt; không khớp thì không gắn nhãn). */
function nhanMeo(x) {
  const t = x.replace(/<[^>]+>/g, "").toLowerCase();
  if (/^đây là (phần|bài)|được chấm/.test(t)) return null;   // lời tả dạng bài trong đề, không phải mẹo
  if (/không (dùng|nói)|đừng|dễ nhầm|chỉ (nói|dùng)[^.]*không/.test(t)) return [tr("Lưu ý dễ nhầm", "Piège", "Watch out"), "bg-danger-soft text-danger"];
  if (/người lạ|lịch sự|trang trọng|thân mật|bạn bè|giám khảo|vous|tu\b/.test(t)) return [tr("Mức độ trang trọng", "Registre", "Formality"), "bg-primary-soft text-primary"];
  if (/^ở pháp|khi |vào |lúc /.test(t)) return [tr("Tình huống", "Situation", "Situation"), "bg-ok-soft text-ok"];
  return null;
}
/* Một mẹo: cụm « … » tiếng Pháp thành nhãn nổi kèm nút nghe; phần còn lại giữ nguyên HTML của bài. */
function DongMeo({ x, i }) {
  const manh = x.split(/«\s*([^»]+?)\s*»/);
  const nhan = nhanMeo(x);
  return (
    <li className="mcf-rise list-none rounded-2xl bg-warn-soft px-3.5 py-3" style={{ "--mcf-delay": `${i * 60}ms` }}>
      {nhan && <span className={"mb-1.5 inline-block rounded-full px-2 py-0.5 text-xs font-extrabold " + nhan[1]}>{nhan[0]}</span>}
      <p className="m-0 flex gap-2 text-sm leading-[1.7] text-ink">
        <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-warn" />
        <span className="min-w-0">
          {manh.map((m, j) => j % 2
            ? <span key={j} lang="fr" className="mx-0.5 inline-flex items-center whitespace-nowrap rounded-lg bg-warn/15 py-0.5 pl-2 pr-0.5 align-baseline text-[13px] font-bold text-ink">{m.replace(/<[^>]+>/g, "")}<NutNghe cau={m.replace(/<[^>]+>/g, "").replace(/\s*\/\s*/g, ", ")} /></span>
            : <span key={j} dangerouslySetInnerHTML={{ __html: m }} />)}
        </span>
      </p>
    </li>
  );
}
function MeoLeon({ k }) {
  return (
    <section className={`${THE_NEN} min-w-0 !rounded-3xl p-4 sm:p-5`}>
      <div className="mb-3.5 flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-warn-soft"><Leon cam="dau" size={32} /></span>
        <h2 className="m-0 text-base font-extrabold leading-snug text-ink">{k.tieuDe ? k.tieuDe : tr("Mẹo của Léon", "L'astuce de Léon", "Léon's tip")}</h2>
      </div>
      <ul className="m-0 grid gap-2.5 p-0">{k.ds.map((x, i) => <DongMeo key={i} x={x} i={i} />)}</ul>
    </section>
  );
}

export default function GiaoTrinhA1({ gt = GIAO_TRINH_A1, ...p }) {
  return <CapGT.Provider value={gt.cap}><ManGiaoTrinh key={gt.cap} gt={gt} {...p} /></CapGT.Provider>;
}

function ManGiaoTrinh({ gt, exercises, hist, biKhoa, laVip, onMoBai, duLieu, kiemTraThi, onMoCap = null, onOnKyNang = null }) {
  const moHet = useMoHet();
  const [moSach] = useState(phanMoTuSach);
  const [du, setDu] = useState(duLieu || null);
  const [loiDoc, setLoiDoc] = useState(null);
  const [dangLuu, setDangLuu] = useState(false);
  const [loiLuu, setLoiLuu] = useState(false);
  const [doiBan, setDoiBan] = useState(false);
  const [viTri, setViTri] = useState(() => { try { return JSON.parse(sessionStorage.getItem(khoaViTri(gt.cap))) || { trang: "banDo" }; } catch { return { trang: "banDo" }; } });
  const di = (v) => { setViTri(v); try { sessionStorage.setItem(khoaViTri(gt.cap), JSON.stringify(v)); } catch { /* bỏ qua */ } };
  const dieuHuong = useNavigate();
  /* Bấm mục còn khoá (19/12): thông báo nổi ở đáy màn, rung nhẹ, gọi tên bài phải học trước. Trước đây
     dải cảnh báo nằm ở đầu trang nên học sinh đang cuộn ở Chặng 1 không thấy gì. */
  const [baoKhoa, setBaoKhoa] = useState(null);
  useEffect(() => {
    if (!baoKhoa) return undefined;
    const t = setTimeout(() => setBaoKhoa(null), 7000);
    return () => clearTimeout(t);
  }, [baoKhoa]);

  useEffect(() => {
    if (duLieu) return undefined;
    let con = true;
    docGiaoTrinh(gt.cap).then((d) => { if (con) setDu(d); }).catch((e) => { if (con) setLoiDoc(e.message || "loi"); });
    return () => { con = false; };
  }, [duLieu, gt.cap]);

  const doiTuong = du?.hocVien?.doi_tuong || null;
  const r = useMemo(() => (du && doiTuong ? tienTrinhGiaoTrinh(gt, { exercises, hist, daDoc: du.daDoc, doiTuong, batDauTu: du.hocVien?.bat_dau_tu, kiemTraThi, biKhoa, laVip, moHet, moSach }) : null),
    [gt, exercises, hist, du, doiTuong, kiemTraThi, biKhoa, laVip, moHet, moSach]);

  /* Gợi ý kỹ năng của Khối B: điểm Viết đọc riêng, chỉ khi mở trang khối. null = đang đọc, chưa hiện gì. */
  const [diemViet, setDiemViet] = useState(duLieu ? duLieu.diemViet || {} : null);
  const oKhoiB = viTri.trang === "khoi" && r?.khoiB?.tt === "mo";
  useEffect(() => {
    if (duLieu || !oKhoiB) return undefined;
    let con = true;
    docDiemViet(r.chang.flatMap((c) => c.kiemTra?.baiTap || []).map((e) => e.id).filter((id) => kyKiemTra(id) === "viet"))
      .then((d) => { if (con) setDiemViet(d); });
    return () => { con = false; };
  }, [duLieu, oKhoiB]); // eslint-disable-line react-hooks/exhaustive-deps
  const goiY = useMemo(() => (oKhoiB && diemViet ? goiYKyNang(r, hist, diemViet) : null), [oKhoiB, r, hist, diemViet]);

  /* Về lại danh sách (Thoát khỏi bài/chủ đề, hoặc quay lại Luyện thi): cuộn tới dòng vừa rời, khi danh sách đã dựng. */
  useCuonVeMuc(`${viTri.trang}:${viTri.ma || ""}:${r ? 1 : 0}`);

  /* Bài xếp lớp vừa làm xong mà chưa lưu điểm bắt đầu: tính theo bảng quy đổi rồi ghi (chỉ lần đầu). */
  const xl = r?.phan0.bai.find((o) => o.bai.loai === "xepLop");
  const canGhiBatDau = !!(xl?.xong && du?.hocVien && !du.hocVien.bat_dau_tu);

  /* A2, B1: hổng nền trình độ dưới thì gợi ý ôn (không chặn). */
  const [nenA1, setNenA1] = useState(duLieu?.nenA1 ?? null);
  const exXl = CAP_NEN[gt.cap] && du?.hocVien?.bat_dau_tu === `${gt.cap.toLowerCase()}-cd1` ? xl?.baiTap[0]?.id : null;
  useEffect(() => {
    if (duLieu || !exXl) return undefined;
    let con = true;
    docNenA1(exXl).then((n) => { if (con) setNenA1(n); });
    return () => { con = false; };
  }, [duLieu, exXl]);

  /* « Bài tiếp theo » từ màn kết quả (diTiepGiaoTrinh): bài ngay sau trong giáo trình (baiKeSau). */
  useEffect(() => {
    if (viTri.trang !== "tiep" || !r) return;
    const dich = baiKeSau(r, viTri.tu), khoiCu = r.timBai(viTri.tu)?.noi.khoi;
    di(dich ? { trang: "bai", ma: dich.bai.ma, tu: dich.noi.chuDe || null } : khoiCu ? { trang: "khoi", ma: khoiCu } : { trang: "banDo" });
    khungCuon().scrollTo(0, 0);
  }, [r, viTri.trang]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!canGhiBatDau) return;
    const ex = xl.baiTap[0];
    const batDau = batDauTuDiem(ex ? tiLe(hist[ex.id]) : null, gt.cap);
    const ghi = duLieu ? Promise.resolve({ bat_dau_tu: batDau }) : datBatDau(gt.cap, batDau);
    ghi.then((h) => setDu((d) => ({ ...d, hocVien: { ...d.hocVien, bat_dau_tu: h.bat_dau_tu } }))).catch(() => {});
  }, [canGhiBatDau]); // eslint-disable-line react-hooks/exhaustive-deps

  const chonDoiTuong = async (ma) => {
    setLoiLuu(false); setDangLuu(true);
    try {
      const h = duLieu ? { doi_tuong: ma, bat_dau_tu: du.hocVien?.bat_dau_tu ?? null } : await datDoiTuong(gt.cap, ma);
      setDu((d) => ({ ...d, hocVien: { ...(d.hocVien || {}), doi_tuong: h.doi_tuong, bat_dau_tu: h.bat_dau_tu ?? d.hocVien?.bat_dau_tu ?? null } }));
      setDoiBan(false);
    } catch { setLoiLuu(true); } finally { setDangLuu(false); }
  };
  const daDoc = async (ma) => {
    if (!duLieu) await danhDauDoc(gt.cap, ma);
    setDu((d) => ({ ...d, daDoc: new Set([...d.daDoc, ma]) }));
  };
  const luuTdg = async (ma, muc) => {
    if (!duLieu) await luuTuDanhGia(gt.cap, ma, muc);
    setDu((d) => ({ ...d, tuDanhGia: { ...d.tuDanhGia, [ma]: muc } }));
  };

  if (loiDoc) {
    return (
      <div className="rounded-3xl border border-solid border-line bg-surface p-5 text-sm text-ink">
        {loiDoc === "CHUA_DANG_NHAP"
          ? tr("Đăng nhập để học giáo trình và lưu tiến độ của bạn.", "Connectez-vous pour suivre le parcours.", "Sign in to follow the course and save your progress.")
          : tr("Chưa đọc được tiến độ giáo trình của bạn. Bạn tải lại trang (Ctrl+F5) rồi thử lại nhé.", "Impossible de lire votre progression. Rechargez la page.", "Couldn't load your course progress. Please reload the page.")}
      </div>
    );
  }
  if (!du) return <p className="m-0 text-sm text-soft">{tr("Đang tải giáo trình…", "Chargement du parcours…", "Loading the course…")}</p>;
  if (!doiTuong || doiBan) return <ChonDoiTuong onChon={chonDoiTuong} dangLuu={dangLuu} loi={loiLuu} />;

  const dsChuDe = r.chang.flatMap((c) => c.chuDe);
  const timChuDe = (ma) => dsChuDe.find((x) => x.cd.ma === ma);
  /* Mở một bài: bài khoá không mở, nói rõ phải làm gì trước (không disabled câm). */
  const bao = (loai) => { phat("sai"); setBaoKhoa((b) => ({ loai, n: (b?.n || 0) + 1 })); };
  const moBai = (o) => {
    if (!moDuoc(o) && o.tt !== "sapCo") { bao("khoa"); return; }
    phat("bam"); di({ trang: "bai", ma: o.bai.ma, tu: maCd || o.noi.khoi || null });
  };
  const moChuDe = (x) => {
    if (x.tt === "khoa" || x.tt === "sapCo") { bao(x.tt); return; }
    phat("bam");
    /* Lộ trình dọc dài: mở chủ đề đang học dở là cuộn thẳng tới bài tiếp theo (31/12). */
    khungCuon().scrollTo(0, 0);
    const noi = baiNoiBat(x.bai);
    if (noi && x.bai.some((o) => o.tt === "xong")) nhoCuon(noi.bai.ma);
    di({ trang: "chuDe", ma: x.cd.ma });
  };
  const toiBaiCho = () => {
    setBaoKhoa(null);
    if (!r.hienTai) return;
    phat("bam");
    di({ trang: "bai", ma: r.hienTai.bai.ma, tu: r.hienTai.noi.chuDe || null });
    khungCuon().scrollTo({ top: 0, behavior: "smooth" });
  };
  const propBanDo = { r, onOnA1: onMoCap && nenOnA1(gt.cap, du.hocVien?.bat_dau_tu, nenA1) ? () => onMoCap(CAP_NEN[gt.cap]) : null, doiTuong, onDoiDoiTuong: () => setDoiBan(true), onMoChuDe: moChuDe, onMoBai: moBai, onMoKhoi: (k) => di({ trang: "khoi", ma: k.ma }), onOnKyNang, onThiThu: () => dieuHuong("/etudiant/examen") };

  /* Vị trí cũ còn trỏ vào « Tự đánh giá », « Phiếu tổng kết » như một bài: mở trang chủ đề kèm đúng hộp đó. */
  const oCu = viTri.trang === "bai" ? r.timBai(viTri.ma) : null, congCu = oCu?.noi.phan === "tienIch" && moDuoc(oCu) ? oCu : null;
  const maCd = ["chuDe", "the"].includes(viTri.trang) ? viTri.ma : congCu?.noi.chuDe ?? (viTri.trang === "bai" && !oCu ? viTri.tu : undefined);
  let noiDung;
  if (viTri.trang === "the" && timChuDe(viTri.ma) && theDaHoc(timChuDe(viTri.ma), doiTuong).length) {
    noiDung = <TrangThe key={`${viTri.ma}:${doiTuong}`} x={timChuDe(viTri.ma)} doiTuong={doiTuong} mau={!!duLieu} onBack={() => di({ trang: "chuDe", ma: viTri.ma })} />;
  } else if (timChuDe(maCd)) {
    const sau = sauChuDe(r, maCd);
    noiDung = <TrangChuDe key={maCd} x={timChuDe(maCd)} soCd={dsChuDe.findIndex((x) => x.cd.ma === maCd) + 1} tuDanhGia={du.tuDanhGia} thu={!!duLieu} moSan={congCu ? (congCu.bai.ma.endsWith("-tong-ket") ? "tongKet" : "tuDanhGia") : null} onLuuTuDanhGia={luuTdg} sau={sau} doiTuong={doiTuong} onSau={() => (sau.chuDe ? moChuDe(sau.chuDe) : moBai(sau.kiemTra))} onBack={() => { nhoCuon(maCd); di({ trang: "banDo" }); }} onMoBai={moBai} onMoThe={() => { phat("bam"); khungCuon().scrollTo(0, 0); di({ trang: "the", ma: maCd }); }} />;
  } else if (viTri.trang === "khoi" && viTri.ma === r.khoiB?.ma && r.khoiB.bai.length) {
    noiDung = <TrangKhoi k={r.khoiB} goiY={goiY} onBack={() => { nhoCuon(viTri.ma); di({ trang: "banDo" }); }} onMoBai={moBai} onOnKyNang={onOnKyNang} />;
  } else if (viTri.trang === "bai" && r.timBai(viTri.ma) && oCu.noi.phan !== "tienIch") {
    const o = r.timBai(viTri.ma);
    const ve = () => { nhoCuon(viTri.ma); di(o.noi.khoi ? { trang: "khoi", ma: o.noi.khoi } : viTri.tu ? { trang: "chuDe", ma: viTri.tu } : { trang: "banDo" }); };
    /* « Luyện thêm » (01/01/2027): danh sách riêng, không đi qua tienTrinhGiaoTrinh nên không khoá, không tính tiến độ. */
    const luyenThem = luyenThemCua(o.bai.ma, doiTuong, exercises);
    /* Chủ đề nằm trong bài ôn (mọi chủ đề trước đó) hoặc trong bài kiểm tra giữa chặng (các chủ đề của chặng). */
    const iChang = o.noi.phan === "kiemTraChang" ? r.chang.findIndex((c) => c.kiemTra?.bai.ma === o.bai.ma) : -1;
    const onLai = iChang >= 0 ? r.chang[iChang].chuDe : o.bai.ma.endsWith("-on-lai") ? dsChuDe.slice(0, dsChuDe.findIndex((x) => x.cd.ma === o.noi.chuDe)) : [];
    noiDung = moDuoc(o) || o.tt === "sapCo"
      ? <TrangBai o={o} onLai={onLai} soChang={iChang + 1} onMoChuDe={moChuDe} luyenThem={luyenThem} onMoLuyenThem={(ex) => onMoBai?.(ex, o.bai.ma, luyenThem.baiTap.map((e) => e.id))} hist={hist} du={du} doiTuong={doiTuong} chuDe={o.noi.chuDe ? timChuDe(o.noi.chuDe) : null} luu={!duLieu} onBack={ve} onMoBai={(ex) => onMoBai?.(ex, o.bai.ma, o.baiTap.map((e) => e.id))} onDaDoc={daDoc} onLuuTuDanhGia={luuTdg}
          onTiep={() => { const sau = baiKeSau(tienTrinhGiaoTrinh(gt, { exercises, hist, daDoc: new Set([...du.daDoc, o.bai.ma]), doiTuong, batDauTu: du.hocVien?.bat_dau_tu, kiemTraThi, biKhoa, laVip, moHet, moSach }), o.bai.ma); di(sau ? { trang: "bai", ma: sau.bai.ma, tu: sau.noi.chuDe || null } : o.noi.khoi ? { trang: "khoi", ma: o.noi.khoi } : { trang: "banDo" }); }} />
      : <BanDo {...propBanDo} />;
  } else {
    noiDung = <BanDo {...propBanDo} />;
  }
  /* Chuyển trang (bản đồ → chủ đề → bài): trượt vào, không có hiệu ứng thoát (khung thoát dở nằm lại
     khi tab ngừng vẽ, xem bẫy rAF trong CLAUDE.md). Tắt theo cài đặt « giảm chuyển động » của máy. */
  const khoaTrang = `${viTri.trang}:${viTri.ma || ""}`;
  return (
    <MotionConfig reducedMotion="user">
    <div>
      {baoKhoa && createPortal(
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
          <motion.div key={baoKhoa.n} role="status" aria-live="polite"
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, x: [0, -9, 9, -6, 6, -2, 0] }}
            transition={{ opacity: { duration: 0.2 }, y: { duration: 0.25, ease: EASE }, x: { duration: 0.45, delay: 0.15 } }}
            className="pointer-events-auto flex w-full max-w-lg flex-wrap items-center gap-3 rounded-2xl border border-solid border-amber-300/70 bg-surface p-3.5 text-sm text-ink shadow-[0_18px_40px_-14px_rgba(15,23,42,0.45)]">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-warn-soft text-warn"><Lock size={17} /></span>
            <span className="min-w-[12rem] flex-1">
              <span className="block font-extrabold">{baoKhoa.loai === "sapCo" ? tr("Phần này đang được soạn", "Partie en préparation", "This part is being prepared") : tr("Phần này chưa mở", "Pas encore ouvert", "Not open yet")}</span>
              {r.hienTai
                ? <span className="block text-soft">{baoKhoa.loai === "sapCo" ? tr("Trong lúc chờ, học tiếp:", "En attendant, continuez :", "Meanwhile, continue with:") : tr("Học xong bài này trước để mở:", "Terminez d'abord :", "Finish this first to unlock it:")} <strong className="text-ink">{r.hienTai.bai.ten}</strong></span>
                : <span className="block text-soft">{tr("Phần này sẽ mở khi giáo trình có thêm bài.", "Elle s'ouvrira quand le parcours sera complété.", "It opens once the course has more lessons.")}</span>}
            </span>
            {r.hienTai && (
              <button type="button" onClick={toiBaiCho}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-3.5 py-2 font-sans text-xs font-extrabold text-on-primary">
                {tr("Đi tới bài đó", "Y aller", "Go there")} <ArrowRight size={14} />
              </button>
            )}
            <button type="button" onClick={() => setBaoKhoa(null)} aria-label={tr("Đóng", "Fermer", "Close")}
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-soft hover:bg-surface2"><X size={15} /></button>
          </motion.div>
        </div>, document.body)}
      <motion.div key={khoaTrang} initial={{ opacity: 0, x: viTri.trang === "banDo" ? -18 : 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE }}>
        {noiDung}
      </motion.div>
    </div>
    </MotionConfig>
  );
}

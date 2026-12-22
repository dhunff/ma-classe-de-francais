import React, { useState, useEffect, useRef, useLayoutEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { useLocation, useSearchParams } from "react-router-dom";
import { diTiepGiaoTrinh, khungCuon, nhoCuon } from "./screens/giaoTrinh/GiaoTrinhA1.jsx";
import {
  Shapes, Timer, Headphones, Mic, Volume2, BookOpen, PenLine, Puzzle, BookA, ArrowRight, Play, PackageOpen, Star, Users, RefreshCw, ChevronRight,
  RotateCcw, CheckCircle2, XCircle, Plus, ChevronLeft, PartyPopper, Trash2, Pencil, Copy, MoreVertical, Folder, FolderPlus, Image as ImageIcon, ChevronDown, Lightbulb, FileCheck,
} from "lucide-react";
import { C, S, QTYPES, VF_OPTS, LEVEL_COLORS } from "./shared/tokens.js";
import { cauKieuSo, uid, fillOk, fillAccepted, vfOk, stripHtml, autoQ, tableauOk, tableauCells, diemCau, ordreOk, apparierOk, isQuestionAnswered, getUnansweredQuestionsCount } from "./shared/questions.js";
import { load, save } from "./shared/storage.js";
import { docTienDo } from "./shared/tienDoLuyenTap.js";
import { docDoKho, kyCuaLuot } from "./shared/duLieuDoKho.js";
import { kyDangVuot } from "./shared/doKho.js";
import { loadPractice, loadPracticeNhe, taiCauHoiBai, loadExercises, saveExercise, deleteExercise, patchExerciseMeta, clearFolder } from "./shared/exerciseStore.js";
import { exSkills } from "./shared/exercises.js";
import { WrongExplanation } from "./shared/ui.jsx";
import { useT, tr } from "./shared/i18n.jsx";
import { TableauCompare, OrdreBlocks, ConfirmSubmitModal } from "./screens/student/answers.jsx";
import RichTextEditor from "./editor/RichTextEditor.jsx";
import { GhepCap, DienPhieu, AnhLuaChon } from "./screens/student/dangMoi.jsx";
import KhungViet from "./screens/practice/KhungViet.jsx";
import VietTheoKhung from "./screens/practice/VietTheoKhung.jsx";
import GhiAmBaiNoi from "./screens/exam/GhiAmBaiNoi.jsx";
import GoiYNoi from "./screens/practice/GoiYNoi.jsx";
import TaiLieuCau from "./shared/TaiLieuCau.jsx";
import SplitPane from "./screens/practice/SplitPane.jsx";
import FocusShell, { FOCUS_TOP } from "./screens/practice/FocusShell.jsx";
import { BocSoTu } from "./screens/practice/SoTuMoi.jsx";
import KhoiDeBai from "./screens/practice/KhoiDeBai.jsx";
import ManDoc, { HangChon, DeBaiViet } from "./screens/practice/ManDoc.jsx";
import DoiDapGiamKhao from "./screens/practice/DoiDapGiamKhao.jsx";
import { kieuCuaBai } from "../supabase/functions/_shared/giamKhao.js";
import AudioBar from "./screens/practice/AudioBar.jsx";
import { TuVungBai, GiaiThichBai } from "./screens/practice/TaiLieuBai.jsx";
import Builder from "./screens/teacher/Builder.jsx";
import PaymentModal from "./screens/student/PaymentModal.jsx";
import VipBanner from "./screens/practice/VipBanner.jsx";
import TabLuyenTap from "./screens/practice/TabLuyenTap.jsx";
import { VIP, goiVip, vipConHan } from "./shared/vip.js";
import PremiumLockCard from "./screens/student/PremiumLockCard.jsx";
import DoiXpModal from "./screens/practice/DoiXpModal.jsx";
import { docXp, baoXpDoi, docXpVuaNhan } from "./shared/xp.js";
import { Avatar } from "./shared/avatars.jsx";
import { tenVN } from "./shared/display.js";
import TourGioiThieu from "./shared/TourGioiThieu.jsx";
import { gradeRemote } from "./shared/gradeRemote.js";
import { useDemThoiGianCau } from "./shared/demThoiGianCau.js";
import { phat } from "./shared/amThanh.js";
import { Leon } from "./shared/leon.jsx";
import DaiDauTrang from "./shared/DaiDauTrang.jsx";
import HuyHieuHang from "./screens/practice/HuyHieuHang.jsx";
import { hangTuTiLe } from "./shared/hangLuyenTap.js";
import GoiYNguPhap from "./shared/GoiYNguPhap.jsx";
import { PAYMENT_KEY, isPremium, hasAccess, fmtPrice, loadAccess } from "./shared/access.js";
import ExerciseCard from "./screens/practice/ExerciseCard.jsx";
import LoiNgheBai from "./screens/practice/LoiNgheBai.jsx";
import { ghiSuKien, datBaiDangMo } from "./shared/suKien.js";
import { NhanXetVietLuyen, GoiYVietLai } from "./screens/practice/LoiVietAI.jsx";
import NhanXetTCF from "./screens/exam/NhanXetTCF.jsx";
import { supabase } from "./storageShim.js";
import { Lock, Zap } from "lucide-react";
import { anhMacDinh } from "./shared/anhMacDinh.js";
import { choTrong } from "./shared/choTrong.jsx";
import OTraLoi from "./screens/practice/OTraLoi.jsx";
import NgheMotLan from "./screens/practice/NgheMotLan.jsx";
import { LuyenTheoCap, ChiTietKyNho, MeoKyNho, ManKhoaThuTu, capDelfDaXem } from "./screens/practice/LuyenTheoCap.jsx";
import ChonKyThi from "./screens/practice/ChonKyThi.jsx";
import ThanhTuu from "./screens/practice/ThanhTuu.jsx";
import { canVietLai, trangThaiVietLai } from "./shared/vietLai.js";
import { docBaiChoVietLai } from "./shared/chamPeAI.js";
import NutGoiY from "./screens/practice/NutGoiY.jsx";
import { API_GOI_Y } from "./shared/goiYDuLieu.js";
import { CAP_DO, CAP_TCF, capMacDinh, duongKyLon, timKyNho, kyNhoCuaBai, khoaThuTu, gopDiemNoi, baiTiepTheo, NGUONG_F } from "./shared/tienTrinhLuyenTap.js";

/* ============================================================
   PRACTICE HUB v3 — Tự luyện tập
   Dùng CHUNG Builder với phần Giao bài : trộn QCM / điền từ /
   chia động từ / tự luận, audio sticky, bài đọc split-screen,
   Import DOCX, giới hạn thời gian. Chấm ngay + lưu lịch sử.
   Kho đề: bảng `exercises` + `questions`, store='practice'
   Lịch sử cá nhân: từ 06/12 đọc bảng luyen_tap_luot (docTienDo), vẫn ghi blob "mcf-ph-<name>" làm nhánh lùi
============================================================ */

/* `skill` là GIÁ TRỊ LƯU trong database — ex.skill và ex.skills mang đúng
   chuỗi này, và mọi phép lọc, khớp danh mục, chọn kỹ năng trong Builder đều so
   sánh với nó. Tuyệt đối không dịch: đổi nó là mọi bài tập hiện có mất phân
   loại, và bài tạo trên máy tiếng Việt không khớp bài tạo trên máy tiếng Pháp.

   `key` chỉ dùng để tra nhãn hiển thị: t(`skill.${key}`) cho tiêu đề thẻ và
   t(`skill.${key}_sub`) cho phụ đề. Trường `vi` cũ đặt tên sai — nó chứa phụ
   đề tiếng Pháp chứ không phải bản dịch — nên đã bỏ. */
/* `tuoi`: màu tươi CHỈ cho vòng tròn biểu tượng ở lưới thẻ (biểu tượng trắng).
   `color` giữ tông đậm vì còn làm màu chữ/viền ở màn trong, cần đủ tương phản.
   `dai`, `dam`: dải đầu bài và ô đã chọn ở màn làm bài, đủ đậm cho chữ trắng nhỏ. */
const CATS = [
  { skill: "Écoute", key: "listening", Icon: Headphones, color: "#41608F", pastel: "#EAEFF7", tuoi: "linear-gradient(135deg,#60A5FA,#2563EB)", dai: "linear-gradient(135deg,#2563EB,#1E40AF)", dam: "#1D4ED8" },
  { skill: "Lecture", key: "reading", Icon: BookOpen, color: "#327654", pastel: "#E7F3EC", tuoi: "linear-gradient(135deg,#34D399,#059669)", dai: "linear-gradient(135deg,#047857,#065F46)", dam: "#047857" },
  { skill: "Production écrite", key: "writing", Icon: PenLine, color: "#9B3D66", pastel: "#F8EAF0", tuoi: "linear-gradient(135deg,#FB7185,#E11D48)", dai: "linear-gradient(135deg,#E11D48,#9F1239)", dam: "#BE123C" },
  { skill: "Grammaire", key: "grammar", Icon: Puzzle, color: "#5B4B9E", pastel: "#EFECF9", tuoi: "linear-gradient(135deg,#A78BFA,#7C3AED)", dai: "linear-gradient(135deg,#7C3AED,#5B21B6)", dam: "#6D28D9" },
  { skill: "Vocabulaire", key: "vocab", Icon: BookA, color: "#8F5E22", pastel: "#F7EFE3", tuoi: "linear-gradient(135deg,#FBBF24,#F97316)", dai: "linear-gradient(135deg,#C2410C,#9A3412)", dam: "#C2410C" },
  { skill: "__autres__", key: "others", Icon: Shapes, color: "#626A85", pastel: "#EFF0F3", tuoi: "linear-gradient(135deg,#22D3EE,#0891B2)", dai: "linear-gradient(135deg,#0E7490,#155E75)", dam: "#0E7490" },
];
/* Bài nói không nằm trong sáu danh mục của Thư viện nên có màu riêng ở màn làm bài. */
/* Bài luyện Viết TCF (16/11, lô 52): chấm bằng cham-tcf (tiêu chí TCF), không bằng thang DELF. */
const LA_VIET_TCF = (ex) => !!ex && ["TCF", "TCF_TP"].includes(ex.level) && String(ex.kyNang ?? "").startsWith("TCF-PE");
const MAU_NOI = { dai: "linear-gradient(135deg,#7C3AED,#5B21B6)", dam: "#6D28D9", Icon: Mic };
const MAIN_SKILLS = CATS.filter((c) => !c.skill.startsWith("__")).map((c) => c.skill);
const inCat = (ex, sk) => sk === "__autres__"
  ? exSkills(ex).every((s) => !MAIN_SKILLS.includes(s))
  : exSkills(ex).includes(sk);
const catOf = (ex) => MAIN_SKILLS.find((sk) => exSkills(ex).includes(sk)) || "__autres__";

function PracticeHubInner({ role = "eleve", name = "", accounts = [], onRequireLogin }) {
  /* Khách xem được thư viện nhưng không làm được bài. Chặn đặt ở HÀNH ĐỘNG
     chứ không ở đường vào: người vãng lai thấy có gì rồi mới quyết định lập
     tài khoản, thay vì bị đá về trang đăng nhập ngay từ đầu. */
  const isGuest = role === "guest";
  const requireLogin = () => { onRequireLogin?.(); };
  const t = useT();
  const [topTab, setTopTab] = useState("bib");      // "bib" | "de" | "suivi" (prof)
  /* 13/10: bài thi thử nằm ở kho RIÊNG (store 'exam', migration 140), không
     hiện trong thư viện luyện tập. Giáo viên soạn/sửa chúng ở tab « Bài thi thử ». */
  const kho = role === "prof" && topTab === "de" ? "exam" : "practice";
  const [suivi, setSuivi] = useState(null);          // null = en cours de chargement
  const [suiviOpen, setSuiviOpen] = useState(null);  // ligne dépliée
  const [matModal, setMatModal] = useState(null);    // {exId, kind: "vocab"|"expl"|"corrige"}
  /* 19/12: Esc đóng cửa sổ « Từ vựng / Giải thích và mẹo / Đề và đáp án ». */
  useEffect(() => {
    if (!matModal) return undefined;
    const khiPhim = (e) => { if (e.key === "Escape") setMatModal(null); };
    window.addEventListener("keydown", khiPhim);
    return () => window.removeEventListener("keydown", khiPhim);
  }, [matModal]);
  const [trainMenu, setTrainMenu] = useState(null);  // id thẻ đang mở dropdown → nâng z-index
  const teacher = role === "prof";
  const [exercises, setExercises] = useState([]);
  const [cats, setCats] = useState([]);
  const [folders, setFolders] = useState([]);    // dossiers par compétence [{id,name,cat}]
  const [folderPopup, setFolderPopup] = useState(false);
  const [renameFolder, setRenameFolder] = useState(null); // {id, name}
  const [deleteFolder, setDeleteFolder] = useState(null); // {id, name}
  const [toast, setToast] = useState(null);
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3200); };
  const [newFolder, setNewFolder] = useState("");
  const [moveEx, setMoveEx] = useState(null);    // exercice đang được "Déplacer vers…"          // danh mục con của "Autres"
  const [catPopup, setCatPopup] = useState(false);
  const [newCat, setNewCat] = useState("");
  const [hist, setHist] = useState({});
  /* Chặng 3 (06/12): lượt máy chấm gần đây + độ khó chung của bài, chỉ để chọn « Bài tiếp theo » (không hiện số). */
  const [doKhoDL, setDoKhoDL] = useState({ luot: [], doKho: {} });
  // Quyền truy cập bài trả phí + tài khoản nhận tiền của giáo viên.
  const [access, setAccess] = useState([]);
  const [payCfg, setPayCfg] = useState(null);
  const [payFor, setPayFor] = useState(null);
  /* XP (migration 101): số dư đọc từ máy chủ; `doiXp` = bài đang hỏi xác nhận đổi. */
  const [xp, setXp] = useState(null);
  const [doiXp, setDoiXp] = useState(null);
  useEffect(() => { if (role === "eleve") docXp().then(setXp); }, [role]);
  /* Cờ "mở toàn quyền" của chính học sinh đang đăng nhập. RLS trong 003 cho
     mỗi người đọc đúng dòng hồ sơ của mình, nên client hỏi được mà không thấy
     hồ sơ người khác — và không tự bật lên được, vì chỉ giáo viên có quyền
     ghi. Bảng chưa tồn tại thì lỗi bị nuốt và cờ ở lại false, tức khoá vẫn
     hoạt động như cũ. */
  /* Gói VIP (06/10, migration 118): `vip_den` còn hạn thì mở như toàn quyền.
     Máy chủ (can_open_exercise) mới là hàng rào thật; cờ ở đây chỉ quyết định
     vẽ ổ khoá hay không. */
  const [toanQuyen, setToanQuyen] = useState(false);
  const [vipDen, setVipDen] = useState(null);
  const fullAccess = toanQuyen || vipConHan(vipDen);
  /* Luyện theo trình độ (01/11): học sinh và khách vào cây trình độ, giáo viên giữ màn cũ.
     « Thư viện bài » là bài bổ sung, tách hẳn khỏi cây: học sinh chỉ thấy bài không thuộc cây. */
  const [capHoSo, setCapHoSo] = useState(null);
  /* 19/12: kỳ thi, trình độ, cách học nằm trên URL (?exam=delf&level=A1&mode=ky-nang) để quay ra từ một
     kỹ năng, một bài hay một trang khác vẫn về đúng chỗ. Vào từ menu (URL trống) thì vẫn ở cửa chọn. */
  const [thamSo, datThamSo] = useSearchParams();
  const capUrl = thamSo.get("level");
  const [capChon, setCapChon] = useState(() => { if (CAP_DO.includes(capUrl) || capUrl === CAP_TCF) return capUrl; try { return localStorage.getItem("mcf-luyen-cap"); } catch { return null; } });
  const [thuVien, setThuVien] = useState(false);
  /* 16/11 (chủ dự án): mới vào Luyện thi chỉ thấy hai ô DELF · DALF và TCF; chọn rồi mới vào cây.
     Không nhớ qua lần vào sau: mỗi lần mở mục Luyện thi lại bắt đầu ở cửa chọn. */
  const [kyThi, setKyThi] = useState(() => (role !== "prof" && ["delf", "tcf"].includes(thamSo.get("exam")) ? thamSo.get("exam") : null));
  const [onKyNang, setOnKyNang] = useState(() => thamSo.get("mode") === "ky-nang");
  const oCuaChon = !teacher && !kyThi;
  const chonKyThi = (k) => { setKyThi(k); doiCap(k === "tcf" ? CAP_TCF : capDelfDaXem(capHoSo)); };
  const [canhBaoLt, setCanhBaoLt] = useState(null);
  const doiCap = (c) => { setCapChon(c); setCanhBaoLt(null); try { localStorage.setItem("mcf-luyen-cap", c); } catch { /* bỏ qua */ } };
  const biKhoa = useCallback((ex) => !teacher && !fullAccess && isPremium(ex) && !hasAccess(access, name, ex.id), [teacher, fullAccess, access, name]);
  /* Thứ tự của cây áp cho cả Thư viện và mọi đường mở thẳng. Giáo viên không bị chặn. */
  const khoaBai = (ex) => (teacher ? null : khoaThuTu(ex, exercises, hist, biKhoa, fullAccess));
  const baiThuVien = useMemo(() => (teacher ? exercises : exercises.filter((e) => !kyNhoCuaBai(e))), [teacher, exercises]);
  const napHoSo = () => supabase.from("profiles").select("has_premium_access, vip_den, level").limit(1).maybeSingle()
    .then(({ data }) => { setToanQuyen(!!data?.has_premium_access); setVipDen(data?.vip_den ?? null); setCapHoSo(data?.level === "Débutant" ? "A1" : data?.level ?? null); })
    .catch(() => {});
  useEffect(() => { napHoSo(); }, [name]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadAccess().then(setAccess);
    load(PAYMENT_KEY, null).then(setPayCfg);
  }, []);
  const [loaded, setLoaded] = useState(false);
  /* Ô tìm kiếm ở thanh trên mở thẳng một bài qua state `moBai` (25/09). */
  const viTri = useLocation();
  const [view, setView] = useState(() => (viTri.state?.moBai ? { page: "quiz", exId: viTri.state.moBai, tuTimKiem: true } : { page: "home" }));
  useEffect(() => {
    if (viTri.state?.moBai) setView({ page: "quiz", exId: viTri.state.moBai, tuTimKiem: true });
  }, [viTri.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const [draft, setDraft] = useState(null);
  /* 22/12 (Phần 4): kế hoạch ôn 7 ngày ở trang Kết quả thi trỏ thẳng tới một kỹ năng nhỏ bằng ?ky=<mã>
     (vd. B1-CO-2). Mở đúng kỳ thi, trình độ, rồi trang kỹ năng nhỏ; gỡ tham số để quay ra không mở lại. */
  useEffect(() => {
    const ma = thamSo.get("ky");
    if (!ma || teacher) return;
    const f = timKyNho(ma);
    const p = new URLSearchParams(thamSo); p.delete("ky"); datThamSo(p, { replace: true });
    if (!f) return;
    setKyThi(f.cap === CAP_TCF ? "tcf" : "delf");
    doiCap(f.cap);
    setView({ page: "kyNho", ma });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* Mở bài từ kho nhẹ (10/12): tải đủ câu hỏi của bài rồi thay vào danh sách. `loiTaiCau` = id bài lỗi mạng. */
  const [loiTaiCau, setLoiTaiCau] = useState(null);
  const exMoNhe = view.page === "quiz" ? exercises.find((e) => e.id === view.exId && e.__nhe) : null;
  useEffect(() => {
    if (!exMoNhe) return undefined;
    let con = true;
    setLoiTaiCau(null);
    taiCauHoiBai(exMoNhe.id).then((qs) => {
      if (!con) return;
      if (qs === null) { setLoiTaiCau(exMoNhe.id); return; }
      setExercises((ds) => ds.map((e) => (e.id === exMoNhe.id ? { ...e, questions: qs, __nhe: undefined } : e)));
    });
    return () => { con = false; };
  }, [exMoNhe?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    (async () => {
      /* Không còn bước chuẩn hoá thủ công: `exerciseFromRow` đã bảo đảm
         questions luôn là mảng, còn title/level có DEFAULT NOT NULL trong
         lược đồ (migration 010). Bài hỏng không lọt tới đây được nữa. */
      /* 10/12: bốn lần đọc chạy SONG SONG (trước đây nối đuôi nhau, màn « Luyện thi » chờ lâu). */
      const [kho, rawCats, rawFolders, tienDo] = await Promise.all([
        teacher ? loadPractice() : loadPracticeNhe(), load("mcf-custom-cats", []), load("mcf-folders", []),
        /* 06/12: đọc bảng luyen_tap_luot qua RPC, blob chỉ là nhánh lùi (shared/tienDoLuyenTap.js). */
        name ? docTienDo({ name }) : null,
      ]);
      setExercises(kho);
      setCats(Array.isArray(rawCats) ? rawCats.filter((c) => typeof c === "string" && c.trim()) : []);
      setFolders(Array.isArray(rawFolders) ? rawFolders : []);
      if (name) setHist(tienDo);
      if (role === "eleve" && name) docDoKho().then(setDoKhoDL);
      setLoaded(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 📊 Suivi des élèves (prof) : lit l'historique d'entraînement de chaque élève
  /* 06/12: đọc bảng luyen_tap_luot theo ID tài khoản (RPC tien_do_luyen_tap, máy chủ kiểm
     is_teacher()), như trang chi tiết học sinh. Blob theo TÊN chỉ còn cho người được mời chưa
     đăng ký (không có id) và làm nhánh lùi khi RPC hỏng (docTienDo tự lùi). */
  const loadSuivi = async () => {
    setSuivi(null);
    const rows = [];
    await Promise.all(accounts.map(async (a) => {
      const ph = a.id ? await docTienDo({ name: a.name, userId: a.id }) : await load(`mcf-ph-${a.name}`, {}, false);
      if (ph && typeof ph === "object")
        Object.entries(ph).forEach(([exId, r]) => {
          if (r && r.max) rows.push({ id: a.name + "__" + exId, student: a.name, exId,
            best: r.best ?? 0, max: r.max, tries: r.tries ?? 1, at: r.at ?? 0 });
        });
    }));
    rows.sort((x, y) => y.at - x.at);
    setSuivi(rows);
  };
  const lanDauKho = useRef(true);
  useEffect(() => {
    if (lanDauKho.current) { lanDauKho.current = false; return; }
    loadExercises(kho).then(setExercises);
  }, [kho]);
  useEffect(() => {
    if (teacher && topTab === "suivi") loadSuivi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topTab]);

  /* Trước đây là `persist(mảng-mới)`: ghi lại cả 37 bài chỉ để xoá một bài.
     Giờ xoá đúng một dòng, và lỗi được BÁO ra thay vì im lặng — trước kia
     `save` trả false thì giao diện vẫn hiện như đã xoá xong. */
  const removeEx = async (id) => {
    const r = await deleteExercise(id);
    if (!r.ok) { alert("❌ Échec de la suppression."); return; }
    setExercises((prev) => prev.filter((e) => e.id !== id));
  };
  // 📋 Dupliquer : deep copy + regenerate toàn bộ ID (bài + câu hỏi)
  const duplicate = async (ex) => {
    const copy = typeof structuredClone === "function" ? structuredClone(ex) : JSON.parse(JSON.stringify(ex));
    copy.id = uid();
    copy.createdAt = Date.now();
    copy.title = (ex.title || "Exercice") + " (Copie)";
    copy.assignedTo = null; copy.deadline = "";
    copy.questions = (copy.questions || []).map((q) => ({ ...q, id: uid() }));
    /* Không cần đọc lại cả kho trước khi thêm: chèn một dòng không đụng gì tới
       các bài khác. Bước `load` cũ tồn tại chỉ để khỏi đè mất bài người khác
       vừa tạo — với bảng thì chuyện đó không xảy ra được. */
    const r = await saveExercise(copy, kho);
    if (!r.ok) { alert("❌ Échec de la duplication."); return; }
    setExercises((prev) => [...prev, copy]);
  };
  const saveHist = async (exId, score, max) => {
    const prev = hist[exId] || { best: -1, tries: 0 };
    const next = { ...hist, [exId]: { best: Math.max(prev.best, score), max, tries: prev.tries + 1, at: Date.now() } };
    setHist(next); if (name) await save(`mcf-ph-${name}`, next, false);
    /* Lượt vừa nộp chưa có trong dữ liệu đã đọc: thêm tại chỗ (bài ghi âm có phần AI chấm thì không tính). */
    const exVua = exercises.find((e) => e.id === exId);
    if (max > 0 && exVua && !exVua.ghiAm) setDoKhoDL((d) => ({ ...d, luot: [{ ex: exId, kn: exVua.kyNang ?? null, tl: score / max, luc: new Date().toISOString() }, ...d.luot] }));
    /* Máy chủ vừa chấm lượt này — trigger có thể đã cộng XP. Đọc lại số dư. */
    if (role === "eleve") { docXp().then((v) => v !== null && setXp(v)); baoXpDoi(); }
  };

  const addFolder = async (cat) => {
    const n = newFolder.trim(); if (!n) return;
    const next = [...folders, { id: uid(), name: n, cat }];
    setFolders(next); await save("mcf-folders", next);
    setNewFolder(""); setFolderPopup(false);
  };
  const doRenameFolder = async () => {
    const n = (renameFolder?.name || "").trim();
    if (!n) return;
    const next = folders.map((f) => (f.id === renameFolder.id ? { ...f, name: n } : f));
    setFolders(next); await save("mcf-folders", next);
    setRenameFolder(null); showToast("✅ Dossier renommé !");
  };

  /* Suppression SÛRE : 1) libérer les exercices (folderId -> null)  2) supprimer le dossier */
  const doDeleteFolder = async () => {
    const id = deleteFolder.id;
    const r = await clearFolder(id);
    if (!r.ok) { alert(tr("❌ Không chuyển được các bài tập ra khỏi thư mục.", "❌ Échec — les exercices n'ont pas pu être libérés.", "❌ Failed: the exercises couldn't be released.")); return; }
    setExercises((prev) => prev.map((e) => (e.folderId === id ? { ...e, folderId: undefined } : e)));
    const next = folders.filter((f) => f.id !== id);
    setFolders(next); await save("mcf-folders", next);
    setDeleteFolder(null); showToast("✅ Dossier supprimé — les exercices ont été conservés.");
  };

  /* Webhook SePay vừa ghi quyền — nạp lại HAI thứ, không phải một.
   *
   * Bản cũ chỉ gọi `loadAccess()`, và thế là ĐỦ hồi ổ khoá còn thuần giao
   * diện. Từ migration 019 thì không: RLS giấu luôn câu hỏi của bài chưa mua,
   * nên lúc tải trang `ex.questions` về rỗng. Nạp lại mỗi bảng quyền thì thẻ
   * khoá VẪN hiện, vì điều kiện của nó là "bài trả phí mà không có câu nào" —
   * và số câu vẫn đang là 0.
   *
   * Triệu chứng đúng như được báo: trả tiền xong, thấy dấu tích xanh, rồi vẫn
   * bị khoá cho tới khi tự tải lại trang.
   *
   * `loadPractice()` là lúc server mới chịu trả câu hỏi về, vì RLS giờ đã thấy
   * dòng quyền của em đó. */
  const sauKhiMoKhoa = async () => {
    napHoSo();
    window.dispatchEvent(new Event("fracile:vip-doi"));   // huy hiệu VIP ở ảnh đại diện
    const [acc, kho] = await Promise.all([loadAccess(), teacher ? loadPractice() : loadPracticeNhe({ moi: true })]);
    setAccess(acc);
    setExercises(kho);
  };

  const moveTo = async (exId, folderId) => {
    /* Chỉ sửa `meta`, không chạm tới câu hỏi — xem patchExerciseMeta. */
    const r = await patchExerciseMeta(exId, { folderId: folderId || undefined });
    if (!r.ok) { alert("❌ Échec du déplacement."); return; }
    setExercises((prev) => prev.map((e) => (e.id === exId ? { ...e, folderId: folderId || undefined } : e)));
    setMoveEx(null);
  };

  const addCat = async () => {
    const n = newCat.trim();
    if (!n || cats.includes(n)) return;
    const next = [...cats, n];
    setCats(next); await save("mcf-custom-cats", next);
    setNewCat(""); setCatPopup(false);
  };

  const blank = () => ({ id: uid(), title: "", level: "B1", skill: "Grammaire", skills: ["Grammaire"], consigne: "", usageType: "practice", deadline: "", audioUrl: "", readingText: "", imageUrl: "", timeLimit: "", targeted: false, assignedClasses: [], assignedExtra: [], assignedTo: null, createdAt: Date.now(), questions: [] });

  /* Ghi kỳ thi, trình độ, cách học lên URL (replace, không thêm lịch sử). */
  const capHienTai = kyThi ? capMacDinh(capChon, capHoSo, exercises, hist) : null;
  useEffect(() => {
    if (teacher) return;
    const p = new URLSearchParams(thamSo);
    const dat = (k, v) => (v ? p.set(k, v) : p.delete(k));
    p.delete("ky");
    dat("exam", kyThi); dat("level", capHienTai); dat("mode", kyThi && onKyNang ? "ky-nang" : null);
    if (p.toString() !== thamSo.toString()) datThamSo(p, { replace: true });
  }, [teacher, kyThi, capHienTai, onKyNang]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Vị trí cuộn (19/12): chỉ <main> cuộn (AppLayout). Nhớ theo trang (cây, một kỹ năng nhỏ) trong
     sessionStorage, khôi phục khi quay về. Bài, giáo trình tải dữ liệu sau nên thử lại tới khi đủ cao. */
  const khoaCuon = teacher ? null : view.page === "home" ? "home" : view.page === "kyNho" ? `kyNho:${view.ma}` : null;
  const khoaCuonRef = useRef(khoaCuon);
  khoaCuonRef.current = khoaCuon;
  useEffect(() => {
    const el = khungCuon();
    const dich = el === document.scrollingElement ? window : el;
    if (!el || teacher) return undefined;
    let cho = 0;
    const nghe = () => {
      if (cho) return;
      cho = requestAnimationFrame(() => {
        cho = 0;
        const k = khoaCuonRef.current;
        if (!k) return;
        try { const m = JSON.parse(sessionStorage.getItem("mcf-lt-cuon") || "{}"); m[k] = el.scrollTop; sessionStorage.setItem("mcf-lt-cuon", JSON.stringify(m)); } catch { /* bỏ qua */ }
      });
    };
    dich.addEventListener("scroll", nghe, { passive: true });
    return () => { dich.removeEventListener("scroll", nghe); if (cho) cancelAnimationFrame(cho); };
  }, [teacher]);
  const lanDauCuon = useRef(true);
  useEffect(() => {
    const dau = lanDauCuon.current;
    lanDauCuon.current = false;
    const el = khungCuon();
    if (!el || !khoaCuon) return undefined;
    if (dau && !thamSo.get("exam")) return undefined;
    let y = 0;
    try { y = JSON.parse(sessionStorage.getItem("mcf-lt-cuon") || "{}")[khoaCuon] || 0; } catch { /* bỏ qua */ }
    if (y <= 0) return undefined;
    let lan = 0;
    const id = setInterval(() => {
      lan += 1;
      if (el.scrollHeight - el.clientHeight >= y - 2 || lan > 40) { el.scrollTop = y; clearInterval(id); }
    }, 75);
    return () => clearInterval(id);
  }, [khoaCuon]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded) return <p style={{ color: C.soft, textAlign: "center" }}>Chargement…</p>;

  if (view.page === "builder") {
    return <Builder draft={draft} setDraft={setDraft} accounts={[]}
      publish={async () => {
        if ((draft.usageType || "practice") === "assignment") {
          /* Chuyển sang danh sách Devoir. Trước đây phải GHI HAI KHO — thêm vào
             blob này, gỡ khỏi blob kia — và hỏng giữa chừng thì bài nằm ở cả
             hai nơi hoặc biến mất khỏi cả hai. Giờ chỉ là cột `store` đổi giá
             trị trong đúng một dòng: một lệnh ghi, không có trạng thái lửng. */
          const r = await saveExercise({ ...draft, folderId: undefined }, "assignment");
          if (!r.ok) { alert(`${t("builder.save_failed")}

${r.error?.message ?? ""}`); return; }
          setExercises((prev) => prev.filter((e) => e.id !== draft.id));
          setView({ page: "home" }); return;
        }
        const r = await saveExercise(draft, kho);
        if (!r.ok) { alert(`${t("builder.save_failed")}

${r.error?.message ?? ""}`); return; }
        const others = exercises.filter((e) => e.id !== draft.id);
        setExercises([...others, draft].sort((a, b) => a.createdAt - b.createdAt));
        setView(draft.customCat ? { page: "category", cat: "__autres__", folder: draft.customCat } : { page: "category", cat: catOf(draft) });
      }}
      cancel={() => setView({ page: "home" })} />;
  }

  if (view.page === "quiz") {
    const ex = exercises.find((e) => e.id === view.exId);
    const back = () => setView(view.giaoTrinh || view.tuTimKiem ? { page: "home" } : view.kyNho ? { page: "kyNho", ma: view.kyNho } : { page: "category", cat: view.cat, folder: view.folder, niveau: view.niveau });
    /* Bài mở từ ô tìm kiếm có thể không nằm trong kho luyện tập (giáo viên tìm
       thấy cả bài giao). Nói thẳng thay vì dựng một màn làm bài rỗng. */
    if (!ex) {
      return (
        <div style={{ ...S.card, textAlign: "center" }}>
          <p style={{ color: C.soft, marginTop: 0 }}>{tr("Bài này không nằm trong kho luyện tập.", "Cet exercice n'est pas dans la bibliothèque d'entraînement.", "This exercise isn't in the practice library.")}</p>
          <button style={S.btn(false)} onClick={() => setView({ page: "home" })}>← {t("back")}</button>
        </div>
      );
    }

    /* Chờ có lịch sử rồi mới xét thứ tự: chưa có thì bài đã làm cũng bị tính là chưa làm. */
    if (!teacher && !loaded) return null;
    /* Bài mở từ Giáo trình A1 (08/12) đã qua luật của giáo trình (tienTrinhGiaoTrinh.js); thứ tự cây kỹ năng không áp. */
    const khoa = view.giaoTrinh ? null : khoaBai(ex);
    if (khoa) {
      return (
        <>
          {payFor && <PaymentModal ex={payFor} student={name} config={payCfg} onClose={() => setPayFor(null)} onUnlocked={sauKhiMoKhoa} />}
          <ManKhoaThuTu khoa={khoa} onDi={() => setView({ page: "kyNho", ma: khoa.kn.ma })} onBack={back} laVip={fullAccess}
            onMuaVip={() => { if (isGuest) return requireLogin(); setPayFor(goiVip(t("vip.pay_title"))); }} giaVip={fmtPrice(VIP.gia)} />
        </>
      );
    }

    /* Tường phí, phía giao diện.
     *
     * Điều kiện KHÔNG phải `canOpen(...)`. Nó là "bài trả phí mà server không
     * gửi câu hỏi nào về" — tức chính RLS ở migration 019 đã chặn.
     *
     * Vì sao hỏi dữ liệu thay vì hỏi biến JS: server là bên duy nhất có thẩm
     * quyền. Nếu client tự tính ra "được mở" mà RLS nghĩ khác, học sinh sẽ thấy
     * một bài trống trơn không lời giải thích — đúng cái lỗi "trang trắng".
     * Đọc theo dữ liệu thật thì hai bên không thể nói khác nhau.
     *
     * Giáo viên và học sinh có quyền vẫn nhận đủ câu hỏi, nên không rơi vào
     * nhánh này. */
    /* Kho nhẹ: chờ tải đủ câu của bài (tường phí xét được cả trước đó: RLS giấu luôn mã câu). */
    if (ex.__nhe && (ex.questions?.length ?? 0) > 0) {
      return loiTaiCau === ex.id ? (
        <div style={{ ...S.card, textAlign: "center" }}>
          <p style={{ color: C.soft, marginTop: 0 }}>{tr("Chưa tải được câu hỏi của bài. Kiểm tra mạng rồi thử lại.", "Impossible de charger les questions. Vérifiez la connexion.", "Couldn't load the questions. Check your connection.")}</p>
          <button style={S.btn(false)} onClick={back}>← {t("back")}</button>
        </div>
      ) : <p style={{ color: C.soft, textAlign: "center" }}>{t("loading")}</p>;
    }
    const bịKhoá = ex && isPremium(ex) && (ex.questions?.length ?? 0) === 0;
    if (bịKhoá) {
      return <PremiumLockCard ex={ex} onBack={back} onBuy={() => setPayFor(ex)}
        price={ex.price ? fmtPrice(ex.price) : ""} />;
    }

    /* key: sang bài tiếp theo phải dựng màn làm bài mới, không mang theo đáp án, điểm của bài trước. */
    /* Bài mở từ Giáo trình (19/12): bài tập kế tiếp trong cùng bài học, hết thì sang phần sau của chủ đề. */
    const dsGt = view.giaoTrinh ? view.dsGt || [] : [];
    const sauGt = view.giaoTrinh ? exercises.find((e) => e.id === dsGt[dsGt.indexOf(ex.id) + 1]) : null;
    const tiepGt = view.giaoTrinh && !teacher ? (sauGt
      ? { title: sauGt.title, mo: () => { setView({ ...view, exId: sauGt.id }); khungCuon().scrollTo(0, 0); } }
      : { title: tr("Phần tiếp theo của giáo trình", "Partie suivante du parcours", "Next part of the course"), mo: () => { diTiepGiaoTrinh(view.giaoTrinh); setView({ page: "home" }); } }) : null;
    const tiep = teacher || view.giaoTrinh ? null : baiTiepTheo(ex, exercises, hist, biKhoa, fullAccess, { kyVuot: kyDangVuot(doKhoDL.luot, kyCuaLuot), doKho: doKhoDL.doKho });
    return (
      <>
        {payFor && <PaymentModal ex={payFor} student={name} config={payCfg} onClose={() => setPayFor(null)} onUnlocked={sauKhiMoKhoa} />}
        <PracticeWorkspace key={ex.id} ex={ex} back={back} toanMan={!teacher} soTu={role === "eleve" && !!name} kyNho={view.kyNho || kyNhoCuaBai(ex)}
          onFinish={(score, max) => saveHist(ex.id, score, max)}
          onMuaVip={fullAccess ? null : () => setPayFor(goiVip(t("vip.pay_title")))}
          baiTiep={tiepGt || (tiep && { title: tiep.title, mo: () => { setView({ page: "quiz", kyNho: kyNhoCuaBai(tiep), exId: tiep.id }); window.scrollTo(0, 0); } })} />
      </>
    );
  }

  const muaVip = () => { if (isGuest) return requireLogin(); setPayFor(goiVip(t("vip.pay_title"))); };

  /* Bấm một bước trên đường đi. Bước khoá không mở, nhưng nói rõ phải làm gì trước.
     VIP không bao giờ gặp bước khoá: duongKyLon trả "tuDo" thay cho "khoa". */
  const moKyNho = (o) => {
    if (o.buoc === "khoa") {
      const f = timKyNho(o.kn.ma);
      const dang = duongKyLon(f.cap, f.ky, exercises, hist, biKhoa).find((x) => x.buoc === "hienTai");
      phat("sai");
      setCanhBaoLt(tr(`Làm xong « ${dang?.kn.vi} » trước để mở bước này.`, `Terminez d'abord « ${dang?.kn.fr} » pour ouvrir cette étape.`, `Finish "${dang?.kn.en}" first to unlock this step.`));
      return;
    }
    phat("bam");
    setCanhBaoLt(null);
    setView({ page: "kyNho", ma: o.kn.ma });
  };

  /* -------- Một kỹ năng nhỏ trong cây trình độ -------- */
  if (view.page === "kyNho") {
    return (
      <div className="mx-auto max-w-6xl">
        {MatModal()}
        {payFor && <PaymentModal ex={payFor} student={name} config={payCfg}
          onClose={() => setPayFor(null)}
          onUnlocked={sauKhiMoKhoa} />}
        {doiXp && <DoiXpModal ex={doiXp} xp={xp} t={t}
          onClose={() => setDoiXp(null)}
          onBuy={() => { const e = doiXp; setDoiXp(null); setPayFor(e); }}
          onVip={() => { setDoiXp(null); setPayFor(goiVip(t("vip.pay_title"))); }}
          onDone={(soDu) => { setXp(soDu); setDoiXp(null); baoXpDoi(); sauKhiMoKhoa(); }} />}
        <ChiTietKyNho ma={view.ma} exercises={exercises} hist={hist} biKhoa={biKhoa} laVip={fullAccess} canhBao={canhBaoLt}
          onMuaVip={muaVip} giaVip={fmtPrice(VIP.gia)}
          onBack={() => { setCanhBaoLt(null); setView({ page: "home" }); }} onMoKyNho={moKyNho}
          onLam={(ex) => { if (isGuest) return requireLogin(); setView({ page: "quiz", kyNho: view.ma, exId: ex.id }); }}
          renderThe={(ex) => (
            <ExerciseCard ex={ex} premium={isPremium(ex)} locked={biKhoa(ex)} best={hist[ex.id]} t={t}
              typesLabel={[...new Set(ex.questions.map((q) => QTYPES[q.type]))].join(" + ")} folderLabel={null}
              onStart={() => { if (isGuest) return requireLogin(); setView({ page: "quiz", kyNho: view.ma, exId: ex.id }); }}
              onPickMaterial={(kind) => setMatModal({ exId: ex.id, kind })}
              onBuy={() => { if (isGuest) return requireLogin(); setPayFor(ex); }}
              onDoiXp={role === "eleve" ? () => setDoiXp(ex) : null}
              teacherActions={null} />
          )} />
      </div>
    );
  }

  /* -------- Sub-view "Autres" : thư mục danh mục con -------- */
  if (view.page === "autres") {
    const autresEx = baiThuVien.filter((e) => inCat(e, "__autres__"));
    const unclassified = autresEx.filter((e) => !e.customCat);
    // « Non classé » retiré : seuls les dossiers créés explicitement apparaissent ;
    // les exercices sans catégorie sont listés directement sous les dossiers.
    const folders = cats.map((c) => ({ name: c, count: autresEx.filter((e) => e.customCat === c).length })).filter((d) => teacher || d.count > 0);
    return (
      <div className="mx-auto max-w-5xl">
        {MatModal()}
        {payFor && <PaymentModal ex={payFor} student={name} config={payCfg}
          onClose={() => setPayFor(null)}
          onUnlocked={sauKhiMoKhoa} />}
        {doiXp && <DoiXpModal ex={doiXp} xp={xp} t={t}
          onClose={() => setDoiXp(null)}
          onBuy={() => { const e = doiXp; setDoiXp(null); setPayFor(e); }}
          onVip={() => { setDoiXp(null); setPayFor(goiVip(t("vip.pay_title"))); }}
          onDone={(soDu) => { setXp(soDu); setDoiXp(null); baoXpDoi(); sauKhiMoKhoa(); }} />}
        <button style={{ ...S.btn(false), marginBottom: 16 }} onClick={() => setView({ page: "home" })}><ChevronLeft size={16} /> {t("practice.back")}</button>
        {/* 26/10 (chủ dự án): làm lại cho bớt đơn điệu. Banner màu như các mục kỹ năng,
            thư mục là thẻ màu xoay vòng kèm tiến độ đã làm, bài lẻ dùng chung ExerciseCard. */}
        {(() => {
          const meta = CATS.find((c) => c.skill === "__autres__");
          const MAU = ["linear-gradient(135deg,#22D3EE,#0891B2)", "linear-gradient(135deg,#F472B6,#DB2777)", "linear-gradient(135deg,#A78BFA,#7C3AED)",
            "linear-gradient(135deg,#FBBF24,#EA580C)", "linear-gradient(135deg,#34D399,#059669)", "linear-gradient(135deg,#60A5FA,#2563EB)"];
          return (<>
            <div className="mcf-cau-vao relative mb-6 flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-3xl p-5 text-white shadow-[0_16px_40px_rgba(0,0,0,0.12)]" style={{ background: meta.tuoi }}>
              <span aria-hidden className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15" />
              <span aria-hidden className="absolute -bottom-16 right-24 h-32 w-32 rounded-full bg-white/10" />
              <h2 className="relative m-0 flex items-center gap-3 text-2xl font-extrabold tracking-tight">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/25"><meta.Icon size={24} /></span>
                <span>
                  {t(`skill.${meta.key}`)}
                  <span className="block text-xs font-bold text-white/80">{folders.length} {tr("chủ đề", "catégories", "topics")} · {autresEx.length} {tr("bài", "exercices", "exercises")}</span>
                </span>
              </h2>
            </div>

            {folders.length === 0 && !teacher ? (
              unclassified.length === 0 && (
                <div className="rounded-3xl border border-solid border-line bg-surface px-6 py-14 text-center">
                  <Shapes size={40} strokeWidth={1.5} className="text-soft" />
                  <p className="m-0 mt-3 text-lg font-extrabold text-ink">{tr("Chưa có bài nào trong mục này", "Aucun exercice dans cette section", "No exercises in this section")}</p>
                  <p className="m-0 mt-1 text-sm text-soft">{tr("Giáo viên chưa tạo mục nào. Quay lại sau nhé!", "Le professeur n'a pas encore créé de catégorie. Reviens bientôt !", "The teacher hasn't created a category yet. Come back soon!")}</p>
                </div>
              )
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {folders.map((f, i) => {
                  const daLam = autresEx.filter((e) => e.customCat === f.name && hist[e.id]).length;
                  return (
                    <button key={f.name} type="button" onClick={() => setView({ page: "category", cat: "__autres__", folder: f.name })}
                      className="group relative flex min-h-[150px] cursor-pointer flex-col overflow-hidden rounded-3xl border-0 p-5 text-left font-sans text-white shadow-[0_12px_28px_rgba(0,0,0,0.10)] transition-transform duration-200 ease-out hover:-translate-y-1 active:scale-[0.985]"
                      style={{ background: MAU[i % MAU.length] }}>
                      <span aria-hidden className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15" />
                      <Folder aria-hidden size={88} strokeWidth={1.25} className="absolute -bottom-4 -right-3 text-white/20" />
                      <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-white/25"><Folder size={22} /></span>
                      <span className="relative mt-auto pt-6 text-lg font-extrabold leading-tight">{f.label || f.name}</span>
                      <span className="relative mt-1 text-xs font-bold text-white/85">{f.count} {tr("bài", "exercices", "exercises")}{daLam > 0 ? ` · ${tr(`đã làm ${daLam}`, `${daLam} fait${daLam > 1 ? "s" : ""}`, `${daLam} done`)}` : ""}</span>
                      {f.count > 0 && (
                        <span className="relative mt-2 block h-1.5 overflow-hidden rounded-full bg-white/25">
                          <span className="block h-full w-full rounded-full bg-white transition-transform duration-500 ease-out" style={{ transform: `translateX(${(daLam / f.count) * 100 - 100}%)` }} />
                        </span>
                      )}
                    </button>
                  );
                })}
                {teacher && (
                  <button type="button" onClick={() => setCatPopup(true)}
                    className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-line bg-transparent font-sans text-primary">
                    <FolderPlus size={30} />
                    <span className="text-sm font-bold">+ Créer une catégorie</span>
                  </button>
                )}
              </div>
            )}

            {unclassified.length > 0 && (
              <div className="mt-8">
                <h3 className="m-0 mb-3 text-lg font-extrabold text-ink">{tr("Bài lẻ", "Exercices divers", "Other exercises")} <span className="text-sm font-bold text-soft">({unclassified.length})</span></h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {unclassified.map((ex) => {
                    const types = [...new Set(ex.questions.map((q) => QTYPES[q.type]))].join(" + ");
                    const locked = !teacher && !fullAccess && isPremium(ex) && !hasAccess(access, name, ex.id);
                    return (
                      <ExerciseCard key={ex.id} ex={ex} premium={isPremium(ex)} locked={locked} best={hist[ex.id]} typesLabel={types} folderLabel={null} t={t}
                        onStart={() => { if (isGuest) return requireLogin(); setView({ page: "quiz", cat: "__autres__", exId: ex.id }); }}
                        onPickMaterial={(kind) => setMatModal({ exId: ex.id, kind })}
                        onBuy={() => setPayFor(ex)}
                        onDoiXp={role === "eleve" ? () => setDoiXp(ex) : null}
                        teacherActions={!teacher ? null : [
                          { label: "Modifier", icon: <Pencil size={16} />, onClick: () => { const c = JSON.parse(JSON.stringify(ex)); if (!c.skills || !c.skills.length) c.skills = c.skill ? [c.skill] : []; if (c.consigne === undefined) c.consigne = ""; if (!c.usageType) c.usageType = "practice"; setDraft(c); setView({ page: "builder" }); } },
                          { label: "Dupliquer", icon: <Copy size={16} />, onClick: () => duplicate(ex) },
                          { label: "Supprimer", icon: <Trash2 size={16} />, danger: true, onClick: () => removeEx(ex.id) },
                        ]} />
                    );
                  })}
                </div>
              </div>
            )}
          </>);
        })()}

        {/* Popup tạo danh mục */}
        {catPopup && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,.45)", display: "grid", placeItems: "center", padding: 16, zIndex: 200 }}
            onClick={() => setCatPopup(false)}>
            <div className="mcf-card" style={{ ...S.card, width: "100%", maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ ...S.display, fontSize: 19, marginTop: 0 }}>🗂️ Nouvelle catégorie</h3>
              <input style={{ ...S.input }} value={newCat} autoFocus
                placeholder="ex. Traduction, Culture, Argot…"
                onChange={(e) => setNewCat(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCat()} />
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <button style={S.btn(true)} onClick={addCat}>Créer</button>
                <button style={S.btn(false)} onClick={() => setCatPopup(false)}>{tr("Huỷ", "Annuler", "Cancel")}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const Toast = toast ? (
    <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 300,
      background: "#1E9E6A", color: "#fff", padding: "12px 26px", borderRadius: 999,
      fontWeight: 700, fontSize: 14, boxShadow: "0 10px 30px rgba(17,24,39,.35)" }}>{toast}</div>
  ) : null;

  if (view.page === "category") {
    const meta = CATS.find((c) => c.skill === view.cat);
    let all = baiThuVien.filter((e) => inCat(e, view.cat));
    if (view.cat === "__autres__" && view.folder) {
      all = all.filter((e) => e.customCat === view.folder);
    }
    const NIVEAUX = Object.keys(LEVEL_COLORS); // A1 → C1, cùng nguồn với Builder
    // Tab par defaut : niveau du dernier exercice pratique dans cette categorie, sinon A1
    const defaultNiveau = (() => {
      const recent = all.filter((e) => hist[e.id]).sort((a, b) => (hist[b.id].at || 0) - (hist[a.id].at || 0))[0];
      if (recent) return recent.level;
      // Sinon : premier niveau qui contient réellement des exercices (évite un écran vide, ex. « Non classé »)
      const firstWith = NIVEAUX.find((lv) => all.some((e) => e.level === lv));
      return firstWith || "A1";
    })();
    const niveau = view.niveau || defaultNiveau;
    const catFolders = view.cat === "__autres__" ? [] : folders.filter((f) => f.cat === view.cat);
    const curFolder = view.folderId ? catFolders.find((f) => f.id === view.folderId) : null;
    // Dossier = TAG/FILTRE : par défaut on montre TOUT ; un dossier actif filtre la liste
    const inFolder = (e) => (view.folderId ? e.folderId === view.folderId : true);
    const folderName = (id) => catFolders.find((f) => f.id === id)?.name;
    const list = all.filter((e) => e.level === niveau && inFolder(e));
    return (
      <div className="mx-auto max-w-5xl">
        {MatModal()}
        {Toast}
        {/* Sau khi trả tiền: nạp lại CẢ quyền LẪN bài — xem sauKhiMoKhoa. */}
        {payFor && <PaymentModal ex={payFor} student={name} config={payCfg}
          onClose={() => setPayFor(null)}
          onUnlocked={sauKhiMoKhoa} />}
        {doiXp && <DoiXpModal ex={doiXp} xp={xp} t={t}
          onClose={() => setDoiXp(null)}
          onBuy={() => { const e = doiXp; setDoiXp(null); setPayFor(e); }}
          onVip={() => { setDoiXp(null); setPayFor(goiVip(t("vip.pay_title"))); }}
          onDone={(soDu) => { setXp(soDu); setDoiXp(null); baoXpDoi(); sauKhiMoKhoa(); }} />}
        <button style={{ ...S.btn(false), marginBottom: 16 }}
          onClick={() => setView(view.folder ? { page: "autres" } : { page: "home" })}><ChevronLeft size={16} /> {t("practice.back")}</button>

        {/* Dải tab chọn kỹ năng ở đây đã gỡ 25/09 theo yêu cầu chủ dự án —
            đổi kỹ năng bằng nút Quay lại về lưới thẻ. */}

        <div className="mcf-cau-vao relative mb-5 flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-3xl p-5 text-white shadow-[0_16px_40px_rgba(0,0,0,0.12)]" style={{ background: meta.tuoi || meta.color }}>
          <span aria-hidden className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15" />
          <h2 className="relative m-0 flex items-center gap-3 text-2xl font-extrabold tracking-tight">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/25"><meta.Icon size={24} /></span>
            <span>
              {view.folder ? view.folder : t(`skill.${meta.key}`)}
              <span className="block text-xs font-bold text-white/80">{niveau} · {list.length} {tr("bài", "exercices", "exercises")}</span>
            </span>
          </h2>
          {teacher && <button style={S.btn(true)} onClick={() => {
            const sk = view.cat === "__autres__" ? "Traduction" : view.cat;
            const d = { ...blank(), skill: sk, skills: [sk], level: niveau };
            if (view.folder) d.customCat = view.folder;
            setDraft(d); setView({ page: "builder" });
          }}><Plus size={16} /> {tr("Bài tập mới", "Nouvel exercice", "New exercise")}</button>}
        </div>

        {/* 📂 Dossiers = filtres (pills) */}
        {view.cat !== "__autres__" && (catFolders.length > 0 || teacher) && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }}>
            <button onClick={() => setView({ ...view, folderId: null })}
              style={{ padding: "8px 18px", borderRadius: 999, fontFamily: "inherit", fontWeight: 700, fontSize: 13,
                cursor: "pointer", border: `1.5px solid ${!view.folderId ? meta.color : C.line}`,
                background: !view.folderId ? `${meta.color}18` : "var(--mcf-surface)",
                color: !view.folderId ? meta.color : C.soft }}>
              Tous
            </button>
            {catFolders.map((f) => {
              const active = view.folderId === f.id;
              const n = all.filter((e) => e.folderId === f.id).length;
              return (
                <span key={f.id} style={{ display: "inline-flex", alignItems: "center", gap: 4,
                  padding: "6px 8px 6px 16px", borderRadius: 999,
                  border: `1.5px solid ${active ? meta.color : C.line}`,
                  background: active ? `${meta.color}18` : "var(--mcf-surface)" }}>
                  <button onClick={() => setView({ ...view, folderId: active ? null : f.id })}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, border: "none", background: "transparent",
                      cursor: "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: 13,
                      color: active ? meta.color : C.ink, padding: 0 }}>
                    <Folder size={14} color={meta.color} /> {f.name}
                    <span style={{ fontSize: 11, color: C.soft }}>({n})</span>
                  </button>
                  {teacher && (
                    <>
                      <button title="Renommer" onClick={() => setRenameFolder({ id: f.id, name: f.name })}
                        style={{ border: "none", background: "transparent", cursor: "pointer", padding: "2px 4px", color: C.soft, display: "flex" }}>
                        <Pencil size={13} />
                      </button>
                      <button title="Supprimer" onClick={() => setDeleteFolder(f)}
                        style={{ border: "none", background: "transparent", cursor: "pointer", padding: "2px 4px", color: "#DE4B4B", display: "flex" }}>
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </span>
              );
            })}
            {teacher && (
              <button onClick={() => { setNewFolder(""); setFolderPopup(true); }}
                style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 999,
                  border: `2px dashed ${C.line}`, background: "transparent", cursor: "pointer",
                  fontFamily: "inherit", fontWeight: 700, fontSize: 13, color: C.primary }}>
                <FolderPlus size={14} /> Créer un dossier
              </button>
            )}
          </div>
        )}

        {/* Tabs niveau A1 -> B2+ */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          {NIVEAUX.map((lv) => {
            const active = niveau === lv;
            const count = all.filter((e) => e.level === lv).length;
            return (
              <button key={lv} onClick={() => setView({ ...view, niveau: lv })}
                style={{ padding: "9px 20px", borderRadius: 999, fontWeight: 800, fontSize: 14, cursor: "pointer",
                  fontFamily: "inherit", border: active ? "none" : `1.5px solid ${C.line}`,
                  background: active ? "var(--mcf-primary)" : "var(--mcf-surface)",
                  color: active ? "#fff" : C.soft,
                  boxShadow: active ? "0 6px 16px rgba(30,58,138,.32)" : "none",
                  transition: "all .15s ease" }}>
                {lv}{count > 0 && <span style={{ marginLeft: 6, fontSize: 11.5, opacity: 0.75 }}>({count})</span>}
              </button>
            );
          })}
        </div>
        {renameFolder && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,.45)", display: "grid", placeItems: "center", padding: 16, zIndex: 200 }}
            onClick={() => setRenameFolder(null)}>
            <div className="mcf-card" style={{ ...S.card, width: "100%", maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ ...S.display, fontSize: 19, marginTop: 0 }}>✏️ Renommer le dossier</h3>
              <input style={{ ...S.input }} value={renameFolder.name} autoFocus
                onChange={(e) => setRenameFolder({ ...renameFolder, name: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && doRenameFolder()} />
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <button style={S.btn(true)} onClick={doRenameFolder}>{tr("Lưu", "Enregistrer", "Save")}</button>
                <button style={S.btn(false)} onClick={() => setRenameFolder(null)}>{tr("Huỷ", "Annuler", "Cancel")}</button>
              </div>
            </div>
          </div>
        )}

        {deleteFolder && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,.45)", display: "grid", placeItems: "center", padding: 16, zIndex: 200 }}
            onClick={() => setDeleteFolder(null)}>
            <div className="mcf-card" style={{ ...S.card, width: "100%", maxWidth: 440, borderTop: "4px solid #DE4B4B" }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ ...S.display, fontSize: 19, marginTop: 0 }}>{tr("🗑 Xoá «", "🗑 Supprimer «", "🗑 Delete «")} {deleteFolder.name} » ?</h3>
              <p style={{ fontSize: 14, lineHeight: 1.65 }}>
                {tr("Bạn chắc chắn muốn xoá thư mục này?", "Êtes-vous sûr de vouloir supprimer ce dossier ?", "Are you sure you want to delete this folder?")}<br />
                <strong>Les exercices à l'intérieur ne seront PAS supprimés</strong> — ils redeviendront simplement visibles sans dossier.
              </p>
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <button style={{ ...S.btn(true), background: "#DE4B4B" }} onClick={doDeleteFolder}>Oui, supprimer</button>
                <button style={S.btn(false)} onClick={() => setDeleteFolder(null)}>{tr("Huỷ", "Annuler", "Cancel")}</button>
              </div>
            </div>
          </div>
        )}

        {folderPopup && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,.45)", display: "grid", placeItems: "center", padding: 16, zIndex: 200 }}
            onClick={() => setFolderPopup(false)}>
            <div className="mcf-card" style={{ ...S.card, width: "100%", maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ ...S.display, fontSize: 19, marginTop: 0 }}>📂 Nouveau dossier — {t(`skill.${meta.key}`)}</h3>
              <input style={{ ...S.input }} value={newFolder} autoFocus
                placeholder="ex. Passé composé, DELF B1…"
                onChange={(e) => setNewFolder(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addFolder(view.cat)} />
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <button style={S.btn(true)} onClick={() => addFolder(view.cat)}>Créer</button>
                <button style={S.btn(false)} onClick={() => setFolderPopup(false)}>{tr("Huỷ", "Annuler", "Cancel")}</button>
              </div>
            </div>
          </div>
        )}

        {moveEx && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,.45)", display: "grid", placeItems: "center", padding: 16, zIndex: 200 }}
            onClick={() => setMoveEx(null)}>
            <div className="mcf-card" style={{ ...S.card, width: "100%", maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ ...S.display, fontSize: 19, marginTop: 0 }}>📂 Déplacer « {moveEx.title} » vers…</h3>
              <div style={{ display: "grid", gap: 8, marginTop: 4 }}>
                <button onClick={() => moveTo(moveEx.id, null)}
                  style={{ ...S.btn(false), justifyContent: "flex-start", textAlign: "left", opacity: !moveEx.folderId ? 0.5 : 1 }}>
                  🏠 Racine ({t(`skill.${meta.key}`)})
                </button>
                {catFolders.map((f) => (
                  <button key={f.id} onClick={() => moveTo(moveEx.id, f.id)}
                    style={{ ...S.btn(false), justifyContent: "flex-start", textAlign: "left", opacity: moveEx.folderId === f.id ? 0.5 : 1 }}>
                    📂 {f.name}
                  </button>
                ))}
                {catFolders.length === 0 && <span style={{ fontSize: 13, color: C.soft }}>{tr("Chưa có thư mục nào, hãy tạo một thư mục trước.", "Aucun dossier — créez-en un d'abord.", "No folders yet, create one first.")}</span>}
              </div>
              <button style={{ ...S.btn(false), marginTop: 14 }} onClick={() => setMoveEx(null)}>{tr("Huỷ", "Annuler", "Cancel")}</button>
            </div>
          </div>
        )}

        {list.length === 0 ? (
          <div className="flex w-full flex-col items-center justify-center rounded-3xl border border-solid border-line bg-surface px-6 py-16 text-center shadow-sm transition-colors duration-300 dark:shadow-none">
            <PackageOpen size={48} strokeWidth={1.5} className="mb-3 text-soft" />
            <p className="m-0 text-lg font-semibold text-ink">{t("practice.level_empty_title")}</p>
            <p className="m-0 mt-1 text-sm text-soft">{t("practice.level_empty_body")}</p>
          </div>
        ) : (
          /* Lưới thẻ ngang: ảnh 16:9 bên trái, nội dung bên phải.

             Một cột cho tới 1536px. Thẻ ngang cần bề ngang: chia đôi ở 1280px
             thì ảnh 16rem đã nuốt gần nửa thẻ, tiêu đề rớt xuống ba dòng còn
             hàng nút thì dính vào chữ.

             Toàn bộ thân thẻ nằm trong ExerciseCard; ở đây chỉ còn việc dẫn
             dữ liệu và hành động vào. */
          <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((ex) => {
              const h = hist[ex.id];
              const types = [...new Set(ex.questions.map((q) => QTYPES[q.type]))].join(" + ");
              /* Giáo viên luôn xem được bài của chính mình; chỉ học sinh mới bị khoá. */
              const locked = !teacher && !fullAccess && isPremium(ex) && !hasAccess(access, name, ex.id);
              return (
                <ExerciseCard
                  key={ex.id}
                  ex={ex}
                  premium={isPremium(ex)}
                  locked={locked}
                  best={h}
                  typesLabel={types}
                  folderLabel={ex.folderId ? folderName(ex.folderId) : null}
                  t={t}
                  onStart={() => { if (isGuest) return requireLogin(); setView({ page: "quiz", cat: view.cat, folder: view.folder, niveau, exId: ex.id }); }}
                  onPickMaterial={(kind) => setMatModal({ exId: ex.id, kind })}
                  onBuy={() => setPayFor(ex)}
                  onDoiXp={role === "eleve" ? () => setDoiXp(ex) : null}
                  teacherActions={!teacher ? null : [
                    { label: "Modifier", icon: <Pencil size={16} />, onClick: () => { const c = JSON.parse(JSON.stringify(ex)); if (!c.skills || !c.skills.length) c.skills = c.skill ? [c.skill] : []; if (c.consigne === undefined) c.consigne = ""; if (!c.usageType) c.usageType = "practice"; setDraft(c); setView({ page: "builder" }); } },
                    { label: "Dupliquer", icon: <Copy size={16} />, onClick: () => duplicate(ex) },
                    ...(view.cat !== "__autres__" ? [{ label: "Déplacer vers…", icon: <Folder size={16} />, onClick: () => setMoveEx(ex) }] : []),
                    { label: "Supprimer", icon: <Trash2 size={16} />, danger: true, onClick: () => removeEx(ex.id) },
                  ]}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  }

  /* -------- 📚 Modal matériaux (Vocabulaire / Explications / Corrigé) -------- */
  function MatModal() {
    if (!matModal) return null;
    const ex = exercises.find((e) => e.id === matModal.exId);
    if (!ex) return null;
    const kind = matModal.kind;
    const TITLES = { vocab: [tr("📖 Từ vựng của bài", "📖 Vocabulaire de l'exercice", "📖 Exercise vocabulary")], expl: [tr("💡 Giải thích và mẹo", "💡 Explications et astuces", "💡 Explanations and tips")], corrige: [tr("📝 Đề và đáp án chi tiết", "📝 Sujet et corrigé détaillé", "📝 Task and detailed answer key")] };
    const [title] = TITLES[kind] || ["", null];
    const content = kind === "vocab" ? (ex.vocabulaire || "") : kind === "expl" ? (ex.explications || "") : null;
    if (typeof document === "undefined") return null;
    return createPortal(
      <div className="mcf-float" style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,.45)", backdropFilter: "blur(4px)",
        display: "grid", placeItems: "center", padding: 16, zIndex: 9999 }}
        onClick={() => setMatModal(null)}>
        <div className="mcf-scroll" style={{ ...S.card, width: "100%", maxWidth: kind === "vocab" ? 760 : 640, maxHeight: "86vh", overflowY: "auto",
          background: "var(--mcf-card, #FFFFFF)", color: "var(--mcf-ink, #111827)", opacity: 1,
          border: "1px solid var(--mcf-line, #EEF0F4)", boxShadow: "0 24px 60px rgba(15,23,42,.35)" }} onClick={(e) => e.stopPropagation()}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <h3 style={{ ...S.display, fontSize: 20, margin: 0 }}>{title}</h3>
            <button onClick={() => setMatModal(null)} title={tr("Đóng", "Fermer", "Close")}
              style={{ width: 34, height: 34, borderRadius: 999, border: `1.5px solid ${C.line}`, background: "var(--mcf-surface)", cursor: "pointer", fontWeight: 800, color: C.ink }}>✕</button>
          </div>
          <div style={{ fontSize: 13, color: C.soft, marginBottom: 14 }}>
            <span style={S.badge(ex.level)}>{ex.level}</span> {ex.title}
          </div>

          {kind !== "corrige" ? (
            content && content.trim() ? (
              kind === "vocab" ? <TuVungBai noiDung={content} ex={ex} /> : <GiaiThichBai noiDung={content} />
            ) : (
              <div style={{ textAlign: "center", padding: "34px 16px", color: C.soft }}>
                <div style={{ fontSize: 38, marginBottom: 8 }}>{kind === "vocab" ? "📖" : "💡"}</div>
                <div style={{ fontWeight: 700, fontSize: 15, color: C.ink }}>{tr("Nội dung đang được cập nhật. Bạn quay lại sau nhé!", "Le contenu est en cours de mise à jour. Revenez plus tard !", "This content is being updated. Check back later!")}</div>
                <div style={{ fontSize: 13, marginTop: 6 }}>{tr("Giáo viên có thể thêm khi sửa bài (ô «", "Le professeur peut l'ajouter en modifiant l'exercice (champ «", "The teacher can add it by editing the exercise (field «")} {kind === "vocab" ? tr("Từ vựng", "Vocabulaire", "Vocabulary") : tr("Giải thích", "Explications", "Explanations")} »).</div>
              </div>
            )
          ) : (
            <CorrigeTai ex={ex} teacher={teacher}>{(dsCau) => (
            <div style={{ display: "grid", gap: 12 }}>
              {dsCau.map((q, i) => (
                <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 14, padding: "12px 15px", border: `1px solid ${C.line}` }}>
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>
                    <span style={S.chip(C.primarySoft, C.primary)}>{QTYPES[q.type]}</span> {i + 1}. {choTrong(q.prompt)}
                  </div>
                  {q.type === "qcm" && (
                    <div style={{ fontSize: 14 }}>✅ <strong style={{ color: C.ok }}>{String.fromCharCode(65 + q.answer)}. {q.options[q.answer]}</strong></div>
                  )}
                  {(q.type === "fill" || q.type === "conj") && (
                    <div style={{ fontSize: 14 }}>✅ <strong style={{ color: C.ok }}>{String(fillAccepted(q)).split("|").join(" / ")}</strong></div>
                  )}
                  {q.type === "vf" && (
                    <div style={{ fontSize: 14 }}>
                      ✅ <strong style={{ color: C.ok }}>{VF_OPTS[q.answer]}</strong>
                      {q.answer !== 2 && q.justification && <div style={{ fontStyle: "italic", marginTop: 4, color: C.soft }}>💡 {q.justification}</div>}
                    </div>
                  )}
                  {q.type === "ordre" && (
                    <div style={{ fontSize: 14 }}>✅ <strong style={{ color: C.ok }}>{(q.elements || []).map((e) => e.texte).join(" ")}</strong></div>
                  )}
                  {q.type === "tableau" && <TableauCompare q={q} value={q.answers || {}} readOnly correction />}
                  {q.type === "apparier" && <GhepCap q={q} value={q.answers || {}} readOnly correction dapAn={q.answers} />}
                  {q.type === "open" && !teacher && !ex.ghiAm ? (
                    <div style={{ fontSize: 13, color: C.soft }}>{tr("Câu viết tự do: AI chấm và gợi ý theo chính bài làm của bạn sau khi nộp.", "Expression libre : l'IA corrige et commente votre propre texte après l'envoi.", "Free writing: after you submit, the AI marks and comments on your own text.")}</div>
                  ) : q.type === "open" && (
                    q.model ? <div style={{ fontSize: 14, fontStyle: "italic", lineHeight: 1.7 }}>💡 {q.model}</div>
                      : <div style={{ fontSize: 13, color: C.soft }}>{tr("Câu tự luận, chưa có đáp án mẫu.", "Réponse libre — pas de corrigé type fourni.", "Open answer, no model answer provided.")}</div>
                  )}
                </div>
              ))}
            </div>
            )}</CorrigeTai>
          )}
        </div>
      </div>,
      document.body
    );
  }

  /* -------- 📊 Suivi des élèves (prof) -------- */
  const fmtAt = (ms) => ms ? new Date(ms).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "—";
  const AVATAR_COLORS = ["#5B4B9E", "#41608F", "#2C7573", "#327654", "#8F5E22", "#9B3D66"];
  const avatarColor = (n) => AVATAR_COLORS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];

  /* Theo dõi luyện tập của học sinh (giáo viên) — làm lại 26/09: hàng bấm được
     (mở/đóng chi tiết), điểm tô theo phần trăm, mọi chữ qua i18n. */
  const tenKyNang = (sk) => { const c = CATS.find((x) => x.skill === sk); return c ? t(`skill.${c.key}`) : sk; };
  const mauDiem = (pct) => pct >= 80 ? "bg-ok-soft text-ok" : pct >= 50 ? "bg-warn-soft text-warn" : "bg-danger-soft text-danger";
  const renderSuivi = () => {
    if (suivi === null) return <p className="m-0 py-8 text-center text-sm text-soft">{t("loading")}</p>;
    if (suivi.length === 0) return (
      <div className="flex flex-col items-center rounded-3xl border border-solid border-line bg-surface px-6 py-14 text-center">
        <Users size={40} strokeWidth={1.5} className="mb-3 text-soft" />
        <p className="m-0 text-lg font-semibold text-ink">{t("suivi.empty_title")}</p>
        <p className="m-0 mt-1 text-sm text-soft">{t("suivi.empty_body")}</p>
      </div>
    );
    const soHs = new Set(suivi.map((r) => r.student)).size;
    return (
      <div className="mx-auto max-w-5xl">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-sm text-soft">{t("suivi.summary", { n: suivi.length, hs: soHs })}</span>
          <button type="button" onClick={loadSuivi} title={t("actions.refresh")} aria-label={t("actions.refresh")}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft transition-colors hover:bg-surface2 hover:text-ink">
            <RefreshCw size={16} />
          </button>
        </div>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {suivi.map((r) => {
            const ex = exercises.find((e) => e.id === r.exId);
            const pct = r.max ? Math.round((r.best / r.max) * 100) : 0;
            const open = suiviOpen === r.id;
            return (
              <li key={r.id} className="rounded-2xl border border-solid border-line bg-surface shadow-sm transition-all duration-200 hover:shadow-md dark:shadow-none">
                <button type="button" onClick={() => setSuiviOpen(open ? null : r.id)} aria-expanded={open}
                  className="group flex w-full cursor-pointer flex-wrap items-center gap-4 border-0 bg-transparent p-4 text-left font-sans sm:flex-nowrap">
                  <span className="flex min-w-[10rem] items-center gap-3">
                    <Avatar khoa="" ten={tenVN(r.student)} size={38} dungYen />
                    <span className="truncate text-sm font-semibold text-ink">{tenVN(r.student)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    {ex ? (
                      <>
                        <span className="flex min-w-0 items-center gap-2">
                          <span style={S.badge(ex.level)}>{ex.level}</span>
                          <span className="line-clamp-1 text-sm font-medium text-ink">{ex.title}</span>
                        </span>
                        <span className="mt-0.5 block text-xs text-soft">{exSkills(ex).map(tenKyNang).join(" · ") || "—"}</span>
                      </>
                    ) : <em className="text-sm text-soft">{t("suivi.deleted")}</em>}
                  </span>
                  <span className="flex flex-col items-center">
                    <span className={`rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums ${mauDiem(pct)}`}>{r.best}/{r.max}</span>
                    <span className="mt-1 text-[10px] uppercase tracking-wider text-soft">{t("suivi.tries", { n: r.tries })}</span>
                  </span>
                  <span className="w-28 shrink-0 text-right text-xs tabular-nums text-soft">{fmtAt(r.at)}</span>
                  <ChevronRight size={18} className={`shrink-0 text-soft transition-all duration-200 group-hover:translate-x-1 group-hover:text-primary ${open ? "rotate-90 text-primary" : ""}`} />
                </button>
                {open && (
                  <div className="grid gap-1.5 border-0 border-t border-solid border-line px-4 py-3 text-sm text-ink">
                    <div><strong>{t("suivi.best")}:</strong> {r.best}/{r.max} ({pct} %)</div>
                    <div><strong>{t("suivi.tries_label")}:</strong> {r.tries}</div>
                    <div><strong>{t("suivi.last")}:</strong> {fmtAt(r.at)}</div>
                    {ex && <div><strong>{t("suivi.skills")}:</strong> {exSkills(ex).map(tenKyNang).join(", ") || "—"} · <strong>{t("account.level")}:</strong> {ex.level}</div>}
                    <p className="m-0 mt-1 text-xs text-soft">{t("suivi.note")}</p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  /* -------- Home dashboard -------- */
  const dangVip = (
    <VipBanner vipDen={vipDen} toanQuyen={toanQuyen} t={t}
      onMua={() => { if (isGuest) return requireLogin(); setPayFor(goiVip(t("vip.pay_title"))); }} />
  );
  return (
    <div className="mx-auto max-w-5xl">
      {MatModal()}
      {/* Khung đầu (10/10): Léon + số liệu THẬT từ exercises / hist. */}
      {/* 16/11 (chủ dự án): ở cửa chọn kỳ thi KHÔNG hiện khối đầu lẫn khối VIP, chọn xong mới hiện. */}
      {(() => {
        if (oCuaChon) return null;
        const tong = exercises.length;
        const daLam = exercises.filter((e) => hist[e.id]).length;
        const pct = tong ? Math.round((daLam / tong) * 100) : 0;
        /* 22/12: học sinh dùng dải đầu chung, bản gọn (giữ ý 19/12: bài học hiện ngay màn hình đầu). */
        if (!teacher) return (
          <DaiDauTrang kieu="luyen_thi" cam="lam-viec" gon tieuDe={t("practice.library_title")}>
            <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-extrabold">{tong} {tr("bài", "exercices", "exercises")}</span>
            <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-extrabold">{daLam} {tr("đã làm", "faits", "done")} · {pct}%</span>
            {xp !== null && (
              <span title={t("xp.balance_hint")} className="inline-flex items-center gap-1 rounded-full bg-amber-950 px-3 py-1 text-xs font-extrabold tabular-nums text-amber-300">
                <Star size={13} className="fill-current" /> {xp.toLocaleString("vi-VN")} XP
              </span>
            )}
          </DaiDauTrang>
        );
        return (
          /* 19/12: với học sinh khối đầu thu thành một dải thấp (Léon nhỏ, một dòng mô tả, ẩn trên màn hẹp),
             để bài học hiện ngay trong màn hình đầu. Giáo viên giữ khối lớn có nút « Bài tập mới ». */
          <header className={`mcf-cau-vao relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-400 text-amber-950 ${teacher ? "mb-6 p-6 shadow-[0_20px_50px_rgba(245,158,11,0.35)]" : "mb-4 px-4 py-3 shadow-[0_10px_28px_rgba(245,158,11,0.28)]"}`}>
            <span aria-hidden className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/25" />
            <span aria-hidden className="absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-yellow-100/40 blur-2xl" />
            <div className={`relative flex flex-wrap items-center ${teacher ? "gap-4" : "gap-3"}`}>
              <Leon cam="lam-viec" size={teacher ? 104 : 52} className={`mcf-leon-bay shrink-0 drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)] ${teacher ? "max-sm:h-20 max-sm:w-20" : ""}`} />
              <div className="min-w-0 flex-1">
                <h2 className={`m-0 font-extrabold tracking-tight ${teacher ? "text-3xl" : "text-xl"}`}>{t("practice.library_title")}</h2>
                <p className={`m-0 text-amber-900 ${teacher ? "mt-1 text-sm" : "text-xs max-sm:hidden"}`}>{teacher ? tr("Chọn kỹ năng, chọn trình độ rồi luyện. Mỗi bài có Từ vựng, Giải thích và đáp án sau khi nộp.", "Choisissez une compétence et un niveau. Chaque exercice a son vocabulaire, ses explications et son corrigé après envoi.", "Pick a skill and a level. Every exercise has vocabulary, explanations and an answer key after you submit.") : tr("Chọn trình độ rồi đi lần lượt từng kỹ năng nhỏ. Xong bước này, bước sau tự mở.", "Choisissez un niveau et avancez compétence par compétence. Chaque étape ouvre la suivante.", "Pick a level and go skill by skill. Each step unlocks the next.")}</p>
                <div className={`flex flex-wrap gap-2 text-xs font-extrabold ${teacher ? "mt-3" : "mt-1.5"}`}>
                  <span className="rounded-full bg-white/45 px-3 py-1">{tong} {tr("bài", "exercices", "exercises")}</span>
                  {!teacher && <span className="rounded-full bg-white/45 px-3 py-1">{daLam} {tr("đã làm", "faits", "done")} · {pct}%</span>}
                  {xp !== null && (
                    <span title={t("xp.balance_hint")} className="inline-flex items-center gap-1 rounded-full bg-amber-950 px-3 py-1 tabular-nums text-amber-300">
                      <Star size={13} className="fill-current" /> {xp.toLocaleString("vi-VN")} XP
                    </span>
                  )}
                </div>
              </div>
              {teacher && topTab !== "suivi" && (
                <button type="button" onClick={() => { setDraft(blank()); setView({ page: "builder" }); }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 bg-white px-5 py-3 font-sans text-sm font-extrabold text-amber-700 shadow-lg">
                  <Plus size={16} /> {tr("Bài tập mới", "Nouvel exercice", "New exercise")}
                </button>
              )}
            </div>
          </header>
        );
      })()}
      {teacher && (
        <div role="tablist" className="mb-5 flex gap-6 border-0 border-b border-solid border-line">
          {[["bib", BookOpen, t("suivi.tab_library")], ["de", Timer, tr("Bài thi thử", "Sujets d'examen blanc", "Mock exam items")], ["suivi", Users, t("suivi.tab_tracking")]].map(([k, Icon, l]) => (
            <button key={k} type="button" role="tab" aria-selected={topTab === k} onClick={() => setTopTab(k)}
              className={`-mb-px flex cursor-pointer items-center gap-2 border-0 border-b-2 border-solid bg-transparent px-1 pb-3 pt-1 font-sans text-sm transition-colors ${topTab === k
                ? "border-primary font-semibold text-primary"
                : "border-transparent text-soft hover:text-ink"}`}>
              <Icon size={16} /> {l}
            </button>
          ))}
        </div>
      )}
      {teacher && topTab === "suivi" ? renderSuivi() : null}
      {/* 19/12: dải VIP KHÔNG còn đứng trên mọi tab. Ở cây trình độ, LuyenTheoCap đặt nó dưới thanh chọn
          và bỏ hẳn ở chế độ Giáo trình (mở miễn phí theo tiến độ); ở tab Thư viện bài thì hiện ở đây. */}
      {role === "eleve" && !oCuaChon && thuVien === true && dangVip}
      {payFor && <PaymentModal ex={payFor} student={name} config={payCfg}
        onClose={() => setPayFor(null)} onUnlocked={sauKhiMoKhoa} />}
      {teacher && topTab === "suivi" ? null : (<>
      {/* Lưới thẻ nhóm — dựng lại 25/09. Số bài và tiến độ đếm từ dữ liệu thật
          (`exercises`, `hist`), không có danh sách giả. Màu biểu tượng lấy từ
          CATS (ngoại lệ màu nhận dạng, chữ trắng trên nền đậm). */}
      {/* Tour XP (26/09) — chỉ học sinh, sau khi đã có số dư (nhãn XP ở thanh trên
          dựng xong) để bước 1 có đích. */}
      {role === "eleve" && (
        <TourGioiThieu khoa="hasSeenXPTour" choXong="hasSeenGiaoDienTour" giao="xp" sanSang={xp !== null} steps={[
          { target: "#tour-xp-badge", title: t("tour.xp1_title"), content: t("tour.xp1_body"), placement: "bottom-end" },
          { target: "#tour-xp-grid", title: t("tour.xp2_title"), content: t("tour.xp2_body"), placement: "top" },
          { target: "#tour-xp-start", title: t("tour.xp3_title"), content: t("tour.xp3_body"), finishLabel: t("home.start") },
        ]} />
      )}
      {!teacher && !kyThi ? (
        <ChonKyThi tour onChon={chonKyThi} lanTruoc={capChon === CAP_TCF ? "tcf" : CAP_DO.includes(capChon) ? "delf" : null} />
      ) : (<>
      {!teacher && <TabLuyenTap tab={thuVien} onDoi={setThuVien} />}
      {!teacher && thuVien === true && (
        <p className="m-0 mb-5 text-sm text-soft">{tr("Bài tập bổ sung theo chủ đề: ngữ pháp, từ vựng, dịch. Làm tự do, không tính vào lộ trình theo trình độ.", "Exercices complémentaires par thème : grammaire, vocabulaire, traduction. Libres, ils ne comptent pas dans le parcours par niveau.", "Extra exercises by topic: grammar, vocabulary, translation. Do them freely, they don't count toward the level path.")}</p>
      )}
      {!teacher && thuVien === "thanhTuu" ? (
        <ThanhTuu exercises={exercises} hist={hist} biKhoa={biKhoa} ten={name} />
      ) : !teacher && !thuVien ? (
        <LuyenTheoCap cap={capMacDinh(capChon, capHoSo, exercises, hist)} capHoSo={capHoSo} onDoiCap={doiCap} onDoiKyThi={() => { setKyThi(null); setThuVien(false); }}
          exercises={exercises} hist={hist} biKhoa={biKhoa} onMoKyNho={moKyNho} canhBao={canhBaoLt} laVip={fullAccess} onMuaVip={muaVip} giaVip={fmtPrice(VIP.gia)} onThanhTuu={() => setThuVien("thanhTuu")}
          dangVip={role === "eleve" ? dangVip : null}
          onKyNang={onKyNang} onDoiOnKyNang={setOnKyNang}
          onMoBaiGiaoTrinh={(ex, ma, ds) => { if (isGuest) return requireLogin(); nhoCuon(ma); setView({ page: "quiz", exId: ex.id, giaoTrinh: ma, dsGt: ds }); window.scrollTo(0, 0); }} />
      ) : (
      <div id="tour-xp-grid" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CATS.map((cat, i) => {
          const list = baiThuVien.filter((e) => inCat(e, cat.skill));
          if (list.length === 0 && !teacher) return null;
          const doneCount = list.filter((e) => hist[e.id]).length;
          const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;
          return (
            <button key={cat.skill} type="button"
              onClick={() => { phat("bam"); setView(cat.skill === "__autres__" ? { page: "autres" } : { page: "category", cat: cat.skill }); }}
              style={{ animationDelay: `${i * 60}ms` }}
              className="mcf-cau-vao group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-solid border-line bg-surface p-0 text-left font-sans shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.1)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <span className="relative flex h-24 items-center justify-between overflow-hidden px-6" style={{ background: cat.tuoi || cat.color }}>
                <span aria-hidden className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
                <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/25 text-white shadow-md backdrop-blur transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110">
                  <cat.Icon size={24} />
                </span>
                {!teacher && list.length > 0 && (
                  <span className="relative grid h-14 w-14 place-items-center rounded-full text-xs font-extrabold tabular-nums text-white"
                    style={{ background: `conic-gradient(rgba(255,255,255,0.95) ${pct * 3.6}deg, rgba(255,255,255,0.25) 0)` }}>
                    <span className="grid h-11 w-11 place-items-center rounded-full" style={{ background: cat.color }}>{pct}%</span>
                  </span>
                )}
              </span>
              <span className="flex flex-1 flex-col p-6 pt-5">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-bold text-ink">{t(`skill.${cat.key}`)}</span>
                <span className="rounded-full bg-surface2 px-2.5 py-0.5 text-xs font-medium text-soft">
                  {t("practice.exercises_count", { n: list.length })}
                </span>
              </span>
              <span className="mb-6 mt-1 line-clamp-1 text-sm text-soft">{t(`skill.${cat.key}_sub`)}</span>

              {!teacher && list.length > 0 && (
                <span className="mb-5 block">
                  <span className="mb-1.5 flex justify-between text-xs font-semibold text-soft">
                    <span>{t("practice.completed")}</span>
                    <span className="tabular-nums">{doneCount}/{list.length}</span>
                  </span>
                  <span className="block h-1.5 overflow-hidden rounded-full bg-surface2">
                    <span className="block h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${pct}%` }} />
                  </span>
                </span>
              )}

              <span className="mt-auto flex items-center justify-between">
                <span id={i === 0 ? "tour-xp-start" : undefined} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  {t("home.start")}
                  <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-full border border-solid border-line-strong text-soft transition-colors duration-300 group-hover:border-primary group-hover:text-primary">
                  <Play size={13} className="ml-0.5" />
                </span>
              </span>
              </span>
            </button>
          );
        })}
      </div>
      )}
      </>)}
      </>)}
    </div>
  );
}

/* ============================================================
   🏗️ RÈGLE D'ARCHITECTURE (à respecter pour tout nouveau code)
   Tout élément flottant (Dropdown, Popover, Select, Tooltip, Modal)
   DOIT être rendu via React Portal dans document.body avec un
   z-index global (9999). Ne JAMAIS rendre un menu déroulant à
   l'intérieur du DOM d'une Card ou d'un élément de liste :
   les propriétés animation / transform / filter / opacity des
   cartes créent un stacking context qui emprisonne le z-index.
   ============================================================ */
function FloatingMenu({ anchorRef, open, onClose, children, minWidth = 180, align = "right" }) {
  const [pos, setPos] = useState(null);
  const menuRef = useRef(null);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) return;
    const place = () => {
      const r = anchorRef.current?.getBoundingClientRect();
      if (!r) return;
      const w = Math.max(minWidth, menuRef.current?.offsetWidth || minWidth);
      const h = menuRef.current?.offsetHeight || 200;
      let left = align === "right" ? r.right - w : r.left;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      // bascule au-dessus si pas de place en bas
      const below = r.bottom + 6;
      const top = (below + h > window.innerHeight - 8 && r.top - h - 6 > 8) ? r.top - h - 6 : below;
      setPos({ top, left, width: w });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => { window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); };
  }, [open, minWidth, align, anchorRef]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (menuRef.current?.contains(e.target) || anchorRef.current?.contains(e.target)) return;
      onClose();
    };
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open, onClose, anchorRef]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div ref={menuRef} role="menu" className="mcf-float"
      style={{ position: "fixed", top: pos?.top ?? -9999, left: pos?.left ?? -9999, minWidth,
        zIndex: 9999, background: "var(--mcf-surface, #FFFFFF)", borderRadius: 18, padding: 6,
        border: "1px solid var(--mcf-line, #EEF0F4)", color: "var(--mcf-ink, #111827)", opacity: 1,
        boxShadow: "0 18px 44px rgba(17,24,39,.28)", visibility: pos ? "visible" : "hidden" }}>
      {children}
    </div>,
    document.body
  );
}

/* Đáp án cho mục « Đề và đáp án » (09/10). Giáo viên đã có đáp án trong
   q.answer. Học sinh lấy qua RPC corrige_bai (126): chỉ trả khi đã nộp bài
   này ít nhất một lần; chưa làm thì mời làm trước. */
function CorrigeTai({ ex, teacher, children }) {
  const [ds, setDs] = useState(teacher ? ex.questions : undefined);
  useEffect(() => {
    if (teacher) return undefined;
    let con = true;
    supabase.rpc("corrige_bai", { p_exercise_id: ex.id }).then(({ data }) => {
      if (!con) return;
      if (!data?.length) { setDs(null); return; }
      const m = new Map(data.map((r) => [r.question_id, r.answer_key]));
      setDs(ex.questions.map((q) => ({ ...q, ...(m.get(q.id) || {}) })));
    });
    return () => { con = false; };
  }, [ex, teacher]);
  if (ds === undefined) return <div style={{ color: C.soft, fontSize: 14 }}>{tr("Đang tải…", "Chargement…", "Loading…")}</div>;
  if (ds === null) return (
    <div style={{ textAlign: "center", padding: "30px 16px", color: C.soft }}>
      <img src="/leon/hoc.webp" alt="" width={96} height={96} style={{ objectFit: "contain" }} />
      <div style={{ fontWeight: 700, fontSize: 15, color: C.ink, marginTop: 6 }}>{tr("Làm bài trước rồi xem đáp án nhé!", "Fais l'exercice d'abord, puis consulte le corrigé !", "Do the exercise first, then check the answers!")}</div>
      <div style={{ fontSize: 13, marginTop: 6 }}>{tr("Đáp án mở ra sau khi bạn nộp bài này lần đầu.", "Le corrigé s'ouvre après ta première soumission.", "The answer key unlocks after your first submission.")}</div>
    </div>
  );
  return children(ds);
}

/* ---- Split button "S'entraîner ▾" : làm bài + tài liệu bổ trợ ---- */
function SplitTrain({ onStart, onPick, open, setOpen, teacher = false }) {
  const ref = useRef(null);
  /* « Đề và đáp án » (09/10): học sinh cũng có, đáp án qua RPC corrige_bai và
     chỉ mở sau khi đã nộp bài (xem CorrigeTai). */
  const ITEMS = [
    ["vocab", <BookOpen size={16} key="i" />, tr("Từ vựng", "Vocabulaire", "Vocabulary")],
    ["expl", <Lightbulb size={16} key="i" />, tr("Giải thích", "Explications", "Explanations")],
    ["corrige", <FileCheck size={16} key="i" />, tr("Đề và đáp án", "Sujet et corrigé", "Task and answer key")],
  ];
  return (
    <div ref={ref} style={{ position: "relative", display: "inline-flex" }}>
      <button onClick={onStart}
        style={{ ...S.btn(true), borderRadius: "999px 0 0 999px", paddingRight: 14 }}>{tr("Luyện thi", "Préparation aux examens", "Practise")}</button>
      <button onClick={() => setOpen(!open)} title={tr("Tài liệu của bài", "Ressources de l'exercice", "Exercise resources")} aria-haspopup="menu" aria-expanded={open}
        style={{ ...S.btn(true), borderRadius: "0 999px 999px 0", padding: "11px 12px", marginLeft: 1,
          display: "inline-flex", alignItems: "center" }}>
        <ChevronDown size={17} style={{ transition: "transform .15s ease", transform: open ? "rotate(180deg)" : "none" }} />
      </button>
      <FloatingMenu anchorRef={ref} open={open} onClose={() => setOpen(false)} minWidth={210}>
        {ITEMS.map(([k, icon, label]) => (
          <button key={k} onClick={() => { setOpen(false); onPick(k); }} role="menuitem"
            style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 14px",
              border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit",
              fontSize: 14, fontWeight: 600, borderRadius: 12, textAlign: "left", color: "var(--mcf-ink)" }}
            onMouseEnter={(e) => e.currentTarget.style.background = "var(--mcf-bg)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
            {icon} {label}
          </button>
        ))}
      </FloatingMenu>
    </div>
  );
}

/* ---- Dropdown ⋮ cho thẻ bài tự luyện ---- */
function HubMenu({ onEdit, onDup, onDel, onMove }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const item = (label, icon, onClick, danger) => (
    <button onClick={() => { setOpen(false); onClick(); }}
      style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 14px", border: "none",
        background: "transparent", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 600,
        borderRadius: 14, textAlign: "left", color: danger ? C.danger : C.ink }}
      onMouseEnter={(e) => e.currentTarget.style.background = danger ? C.dangerSoft : "var(--mcf-bg)"}
      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
      {icon} {label}
    </button>
  );
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button onClick={() => setOpen(!open)} title="Plus d'options"
        style={{ width: 40, height: 40, borderRadius: 999, border: `1.5px solid ${C.line}`, background: "var(--mcf-surface)",
          cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 2px 8px rgba(17,24,39,.06)" }}>
        <MoreVertical size={18} color={C.ink} />
      </button>
      <FloatingMenu anchorRef={ref} open={open} onClose={() => setOpen(false)} minWidth={190}>
        {item("Modifier", <Pencil size={16} />, onEdit)}
        {item("Dupliquer", <Copy size={16} />, onDup)}
        {onMove && item("Déplacer vers…", <Folder size={16} />, onMove)}
        {item("Supprimer", <Trash2 size={16} />, onDel, true)}
      </FloatingMenu>
    </div>
  );
}

/* ============ Workspace tự luyện — chấm ngay ============ */
/* `chamBang` (23/10): hàm chấm thay cho gradeRemote, cùng hình dạng kết quả, dùng cho
   « Bài luyện của tôi » (câu ghép từ nhiều bài, chấm bằng cham-on-tap). */
/* Câu Vrai/Faux viết bằng qcm hai phương án cố định (không dùng `vf` vì `vf` bắt gõ câu chứng minh). */
const laVraiFaux = (q) => q.type === "qcm" && q.options?.length === 2 && /^vrai/i.test(String(q.options[0])) && /^faux/i.test(String(q.options[1]));
/* Nhãn dạng câu trên mỗi thẻ (12/12). Gọi trong render, không ở cấp module (tr). */
const nhanDang = (q) => laVraiFaux(q) ? tr("Đúng / Sai", "Vrai / Faux", "True / False")
  : q.type === "fill" ? tr("Điền từ", "Complétez", "Fill in") : q.type === "ordre" ? tr("Sắp xếp câu", "Remettez en ordre", "Word order")
  : q.type === "apparier" ? tr("Nối cặp", "Associez", "Matching") : q.type === "qcm" ? tr("Trắc nghiệm", "QCM", "Multiple choice") : QTYPES[q.type];

export function PracticeWorkspace({ ex: exGoc, back, onFinish, soTu = false, chamBang = null, kyNho = null, baiTiep = null, onMuaVip = null, apiGoiY = API_GOI_Y, apiBaoLoi = undefined, loiNgheThu = undefined, toanMan = false, apiGiamKhao = null }) {
  /* Bốc thẻ (Kiểm tra giữa chặng 1, Nói phần 2): meta.bocThe = { tien, so }. Trong các câu có đề bắt đầu
     bằng `tien`, mỗi lượt chỉ giữ `so` câu rút ngẫu nhiên, như thí sinh rút thẻ lúc bắt đầu chuẩn bị.
     Rút lại khi bấm Làm lại (luotBoc). Câu nói không chấm điểm nên bỏ bớt câu không ảnh hưởng điểm. */
  const [luotBoc, setLuotBoc] = useState(0);
  const ex = useMemo(() => {
    const bt = exGoc?.bocThe;
    if (!bt?.tien || !bt?.so || !Array.isArray(exGoc.questions)) return exGoc;
    const the = exGoc.questions.filter((q) => (q.prompt || "").startsWith(bt.tien));
    if (the.length <= bt.so) return exGoc;
    const giu = new Set([...the].sort(() => Math.random() - 0.5).slice(0, bt.so).map((q) => q.id));
    return { ...exGoc, questions: exGoc.questions.filter((q) => !the.includes(q) || giu.has(q.id)) };
  }, [exGoc, luotBoc]);
  const [answers, setAnswers] = useState({});
  const [confirmCount, setConfirmCount] = useState(null);   // ⚠️ copie incomplète
  const [chanNoi, setChanNoi] = useState(false);   // bài Nói chưa có bản ghi nào: chặn Hoàn thành
  const t = useT();
  const [graded, setGraded] = useState(false);
  const [remote, setRemote] = useState(null);   // kết quả chấm từ máy chủ
  /* Đang chờ máy chủ chấm (17/10). Trước đây `graded` bật NGAY khi bấm nộp, nên
     trong lúc chờ màn hình chấm tại chỗ bằng `q.answer`, thứ học sinh không có
     (migration 022): mọi câu tô đỏ « sai hết », vài giây sau điểm thật mới hiện.
     Nay chỉ bật `graded` khi kết quả về; lúc chờ hiện « Đang chấm… ». */
  const [dangCham, setDangCham] = useState(false);
  /* Mốc mở bài — giờ học thật (migration 106): giây từ lúc mở tới lúc nộp. */
  const moLuc = useRef(Date.now());
  /* Thời gian từng câu (06/12): gửi lên `answers.ms_spent`. Đặt lại mỗi lần làm lại / viết lại. */
  const demCau = useDemThoiGianCau();
  const [diemMayChu, setDiemMayChu] = useState(null);  // { score, max } — điểm THẬT, xem chú thích dưới
  const [remaining, setRemaining] = useState(null);
  /* Bài mẫu của câu viết tự do: học sinh không có `q.model` (migration 022), máy chủ chỉ trả sau khi nộp. */
  const [baiMau, setBaiMau] = useState({});
  /* Lượt làm máy chủ vừa ghi (06/11): AI nhận xét câu viết tự do tìm bài theo lượt này. */
  const [luotId, setLuotId] = useState(null);
  /* XP lượt này (10/12, chủ dự án: « hiện số XP trên màn kết thúc bài tập »): chỉ khi máy chủ đã ghi lượt
     (có attemptId) và người làm đăng nhập; null = chưa biết / không hiện. */
  const [xpLuot, setXpLuot] = useState(null);
  useEffect(() => {
    if (!luotId) { setXpLuot(null); return undefined; }
    let con = true;
    docXpVuaNhan().then((r) => { if (con) setXpLuot(r); });
    return () => { con = false; };
  }, [luotId]);
  /* Viết lại sau khi được chấm (09/11): { [q.id]: { goiY, baiLam } } của bản vừa chấm. Giữ nguyên
     bài làm, mở khoá ô viết; nộp lại thì phiếu mới so với bản này. « Làm lại » xoá sạch như cũ. */
  const [banTruoc, setBanTruoc] = useState({});
  /* Viết lại BẮT BUỘC (07/12, Phần D chặng 5, migration 258). Bài viết chỉ « xong » khi mọi câu tự luận có
     phiếu bản sửa (lan_thu ≥ 2): tới lúc đó KHÔNG gọi onFinish (không ghi lịch sử, không mở bài sau), y như
     máy chủ không tính lượt 'cho_viet_lai'. lanThu: { [qId]: số | null } của lượt đang xem. */
  /* 17/12 (chủ dự án): AI chấm bài viết ở Luyện tập chỉ dành cho VIP. `onMuaVip` chỉ có khi KHÔNG phải VIP
     (PracticeHub truyền null cho VIP/giáo viên), nên không VIP thì không chấm AI và không bắt viết lại. */
  const chiVipAi = !!onMuaVip;
  const batBuocVietLai = canVietLai(ex) && !chamBang && !chiVipAi;
  /* Câu nào có gợi ý đã duyệt: { [qId]: số bước }. Nội dung gợi ý chỉ về khi bấm (xem_goi_y). */
  const [goiY, setGoiY] = useState({});
  /* Câu đã mở gợi ý trong lượt này (12/12): màn kết quả nhắc nhẹ để học sinh tự đánh giá độ chắc chắn. */
  const [daMoGoiY, setDaMoGoiY] = useState(() => new Set());
  useEffect(() => {
    let con = true;
    const ids = (ex.questions ?? []).filter((q) => ["qcm", "fill", "conj"].includes(q.type)).map((q) => q.id);
    if (ids.length) apiGoiY.docCauCoGoiY(ids).then((m) => { if (con) setGoiY(m || {}); });
    return () => { con = false; };
  }, [ex.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [lanThu, setLanThu] = useState({});
  const choGhiXong = useRef(null);
  const ttVietLai = batBuocVietLai ? trangThaiVietLai(ex, lanThu) : null;
  const vietLaiDaXong = !batBuocVietLai || ttVietLai === "xong" || ttVietLai === "khong_ro";
  useEffect(() => {
    if (vietLaiDaXong && choGhiXong.current) { const [d, m] = choGhiXong.current; choGhiXong.current = null; onFinish(d, m); }
  }, [vietLaiDaXong]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Bài này đã nộp bản đầu ở lần trước mà chưa có bản sửa: nhắc lần nộp này sẽ tính là bản sửa. */
  const [choSuaTruoc, setChoSuaTruoc] = useState(false);
  useEffect(() => {
    if (!batBuocVietLai || !soTu) return undefined;
    let con = true;
    docBaiChoVietLai().then((ds) => { if (con) setChoSuaTruoc(ds.includes(String(ex.id))); });
    return () => { con = false; };
  }, [ex?.id, batBuocVietLai, soTu]);
  const baoLanThu = useCallback((qId, lan) => setLanThu((x) => ({ ...x, [qId]: lan })), []);
  const vietLai = (qId, goiY) => {
    setBanTruoc((x) => ({ ...x, [qId]: { goiY, baiLam: answersRef.current[qId] } }));
    setLanThu({}); choGhiXong.current = null;
    phat("tiep");
    moLuc.current = Date.now(); demCau.current.datLai();
    gradedRef.current = false; setGraded(false); setRemote(null); setDiemMayChu(null); setLuotId(null);
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  };
  /* Điểm từng câu nói: { [q.id]: "cho" | số | null }. luotLai: mốc bấm Làm lại, bản ghi cũ hơn không tính. */
  const [diemNoi, setDiemNoi] = useState({});
  /* Bài Nói có kiểu đối đáp: « Từng câu » (ghi âm từng câu, có điểm bài) hay « Giám khảo AI » (DoiDapGiamKhao). */
  const [cheDoGk, setCheDoGk] = useState(false);
  const [luotLai, setLuotLai] = useState(0);
  const baoDiem = useCallback((id, d) => setDiemNoi((x) => ({ ...x, [id]: d })), []);
  /* `toanMan` (10/12, chủ dự án: « khi làm bài tập ở thẻ luyện thi không hiện sidebar »): vào thẳng chế độ
     tập trung (phủ kín, không thanh bên); nút « Quay lại » ở thanh trên rời bài thay vì về giao diện có thanh bên. */
  const [zen, setZen] = useState(toanMan); // 🧘 chế độ tập trung
  const [imgZoom, setImgZoom] = useState(false); // 🔍 lightbox ảnh đề bài
  const answersRef = useRef(answers); answersRef.current = answers;
  const gradedRef = useRef(false);

  /* Âm thanh (09/10): mở bài, mỗi câu vừa trả lời thêm, còn 1 phút, hết giờ,
     nộp, kết quả. Đếm SỐ CÂU đã trả lời chứ không theo từng phím gõ, để ô
     điền từ không kêu lách cách theo mỗi chữ. */
  useEffect(() => { phat("tiep"); }, [ex?.id]);
  /* Sự kiện học tập (06/12, migration 240): mở bài, và bỏ bài khi rời màn mà chưa nộp.
     du_lieu chỉ là số câu đã trả lời và số giây, không có chữ học sinh gõ. */
  const soDaLamRef = useRef(0);
  useEffect(() => {
    if (!ex?.id) return undefined;
    datBaiDangMo(ex.id);
    ghiSuKien("mo_bai", { exerciseId: ex.id });
    const mo = Date.now();
    return () => {
      if (!gradedRef.current) ghiSuKien("bo_bai", { exerciseId: ex.id, duLieu: { da_lam: soDaLamRef.current, giay: Math.round((Date.now() - mo) / 1000) } });
      datBaiDangMo(null);
    };
  }, [ex?.id]);
  const soDaLam = Object.values(answers).filter((v) => v !== undefined && v !== null && v !== "").length;
  const soTruoc = useRef(0);
  soDaLamRef.current = soDaLam;
  useEffect(() => { if (soDaLam > soTruoc.current && !gradedRef.current) phat("bam"); soTruoc.current = soDaLam; }, [soDaLam]);
  useEffect(() => { if (remaining === 60) phat("sapHet"); }, [remaining]);
  useEffect(() => {
    const can = graded && ex && (ex.ghiAm || LA_VIET_TCF(ex)) ? ex.questions.filter((q) => q.type === "open" && !q.model) : [];
    if (!can.length) return undefined;
    let con = true;
    Promise.all(can.map((q) => supabase.rpc("get_model_answer", { p_question: q.id }).then(({ data }) => [q.id, data], () => [q.id, null])))
      .then((ds) => { if (con) setBaiMau(Object.fromEntries(ds)); });
    return () => { con = false; };
  }, [graded, ex?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ⏱ Đếm ngược (nếu có giới hạn thời gian) — tự chấm khi hết giờ
  useEffect(() => {
    if (!ex?.timeLimit) return;
    const end = Date.now() + Number(ex.timeLimit) * 60 * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) { clearInterval(timer); if (!gradedRef.current) grade(true); }
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex?.id]);

  if (!ex) return null;
  const autos = ex.questions.filter(autoQ);
  const opens = ex.questions.filter((q) => q.type === "open");
  /* Máy chủ nói trước, trình duyệt chỉ nói khi máy chủ im.
   *
   * `remote` là kết quả từ Edge Function `grade`. Có nó thì dùng nó — đó là
   * bên duy nhất còn thấy đáp án sau migration 021. Chưa có (đang gọi, hoặc
   * gọi hỏng) thì tạm chấm tại chỗ như trước.
   *
   * Giữ nguyên tên `isGood` và chữ ký: nó được gọi ở hơn chục chỗ trong phần
   * dựng giao diện, và đổi tên ở đây nghĩa là sửa hết chừng ấy chỗ cho một
   * thay đổi vốn không cần ai bên ngoài biết. */
  const isGood = (q) => {
    const r = remote?.[q.id];
    if (r && typeof r.correct === "boolean") return r.correct;
    return q.type === "qcm" ? answersRef.current[q.id] === q.answer
      : q.type === "vf" ? vfOk(q, answersRef.current[q.id])
      : q.type === "tableau" ? tableauOk(q, answersRef.current[q.id])
      : q.type === "apparier" ? apparierOk(q, answersRef.current[q.id])
      : q.type === "ordre" ? ordreOk(q, answersRef.current[q.id])
      : fillOk(q, answersRef.current[q.id]);
  };

  const grade = async (timedOut = false) => {
    /* 19/12 (chủ dự án): bài Nói chưa ghi câu nào thì KHÔNG nộp (nộp là cộng XP và mở bài sau ở máy chủ). */
    if (ex.ghiAm && !timedOut && ex.questions.some((q) => q.type === "open") && !ex.questions.some((q) => q.type === "open" && q.id in diemNoi)) { setChanNoi(true); return; }
    gradedRef.current = true;
    phat(timedOut ? "hetGio" : "nop");
    setDangCham(true);

    const res = chamBang ? await chamBang(answersRef.current) : await gradeRemote(ex.id, answersRef.current,
      { giayLam: Math.round((Date.now() - moLuc.current) / 1000), msSpent: demCau.current.ketQua() });
    setDangCham(false);

    /* Máy chủ không trả lời VÀ đáp án cũng không còn ở client → không ai chấm
       được. Từ migration 022, `payload` không còn `answer`/`accepted`, nên bộ
       chấm cũ sẽ thấy mọi câu đều sai và hiện 0 điểm.

       Một con số 0 bịa ra tệ hơn hẳn một lời báo lỗi: học sinh tưởng mình làm
       sai hết, và bài đã làm thì mất. Nên thà nói thẳng là chưa chấm được và
       giữ nguyên bài cho họ nộp lại. */
    const conDapAnCucBo = autos.some((q) =>
      q.answer !== undefined || q.accepted !== undefined || q.answers !== undefined);
    if (!res && !conDapAnCucBo) {
      gradedRef.current = false;
      setGraded(false);
      alert(tr("⚠️ Chưa chấm được bài lúc này — máy chủ chấm không phản hồi.\n", "⚠️ Correction impossible pour le moment, le serveur ne répond pas.\n", "⚠️ Can't grade right now, the grading server isn't responding.\n")
          + tr("Bài của bạn vẫn còn nguyên, hãy thử nộp lại sau ít phút.", "Votre copie est conservée, réessayez dans quelques minutes.", "Your answers are kept, try submitting again in a few minutes."));
      return;
    }

    /* Đặt kết quả máy chủ CÙNG LÚC với bật `graded` (React gộp hai lần đặt state),
       nên lần vẽ đầu tiên của màn kết quả đã có đúng/sai thật. */
    const kq = res ? gopDiemNoi(res.score, res.max, ex.ghiAm ? Object.values(diemNoi) : []) : null;
    if (res) { setRemote(res.results); setDiemMayChu(kq); setLuotId(res.attemptId ?? null); }
    ghiSuKien("nop_bai", { exerciseId: ex.id, attemptId: res?.attemptId, duLieu: { het_gio: !!timedOut, giay: Math.round((Date.now() - moLuc.current) / 1000), da_lam: soDaLamRef.current } });
    setGraded(timedOut ? "timeout" : true);
    if (!res) phat("sai");
    else if (kq.max) {
      const tl = kq.score / kq.max;
      setTimeout(() => phat(tl >= 0.8 ? "thang" : tl >= 0.5 ? "dung" : "thua"), 450);
    }

    /* Điểm lấy từ máy chủ khi có. Tự cộng lại ở đây là mở đường cho hai con số
       lệch nhau — màn hình hiện một đằng, lịch sử lưu một nẻo. */
    const score = kq ? kq.score : autos.reduce((n, q) => n + (isGood(q) ? 1 : 0), 0);
    setLanThu({});
    if (batBuocVietLai && res) choGhiXong.current = [score, kq ? kq.max : (autos.length || 0)];
    else onFinish(score, kq ? kq.max : (autos.length || 0));
  };
  /* Đáp án của câu điền từ / chia động từ.
   *
   * Ưu tiên `expected` của máy chủ (chỉ có khi câu SAI — đúng thì chữ học sinh
   * gõ chính là đáp án). Lùi về `fillAccepted(q)` cho giáo viên và cho lúc máy
   * chủ không trả lời. Không có gì thì trả chuỗi rỗng, và nơi gọi ẩn hẳn khối
   * đáp án — « Réponse attendue : » bỏ trống là một lời hứa không giữ. */
  const dapAnFill = (q) => {
    const mc = remote?.[q.id]?.expected;
    if (mc != null && mc !== "") return String(mc);
    const cuc = fillAccepted(q);
    return cuc == null ? "" : String(cuc);
  };

  /* Đáp án đúng của câu trắc nghiệm, cho khung lời giải trong lời nghe (04/11). Như ô tô xanh ở
     trên: làm đúng thì ô học sinh chọn là đáp án, làm sai thì lấy `expected` máy chủ gửi kèm. */
  const dapAnQcm = (q) => {
    if (!graded || q.type !== "qcm") return null;
    if (isGood(q)) return { dung: true, chu: q.options?.[answers[q.id]] ?? null };
    const e = remote?.[q.id]?.expected;
    return { dung: false, chu: e == null ? null : typeof e === "number" ? q.options?.[e] ?? null : String(e) };
  };

  const retry = () => {
    setDaMoGoiY(new Set());
    phat("tiep");
    moLuc.current = Date.now(); demCau.current.datLai();
    gradedRef.current = false; setGraded(false); setAnswers({}); setRemote(null); setDiemMayChu(null); setLuotId(null);
    setDiemNoi({}); setLuotLai(Date.now()); setBanTruoc({}); setLuotBoc((n) => n + 1);
  };

  /* Điểm hiển thị phải cộng theo ĐƠN VỊ, không theo số câu: một bảng OUI/NON
     đáng bằng số ô của nó ở máy chủ, nên cộng "mỗi câu 1 điểm" ở đây sẽ ra một
     con số khác con số đã lưu. Xem diemCau() trong shared/questions.js. */
  /* ĐIỂM LẤY TỪ MÁY CHỦ KHI CÓ.
   *
   * `diemCau` chấm tại chỗ, và để chấm thì nó phải đọc `q.answer` — thứ mà từ
   * migration 022 trình duyệt của học sinh KHÔNG có. Nên mọi câu ra sai và màn
   * hình hiện « Tu as obtenu 0/7 » cho một bài làm đúng gần hết, trong khi
   * điểm máy chủ lưu vào lịch sử lại đúng. Hai con số cho cùng một bài.
   *
   * Nhánh tự cộng giữ lại cho lúc máy chủ không trả lời và cho giáo viên (họ
   * CÓ đáp án qua get_answer_keys) — nhưng nó là nhánh lùi, không phải nhánh
   * chính. */
  const score = graded
    ? (diemMayChu ? diemMayChu.score
      : autos.reduce((n, q) => n + diemCau(q, answersRef.current[q.id], ex).dung, 0))
    : 0;
  const tongDiem = diemMayChu ? diemMayChu.max : autos.length;
  const perfect = graded && tongDiem > 0 && score === tongDiem;
  const allAnswered = ex.questions.every((q) =>
    q.type === "qcm" ? answers[q.id] != null
    : q.type === "tableau" ? tableauCells(q).every((k) => answers[q.id] && answers[q.id][k])
    : q.type === "ordre" ? (Array.isArray(answers[q.id]) && answers[q.id].length === (q.elements || []).length)
    : q.type === "vf" ? (answers[q.id]?.choice != null && (answers[q.id].choice === 2 || (answers[q.id].just || "").trim() !== ""))
    : q.type === "open" ? stripHtml(answers[q.id]) !== ""
    : q.type === "apparier" || q.type === "formulaire" ? isQuestionAnswered(q, answers)
    : (answers[q.id] || "").trim() !== "");
  const fmtLeft = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const laNoi = !!ex.ghiAm;
  /* Màn Đọc chia đôi (09/12, ManDoc): mọi bài Đọc có văn bản. Bài nói dùng readingText làm thẻ tình huống
     (Nói A2 PO-3), giữ màn cũ. */
  /* 09/12 chiều (chủ dự án): bài Nghe có audio chung cũng dùng màn chia đôi: audio cột trái, nộp xong lời
     nghe hiện ngay cạnh câu hỏi. Bài Nghe TCF chỉ có audio từng câu (`q.audio`) giữ màn cũ. */
  const laNgheChia = !laNoi && !!(ex.audioLuyen || ex.audioUrl) && exSkills(ex).includes("Écoute");
  /* 10/12 (chủ dự án: « phần Viết cũng bố cục như nghe với đọc »): bài Viết có câu viết tự do cũng dùng
     ManDoc: cột trái là đề bài (consigne, tài liệu, ảnh), cột phải là khung viết. */
  /* 10/12 tối: phần CHUẨN BỊ của bài Nói B2 (PO-1, PO-2: viết, không ghi âm) đi cùng nhánh này. */
  /* 19/12 (chủ dự án): bài Viết KHÔNG có câu tự do (điền phiếu, điền từ: « fiche d'hôtel ») cũng vào màn này, để
     mọi kỹ năng chung một khung « Thoát » thay vì thanh « Quay lại » của màn cũ. */
  const laVietChia = !laNoi && !laNgheChia && (exSkills(ex).includes("Production écrite") || (exSkills(ex).includes("Production orale") && ex.questions.some((q) => q.type === "open")));
  /* 10/12 tối (chủ dự án: « đưa bài Nói sang màn chia đôi »): bài ghi âm cũng dùng ManDoc. Cột trái là đề, thẻ
     tình huống hoặc tài liệu (`DeBaiViet`), cột phải là các câu, mỗi câu một bộ ghi âm; bài nhập vai, trò
     chuyện, tranh luận có thêm chế độ đối đáp với giám khảo AI (DoiDapGiamKhao). */
  const laNoiChia = laNoi;
  const coGiamKhao = laNoi && !!kieuCuaBai(ex);
  const dangGk = coGiamKhao && cheDoGk && !graded;
  const laManDoc = laNgheChia || laVietChia || laNoiChia || (!!ex.readingText && !laNoi && exSkills(ex).includes("Lecture"));
  const coLoiNghe = !!ex.audioUrl && (soTu || loiNgheThu !== undefined);
  const doiChamNoi = Object.values(diemNoi).includes("cho");
  const canLam = laNoi ? autos : ex.questions;
  const mauKn = exSkills(ex).includes("Production orale") ? MAU_NOI : CATS.find((c) => c.skill === catOf(ex));
  const dam = mauKn.dam;
  /* Câu nói tính là đã làm khi đã có bản ghi (diemNoi có khoá, kể cả đang chấm). */
  const xongCau = (q) => (laNoi && q.type === "open" ? q.id in diemNoi : isQuestionAnswered(q, answers));
  const moiCau = (laNoi ? ex.questions : canLam).map((q) => ({ id: q.id, xong: xongCau(q) }));
  const soCauXong = moiCau.filter((c) => c.xong).length;
  const toiCau = (id) => document.getElementById(`cau-${id}`)?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const tiLeDiem = graded && tongDiem > 0 ? score / tongDiem : null;

  const questionCards = ex.questions.map((q, i) => {
    const a = answers[q.id];
    const good = graded && autoQ(q) ? isGood(q) : null;
    const daChon = isQuestionAnswered(q, answers);
    /* Đáp án ngắn (số, giờ, giá) thành ô lớn nằm ngang: bấm dễ, đỡ cuộn. Có ảnh thì giữ danh sách. */
    const oNgan = q.type === "qcm" && q.options.length >= 2 && q.options.length <= 4 && !q.optionImages?.some(Boolean) && q.options.every((o) => String(o).length <= 12);
    return (
      <div key={q.id} id={`cau-${q.id}`} data-cau-id={q.id} className={laManDoc
        ? "rounded-2xl border border-solid bg-surface p-4 shadow-sm transition-colors " + (graded ? (good === true ? "border-ok" : good === false ? "border-danger" : "border-line") : "border-line")
        : "mcf-card rounded-3xl border-2 border-solid bg-surface p-5 shadow-[0_6px_24px_rgba(15,23,42,0.05)] transition-colors " + (graded ? (good === true ? "border-ok" : good === false ? "border-danger" : "border-line") : daChon ? "" : "border-transparent")}
        style={!laManDoc && !graded && daChon ? { borderColor: dam } : undefined}>
        {/* Gợi ý từng bước (07/12, migration 259; 12/12 nút lên cạnh tiêu đề câu): chỉ câu có gợi ý đã duyệt, khoá khi đã nộp. */}
        <NutGoiY qid={q.id} tong={goiY[q.id]} xem={apiGoiY.xemGoiY} khoa={graded || dangCham} mau={dam}
          onMo={(id) => setDaMoGoiY((x) => new Set(x).add(id))}>
        {laManDoc ? (
          <div className="flex items-start gap-2">
            <span className={"shrink-0 text-base font-extrabold tabular-nums " + (good === true ? "text-ok" : good === false ? "text-danger" : "text-primary")}>{i + 1}.</span>
            <p className="m-0 min-w-0 flex-1 text-base font-bold leading-snug text-ink">{choTrong(q.prompt)}</p>
            <span className="shrink-0 rounded-full bg-surface2 px-2 py-0.5 text-[11px] font-bold text-soft">{nhanDang(q)}</span>
          </div>
        ) : (
        <div className="flex items-start gap-3">
          <span key={daChon ? "co" : "chua"} className={"grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-base font-extrabold tabular-nums " + (graded ? (good === true ? "bg-ok text-white" : good === false ? "bg-danger text-white" : "bg-surface2 text-ink") : daChon ? "mcf-nay text-white" : "bg-surface2 text-ink")}
            style={!graded && daChon ? { background: dam } : undefined}>{i + 1}</span>
          <p className="m-0 min-w-0 flex-1 self-center text-base font-bold leading-snug text-ink">{choTrong(q.prompt)}</p>
          <span className="shrink-0 pt-1 text-xs font-semibold text-soft">{laNoi && q.type === "open" ? tr("Nói", "À l'oral", "Speak") : nhanDang(q)}</span>
        </div>
        )}
        </NutGoiY>
        {/* 16/11 (Luyện thi TCF): câu có đoạn nghe riêng (`q.audio`), nghe một lần như đề TCF. */}
        {q.audio && <div className="mb-3"><NgheMotLan src={q.audio} moLai={!!graded} mau={dam} questionId={q.id} /></div>}
        {/* 16/11 (Đọc TCF, lô 51): câu có tài liệu riêng (`q.doc`, HTML do máy dựng soạn, cùng mức tin cậy với
            readingText), như đề Đọc TCF trên máy. Câu hỏi ở trên, tài liệu ở dưới: đọc câu hỏi trước rồi tìm. */}
        {q.doc && (
          <TaiLieuCau html={q.doc} className="mb-3 rounded-2xl border border-solid border-line bg-surface2 px-4 py-3 text-[15px] leading-relaxed text-ink [&_p]:m-0 [&_p+p]:mt-2" />
        )}

        {laVraiFaux(q) ? (
          /* Đúng / Sai (12/12): hai nút lớn nằm ngang. Đúng/sai lấy từ máy chủ như mọi câu qcm. */
          <div role="radiogroup" className="grid grid-cols-2 gap-2">
            {q.options.map((o, j) => {
              const dung = graded ? isGood(q) : null;
              const dapAn = remote?.[q.id]?.expected;
              const tt = !graded ? (j === a ? "chon" : "") : j === a ? (dung ? "dung" : "sai") : !dung && dapAn != null && o === dapAn ? "dung" : "";
              return (
                <button key={j} type="button" role="radio" aria-checked={j === a} disabled={!!graded || dangCham}
                  onClick={() => setAnswers({ ...answers, [q.id]: j })}
                  className={"flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl border-2 border-solid px-3 py-3 font-sans transition-all active:scale-[0.98] disabled:cursor-default "
                    + (tt === "dung" ? "border-ok bg-ok-soft text-ink" : tt === "sai" ? "border-danger bg-danger-soft text-ink" : tt === "chon" ? "text-white" : "border-line bg-surface2 text-ink hover:-translate-y-px")}
                  style={tt === "chon" ? { background: dam, borderColor: dam } : undefined}>
                  <span lang="fr" className="text-base font-extrabold">{j === 0 ? "Vrai" : "Faux"}</span>
                  <span className="text-xs font-semibold opacity-80">{j === 0 ? tr("Đúng", "Vrai", "True") : tr("Sai", "Faux", "False")}</span>
                </button>
              );
            })}
          </div>
        ) : q.type === "qcm" && laManDoc ? (
          <div role="radiogroup" className="grid gap-1">
            {q.options.map((o, j) => {
              let tt = null;
              if (graded) {
                /* Như khối dưới: đúng/sai lấy từ máy chủ, `expected` chỉ có khi học sinh làm sai. */
                const dung = isGood(q);
                const dapAn = remote?.[q.id]?.expected;
                if (j === a) tt = dung ? "dung" : "sai";
                else if (!dung && dapAn != null && o === dapAn) tt = "dapAn";
              }
              return (
                <HangChon key={j} chon={j === a} tt={tt} khoa={!!graded || dangCham} nhan={String.fromCharCode(65 + j)}
                  onChon={() => setAnswers({ ...answers, [q.id]: j })}>
                  <AnhLuaChon q={q} j={j} /> {o === String.fromCharCode(65 + j) ? null : o}
                </HangChon>
              );
            })}
          </div>
        ) : q.type === "qcm" ? (
          <div style={oNgan ? { display: "grid", gap: 8, gridTemplateColumns: `repeat(${q.options.length === 4 ? 2 : q.options.length}, minmax(0, 1fr))` } : { display: "grid", gap: 6 }}>
            {q.options.map((o, j) => {
              let bg = "var(--mcf-surface2)", border = "transparent", icon = null;
              if (graded) {
                /* ══ VÌ SAO KHÔNG DÙNG `q.answer` ══
                 *
                 * Từ migration 022, `answer_key` KHÔNG cấp SELECT cho trình
                 * duyệt, nên với học sinh `q.answer` là `undefined`. Khối cũ so
                 * `j === q.answer` nên KHÔNG Ô NÀO xanh, còn nhánh `else if`
                 * tô ĐỎ ô học sinh chọn — kể cả khi họ làm ĐÚNG. Máy chủ chấm
                 * đúng, màn hình vẽ ngược lại: mọi câu hiện như sai hết.
                 *
                 * Nguồn đúng là kết quả máy chủ: `dung` cho biết đúng/sai,
                 * `dapAn` là đáp án máy chủ gửi kèm (`expected`) và chỉ có mặt
                 * khi học sinh làm SAI — đúng thì không cần, ô họ chọn chính là
                 * đáp án. */
                const dung = isGood(q);
                const dapAn = remote?.[q.id]?.expected;
                if (j === a) {
                  bg = dung ? C.okSoft : C.dangerSoft;
                  border = dung ? C.ok : C.danger;
                  icon = dung ? <CheckCircle2 size={17} color={C.ok} /> : <XCircle size={17} color={C.danger} />;
                } else if (!dung && dapAn != null && o === dapAn) {
                  bg = C.okSoft; border = C.ok; icon = <CheckCircle2 size={17} color={C.ok} />;
                }
              } else if (j === a) { bg = dam; border = dam; }
              const chonChua = j === a && !graded;
              return (
                <button key={j} disabled={!!graded || dangCham} onClick={() => setAnswers({ ...answers, [q.id]: j })}
                  className={graded ? "" : "transition-all duration-150 hover:-translate-y-px hover:shadow-[0_4px_14px_rgba(37,99,235,0.12)]"}
                  style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: oNgan ? "center" : "flex-start", gap: oNgan ? 8 : 10, textAlign: "left",
                    padding: oNgan ? "6px 6px" : "6px 10px", borderRadius: 12, fontSize: 14.5, fontWeight: oNgan || chonChua ? 700 : 500,
                    fontFamily: "inherit", cursor: graded ? "default" : "pointer", background: bg, border: `2px solid ${border}`, color: chonChua ? "#fff" : C.ink,
                    /* Gạch ngang CHỈ khi ô này là lựa chọn SAI. Điều kiện cũ
                       `j !== q.answer` luôn đúng với học sinh (q.answer rỗng),
                       nên ô họ chọn bị gạch cả khi làm đúng — chữ gạch ngang
                       trên một ô đang tô xanh đọc ra hai nghĩa trái nhau. */
                    textDecoration: graded && j === a && !isGood(q) ? "line-through" : "none" }}>
                  <span className={"grid h-6 w-6 shrink-0 place-items-center rounded-md text-[11px] font-extrabold " + (j === a ? (graded ? (isGood(q) ? "bg-ok text-white" : "bg-danger text-white") : "bg-white/25 text-white") : "bg-surface text-soft")}>{String.fromCharCode(65 + j)}</span> <AnhLuaChon q={q} j={j} /> {o === String.fromCharCode(65 + j) ? null : o}<span style={oNgan ? { position: "absolute", top: "50%", right: 6, transform: "translateY(-50%)" } : { marginLeft: "auto" }}>{icon}</span>
                </button>
              );
            })}
          </div>
        ) : q.type === "ordre" ? (
          <OrdreBlocks q={q} value={a || []} readOnly={!!graded} correction={!!graded}
            dapAn={remote?.[q.id]?.expected} dung={graded && remote?.[q.id] ? isGood(q) : undefined}
            onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
        ) : q.type === "apparier" ? (
          <GhepCap q={q} value={a || {}} readOnly={!!graded} correction={!!graded}
            dapAn={remote?.[q.id]?.expected ?? (graded && isGood(q) ? a : undefined)}
            onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
        ) : q.type === "formulaire" ? (
          <DienPhieu q={q} value={a || {}} readOnly={!!graded} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
        ) : q.type === "tableau" ? (
          /* `dapAn`: bảng đáp án của máy chủ (`expected`, chỉ gửi khi câu SAI).
             Làm đúng thì chính ô học sinh chọn là đáp án — truyền `a` vào để
             bảng vẫn đánh dấu xanh thay vì trắng trơn. */
          <TableauCompare q={q} value={a || {}} readOnly={!!graded} correction={!!graded}
            dapAn={remote?.[q.id]?.expected ?? (graded && isGood(q) ? a : undefined)}
            onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
        ) : q.type === "vf" ? (
          <div style={{ display: "grid", gap: 10 }}>
            {laManDoc ? (
              <div role="radiogroup" className="grid gap-1">
                {VF_OPTS.map((o, j) => {
                  let tt = null;
                  if (graded) {
                    const dung = isGood(q);
                    const dapAn = remote?.[q.id]?.expected;
                    if (a?.choice === j) tt = dung ? "dung" : "sai";
                    else if (!dung && dapAn != null && j === Number(dapAn)) tt = "dapAn";
                  }
                  return (
                    <HangChon key={j} chon={a?.choice === j} tt={tt} khoa={!!graded || dangCham}
                      onChon={() => setAnswers({ ...answers, [q.id]: { choice: j, just: j === 2 ? "" : (a?.just || "") } })}>{o}</HangChon>
                  );
                })}
              </div>
            ) : (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {VF_OPTS.map((o, j) => {
                const sel = a?.choice === j;
                let bg = sel ? dam : "var(--mcf-surface2)", border = sel ? dam : "transparent", col = sel ? "#fff" : C.ink;
                if (graded) {
                  /* Cùng lỗi, cùng cách sửa như khối qcm ở trên: với học sinh
                     `q.answer` là undefined từ migration 022. `expected` của
                     câu vf là CHỈ SỐ (0/1/2), không phải chữ. */
                  const dung = isGood(q);
                  const dapAn = remote?.[q.id]?.expected;
                  if (sel) {
                    bg = dung ? C.okSoft : C.dangerSoft;
                    border = dung ? C.ok : C.danger;
                    col = dung ? C.ok : C.danger;
                  } else if (!dung && dapAn != null && j === Number(dapAn)) {
                    bg = C.okSoft; border = C.ok; col = C.ok;
                  }
                }
                return (
                  <button key={j} disabled={!!graded || dangCham}
                    onClick={() => setAnswers({ ...answers, [q.id]: { choice: j, just: j === 2 ? "" : (a?.just || "") } })}
                    style={{ padding: "10px 22px", borderRadius: 999, fontSize: 14.5, fontWeight: 700,
                      cursor: graded ? "default" : "pointer", fontFamily: "inherit",
                      border: `2px solid ${border}`, background: bg, color: col }}>
                    {/* Dấu ✓ đi theo đúng ô được tô xanh ở trên, không theo
                        `q.answer` — với học sinh nó là undefined nên dấu này
                        trước đây không bao giờ hiện. */}
                    {o}
                  </button>
                );
              })}
            </div>
            )}
            {!graded && (a?.choice === 0 || a?.choice === 1) && (
              <textarea lang="fr" value={a?.just || ""}
                placeholder={tr("Giải thích câu trả lời bằng cách trích bài đọc…", "Justifiez votre réponse en citant le texte…", "Justify your answer by quoting the text…")}
                onChange={(e) => setAnswers({ ...answers, [q.id]: { ...a, just: e.target.value } })}
                style={{ ...S.input, minHeight: 60, resize: "vertical" }} />
            )}
            {graded && (
              <div style={{ fontSize: 14 }}>
                {a?.just && <div style={{ fontStyle: "italic" }}>{tr("Căn cứ của tôi: «", "Ma justification : «", "My justification: «")} {a.just} »</div>}
                {q.answer !== 2 && q.justification && (
                  <div style={{ marginTop: 8, background: C.okSoft, border: `1.5px solid ${C.ok}55`, borderRadius: 12, padding: "10px 14px" }}>
                    <strong>{tr("Căn cứ đúng:", "Justification attendue :", "Expected justification:")}</strong> <em>{q.justification}</em>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : q.type === "open" ? (
          <>
            {laNoi ? (
              <div className="grid gap-3">
                {q.audioMau && (
                  <button type="button" onClick={() => new Audio(q.audioMau).play().catch(() => {})}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border-0 bg-surface2 px-3 py-2 font-sans text-sm font-bold text-ink">
                    <Volume2 size={16} /> {tr("Nghe câu mẫu", "Écouter le modèle", "Listen to the model")}
                  </button>
                )}
                {!graded && <GoiYNoi ex={ex} q={q} i={i} />}
                <GhiAmBaiNoi key={luotLai} gon mau={dam} exerciseId={ex.id} cauId={q.id} gioiHanGiay={q.giay > 0 ? Math.min(q.giay, 300) : 120} tuLuc={luotLai} khoa={!!graded} onDiem={baoDiem} nhanXet={!chiVipAi} />
                {chiVipAi && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-solid border-line bg-surface2 px-4 py-3">
                    <p className="m-0 min-w-0 flex-1 text-sm text-ink"><span className="font-extrabold">{tr("AI nhận xét bài nói dành cho VIP", "Commentaire IA de l'oral réservé aux VIP", "AI speaking feedback is for VIP members")}</span><br />
                      <span className="text-soft">{tr("Bạn vẫn ghi âm và nghe lại được. Nâng cấp VIP để AI chấm điểm và nhận xét từng câu.", "Tu peux toujours t'enregistrer et te réécouter. Passe VIP pour une note et un commentaire IA à chaque question.", "You can still record and replay. Go VIP for an AI score and feedback on each answer.")}</span></p>
                    <button type="button" onClick={onMuaVip} className="cursor-pointer rounded-xl border-0 bg-primary px-4 py-2 text-sm font-bold text-white">{tr("Nâng cấp VIP", "Passer VIP", "Go VIP")}</button>
                  </div>
                )}
              </div>
            ) : <>
              {!graded && banTruoc[q.id] && <GoiYVietLai banTruoc={banTruoc[q.id]} />}
              {/* 22/12 (Phần 4): bài Viết có thêm « Viết theo khung dàn ý » (VietTheoKhung), bài nộp vẫn là một văn bản. */}
              {laVietChia
                ? <VietTheoKhung cao level={ex.level} khoaNhap={`${ex.id}:${q.id}`} deBai={`${ex.consigne ?? ""} ${q.prompt ?? ""}`} value={a || ""} readOnly={!!graded} onChange={(html) => setAnswers((cu) => ({ ...cu, [q.id]: html }))} />
                : <KhungViet cao={laVietChia} value={a || ""} readOnly={!!graded} onChange={(html) => setAnswers({ ...answers, [q.id]: html })} />}
            </>}
            {/* 16/11 (Luyện thi TCF): bài Viết TCF chấm theo tiêu chí TCF (cham-tcf), MỘT phiếu cho cả bài,
                đặt dưới câu viết cuối; mỗi câu kèm bài mẫu (thang DELF của NhanXetVietLuyen không áp được). */}
            {graded && !laNoi && LA_VIET_TCF(ex) && baiMau[q.id] && (
              <details className="mt-3 rounded-2xl bg-ok-soft px-4 py-3">
                <summary className="cursor-pointer text-sm font-extrabold text-ink">{tr("Bài mẫu tham khảo", "Copie modèle", "Model answer")}</summary>
                <div lang="fr" className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-ink">{baiMau[q.id]}</div>
              </details>
            )}
            {graded && !laNoi && chiVipAi && luotId && stripHtml(a) !== "" && (LA_VIET_TCF(ex) ? q.id === ex.questions.filter((x) => x.type === "open").at(-1)?.id : true) && (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-solid border-line bg-surface2 px-4 py-3">
                <p className="m-0 min-w-0 flex-1 text-sm text-ink"><span className="font-extrabold">{tr("AI chấm bài dành cho VIP", "Correction IA réservée aux VIP", "AI marking is for VIP members")}</span><br />
                  <span className="text-soft">{tr("Nâng cấp VIP để AI chấm điểm, chỉ lỗi và gợi ý viết lại bài này.", "Passe VIP pour que l'IA note ta copie, relève les erreurs et propose une réécriture.", "Go VIP to get an AI score, error list and rewrite for this answer.")}</span></p>
                <button type="button" onClick={onMuaVip} className="cursor-pointer rounded-xl border-0 bg-primary px-4 py-2 text-sm font-bold text-white">{tr("Nâng cấp VIP", "Passer VIP", "Go VIP")}</button>
              </div>
            )}
            {graded && !laNoi && !chiVipAi && LA_VIET_TCF(ex) && luotId && q.id === ex.questions.filter((x) => x.type === "open").at(-1)?.id && (
              <div className="mt-3 rounded-2xl border border-solid border-line px-4 py-3">
                <p className="m-0 text-sm font-extrabold text-ink">{tr("AI chấm theo tiêu chí TCF", "Correction IA selon les critères du TCF", "AI marking with TCF criteria")}</p>
                <NhanXetTCF key={luotId} attemptId={luotId} luyenTap />
              </div>
            )}
            {graded && !laNoi && !chiVipAi && !LA_VIET_TCF(ex) && luotId && stripHtml(a) !== "" && (
              <NhanXetVietLuyen key={`${luotId}-${q.id}`} attemptId={luotId} questionId={q.id} baiLam={a} level={ex.level}
                banTruoc={banTruoc[q.id]} onVietLai={(g) => vietLai(q.id, g)}
                batBuoc={batBuocVietLai} onDaCham={(lan) => baoLanThu(q.id, lan)} />
            )}
            {/* 06/11: câu VIẾT không còn « đáp án gợi ý » chung của đề; AI chấm và viết lại chính bài
                của học sinh (NhanXetVietLuyen). Câu nói vẫn giữ câu mẫu. */}
            {graded && laNoi && (q.model || baiMau[q.id]) && (
              <div style={{ marginTop: 12, background: C.okSoft, border: `1.5px solid ${C.ok}55`, borderRadius: 12, padding: "12px 15px" }}>
                <strong>{tr("Đáp án gợi ý:", "Réponse suggérée :", "Suggested answer:")}</strong>
                <div style={{ marginTop: 4, fontSize: 14.5, fontStyle: "italic", lineHeight: 1.7 }}>{q.model || baiMau[q.id]}</div>
              </div>
            )}
          </>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <OTraLoi value={a || ""} disabled={!!graded || dangCham} dung={graded && good != null ? good : null}
              banPhimDau={q.type === "fill" || q.type === "conj"} kieuSo={cauKieuSo(q)}
              onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
            {/* Chỉ hiện khi THẬT SỰ có đáp án. `fillAccepted` đọc `q.accepted`,
                mà migration 022 gỡ trường đó khỏi payload của học sinh — khối
                này vì thế từng hiện « Réponse attendue : » rồi bỏ trống. */}
            {graded && (q.type === "fill" || q.type === "conj") && dapAnFill(q) && (
              <div style={{ marginTop: 8, background: C.okSoft, border: `1.5px solid ${C.ok}55`, borderRadius: 10, padding: "7px 12px", fontSize: 13, display: "inline-block" }}>
                <strong style={{ color: C.ok }}>{tr("Đáp án đúng:", "Réponse attendue :", "Expected answer:")}</strong> {String(dapAnFill(q)).split("|").join(" / ")}
              </div>
            )}
            {/* Lời giải thích chỉ hiện khi sai — đó là lúc nó có việc để làm. */}
            {/* 17/12 (chủ dự án): lời giải chỉ gồm « Đáp án: … » nhắc lại đúng ô « Đáp án đúng » ngay bên cạnh, bỏ. */}
            <WrongExplanation show={graded && good === false && !(dapAnFill(q) && /^\s*Đáp án\s*:[^\n]*$/.test(String(q.explanation || "")))} explanation={q.explanation || q.explication || ex.explications} />
          </div>
        )}
      </div>
    );
  });

  /* Thẻ kết quả sau khi chấm: màn cũ đặt dưới câu hỏi, màn Đọc chia đôi đặt đầu khung câu hỏi. */
  const theKetQua = graded ? (
        <div className={"mcf-card overflow-hidden" + (laManDoc ? " mb-5" : " mt-5") + " rounded-3xl bg-surface text-center shadow-md"}>
          <div className="flex flex-wrap items-center justify-center gap-4 px-5 py-5 text-white" style={{ background: mauKn.dai }}>
            <Leon cam={tiLeDiem === null || tiLeDiem >= 0.7 ? "yeah" : "quyet-tam"} size={84} className="shrink-0" />
            <div className="min-w-0 text-left">
              {graded === "timeout" && <p className="m-0 mb-1 text-sm font-bold">{t("exercise.timeout")}</p>}
              <p className="m-0 text-2xl font-extrabold leading-tight">{tongDiem > 0 ? t("exercise.score_result", { score, total: tongDiem }) : t("exercise.finished")}</p>
              {perfect && <p className="m-0 mt-1 text-sm font-semibold">{t("exercise.perfect")}</p>}
              {daMoGoiY.size > 0 && (
                <p className="m-0 mt-1 text-sm font-semibold opacity-90">{tr(`Bạn đã mở gợi ý ở ${daMoGoiY.size} câu: những câu đó bạn chưa hoàn toàn chắc chắn.`, `Indices ouverts pour ${daMoGoiY.size} question(s) : vous n'en étiez pas tout à fait sûr.`, `You opened hints on ${daMoGoiY.size} question(s): you weren't fully sure of those.`)}</p>
              )}
              {xpLuot?.xp > 0 && (
                <p className="m-0 mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-extrabold text-warn shadow-sm">
                  <Zap size={15} className="fill-current" /> +{xpLuot.xp} XP
                </p>
              )}
              {xpLuot && xpLuot.xp === 0 && xpLuot.biCat > 0 && (
                <p className="m-0 mt-2 text-xs font-semibold opacity-90">{tr("Hôm nay bạn đã nhận đủ XP, mai làm tiếp nhé.", "Plafond d'XP du jour atteint, à demain !", "Daily XP limit reached, see you tomorrow!")}</p>
              )}
            </div>
            <HuyHieuHang hang={hangTuTiLe(tiLeDiem)} size={64} />
          </div>
          <div className="flex flex-col items-center px-5 py-5">
          {opens.length > 0 && !laNoi && <p className="m-0 text-sm text-soft">{t("exercise.open_note", { n: opens.length })}</p>}
          {/* Câu sai có nhãn point_gram → gợi ý bài « Học ngữ pháp » (16/10). */}
          <GoiYNguPhap level={ex.level} nhan={autos.filter((q) => q.pointGram && !isGood(q)).map((q) => q.pointGram)} />
          {/* Điểm F chặn bài sau trong cây (03/11): nói rõ vì sao không có nút « Bài tiếp theo ». */}
          {soTu && kyNho && !baiTiep && hangTuTiLe(tiLeDiem) === "F" && (
            <p className="m-0 mt-1 max-w-md text-sm font-semibold text-danger">{tr(`Bài điểm F chưa mở được bài sau. Xem lại lỗi rồi làm lại, đạt từ ${NGUONG_F * 100}% là đi tiếp được.`, `Avec la note F, l'exercice suivant reste fermé. Revoyez vos erreurs et refaites-le : dès ${NGUONG_F * 100} %, vous pourrez continuer.`, `An F doesn't unlock the next exercise. Review your mistakes and try again: from ${NGUONG_F * 100}% you can move on.`)}</p>
          )}
          {/* Màn Đọc chia đôi: hai nút này nằm ở thanh dưới. */}
          {!laManDoc && <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={retry}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-solid border-line bg-surface px-6 py-2.5 font-sans text-sm font-medium text-ink shadow-sm transition-all duration-200 hover:bg-surface2 hover:shadow-md active:scale-95 dark:shadow-none">
              <RotateCcw size={16} /> {t("exercise.retry")}
            </button>
            {baiTiep && vietLaiDaXong && (
              <button type="button" onClick={baiTiep.mo} title={baiTiep.title}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 px-6 py-2.5 font-sans text-sm font-extrabold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 motion-reduce:hover:translate-y-0"
                style={{ background: dam }}>
                {tr("Bài tiếp theo", "Exercice suivant", "Next exercise")} <ArrowRight size={16} />
              </button>
            )}
          </div>}
          {/* Lời nghe và phân tích (04/11): chỉ VIP, server tự kiểm (rpc xem_loi_nghe). */}
          {ex.audioUrl && soTu && !laManDoc && <div className="w-full max-w-3xl"><LoiNgheBai exId={ex.id} onMuaVip={onMuaVip} cau={canLam} dapAn={dapAnQcm} /></div>}
          </div>
        </div>
  ) : null;

  /* Bài Nói: câu ghi âm chưa có bản ghi cũng tính là chưa làm; chưa ghi câu nào thì chặn hẳn. */
  const cauNoi = laNoi ? ex.questions.filter((q) => q.type === "open") : [];
  const soNoiChuaGhi = cauNoi.filter((q) => !(q.id in diemNoi)).length;
  const nopBai = () => {
    if (dangCham) return;
    if (cauNoi.length > 0 && soNoiChuaGhi === cauNoi.length) { setChanNoi(true); return; }
    const n = getUnansweredQuestionsCount(answers, canLam) + soNoiChuaGhi;
    if (n > 0) setConfirmCount(n); else grade(false);
  };
  const hopChanNoi = chanNoi && typeof document !== "undefined" ? createPortal(
    <div className="mcf-float fixed inset-0 z-[9999] grid place-items-center bg-[rgba(15,23,42,.45)] p-4 backdrop-blur-sm" onClick={() => setChanNoi(false)}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="chan-noi-tieu-de" onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-solid border-line bg-surface p-6 text-ink shadow-xl">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-warn-soft text-warn"><Mic size={22} /></span>
        <h3 id="chan-noi-tieu-de" className="m-0 mt-3 font-display text-xl font-extrabold">{tr("Bạn chưa ghi âm câu nào", "Aucun enregistrement", "No recording yet")}</h3>
        <p className="m-0 mt-2 text-sm leading-relaxed text-soft">{tr("Bài nói chỉ hoàn thành khi có bản ghi. Hãy ghi âm ít nhất một câu trả lời rồi bấm « Hoàn thành bài ». Bài chưa ghi âm không được tính XP và không mở bài tiếp theo.", "Enregistrez au moins une réponse avant de terminer. Sans enregistrement, l'exercice ne compte pas (pas d'XP, pas de déblocage).", "Record at least one answer before finishing. Without a recording the exercise doesn't count (no XP, nothing unlocked).")}</p>
        <button type="button" autoFocus onClick={() => { setChanNoi(false); const c = cauNoi.find((q) => !(q.id in diemNoi)); if (c) toiCau(c.id); }}
          className="mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border-0 px-5 font-sans text-sm font-extrabold text-white shadow-md" style={{ background: dam }}>
          <Mic size={16} /> {tr("Quay lại ghi âm", "Enregistrer", "Go record")}
        </button>
      </div>
    </div>, document.body) : null;

  if (laManDoc) {
    return (
      <ManDoc ex={ex} luu={soTu} dam={dam} remaining={!graded ? remaining : null} daNop={!!graded} onThoat={back} apiBaoLoi={apiBaoLoi}
        thanhNghe={laNgheChia ? <AudioBar src={ex.audioLuyen || ex.audioUrl} stickyTop={0} nen={mauKn.dai} dam={dam} luyenTap /> : null}
        tenTrai={laNgheChia ? tr("Lời nghe", "Transcription", "Transcript") : laVietChia || laNoiChia ? tr("Đề bài", "Sujet", "Task") : null}
        tenPhai={laVietChia ? tr("Bài làm", "Votre copie", "Your answer") : laNoiChia ? tr("Bài nói", "À l'oral", "Speaking") : null}
        anHuongDan={laVietChia || laNoiChia}
        tungCau={laNoiChia}
        deTrai={laVietChia || laNoiChia ? <DeBaiViet ex={ex} dam={dam} /> : null}
        phuTrai={laNgheChia && coLoiNghe
          ? <LoiNgheBai key={graded ? "da-nop" : "chua-nop"} exId={ex.id} onMuaVip={onMuaVip} cau={canLam} dapAn={dapAnQcm} truocNop={!graded} thu={loiNgheThu} chiaDoi />
          : null}
        cau={dangGk ? [] : ex.questions.map((q, i) => ({ id: q.id, loai: laNoi && q.type === "open" ? "noi" : laVraiFaux(q) ? "vraiFaux" : q.type, xong: xongCau(q), dung: graded && autoQ(q) ? isGood(q) : undefined, node: questionCards[i] }))}
        tenPhan={ex.title}
        dongDaLam={moiCau.length > 0 ? tr(`Đã làm ${soCauXong} / ${moiCau.length}`, `${soCauXong} / ${moiCau.length} réponses`, `${soCauXong} / ${moiCau.length} answered`) : null}
        dauCauHoi={<>
          {theKetQua}
          {kyNho && !graded && <div className="mb-4"><MeoKyNho ma={kyNho} /></div>}
          {coGiamKhao && !graded && (
            <div role="tablist" className="mb-4 inline-flex rounded-xl bg-surface2 p-1">
              {[[false, tr("Từng câu", "Question par question", "One by one")], [true, tr("Giám khảo AI", "Examinateur IA", "AI examiner")]].map(([gt, nhan]) => (
                <button key={String(gt)} type="button" role="tab" aria-selected={cheDoGk === gt} onClick={() => setCheDoGk(gt)}
                  className={"cursor-pointer rounded-lg border-0 px-3 py-1.5 font-sans text-sm font-bold " + (cheDoGk === gt ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft")}>
                  {nhan}
                </button>
              ))}
            </div>
          )}
          {dangGk && <DoiDapGiamKhao ex={ex} mau={dam} dangNhap={soTu || !!apiGiamKhao} {...(apiGiamKhao ? { api: apiGiamKhao } : {})} />}
          {laVietChia && choSuaTruoc && !graded && !Object.keys(banTruoc).length && (
            <p className="m-0 mb-4 flex items-start gap-2 rounded-2xl bg-warn-soft px-4 py-3 text-[13px] font-semibold leading-relaxed text-ink">
              <RotateCcw size={15} className="mt-0.5 shrink-0 text-warn" />
              {tr("Bạn đã nộp bản đầu của bài này nhưng chưa viết lại. Viết lại, tránh những lỗi đã được chỉ ra lần trước, rồi nộp: lần này được chấm như bản sửa.",
                "Vous avez rendu une première version sans la réécrire. Réécrivez-la d'après la correction précédente, puis renvoyez : elle sera corrigée comme version revue.",
                "You submitted a first version but haven't rewritten it yet. Rewrite it using the previous feedback, then submit: it will be marked as your revised version.")}
            </p>
          )}
        </>}
        nutPhai={dangGk ? null : !graded ? (
          <>
            <button type="button" disabled={dangCham || doiChamNoi} onClick={nopBai}
              className="h-10 shrink-0 rounded-xl border-0 px-4 font-sans text-sm font-extrabold text-white shadow-md transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 sm:px-5"
              style={{ background: dam, opacity: dangCham || doiChamNoi ? 0.6 : 1, cursor: dangCham || doiChamNoi ? "wait" : "pointer" }}>
              {dangCham || doiChamNoi ? tr("Đang chấm…", "Correction en cours…", "Grading…") : laNoi ? tr("Hoàn thành bài", "Terminer", "Finish") : tr("Nộp bài", "Envoyer", "Submit")}
            </button>
            {confirmCount != null && (
              <ConfirmSubmitModal count={confirmCount} onCancel={() => setConfirmCount(null)} onConfirm={() => { setConfirmCount(null); grade(false); }} />
            )}
            {hopChanNoi}
          </>
        ) : (
          <>
            <button type="button" onClick={retry} title={t("exercise.retry")}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-solid border-line bg-surface px-3 font-sans text-sm font-bold text-ink hover:bg-surface2">
              <RotateCcw size={16} /> <span className="hidden sm:inline">{t("exercise.retry")}</span>
            </button>
            {baiTiep && vietLaiDaXong && (
              <button type="button" onClick={baiTiep.mo} title={baiTiep.title}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border-0 px-4 font-sans text-sm font-extrabold text-white shadow-md" style={{ background: dam }}>
                <span className="hidden sm:inline">{tr("Bài tiếp theo", "Exercice suivant", "Next exercise")}</span> <ArrowRight size={16} />
              </button>
            )}
          </>
        )} />
    );
  }

  return (
    <>
      {!zen && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <button style={S.btn(false)} onClick={back}><ChevronLeft size={16} /> {t("practice.back")}</button>
          {kyNho && <MeoKyNho ma={kyNho} />}
        </div>
      )}
    <FocusShell zen={zen} setZen={setZen} title={ex.title} onThoat={toanMan ? back : null}
      hoiRoi={!graded && canLam.length - getUnansweredQuestionsCount(answers, canLam) > 0}
      meta={[...(/^a1-p0-(?!xep-lop)/.test(ex.giaoTrinh?.maBai || "")
        /* 19/12 (chủ dự án): bài nhỏ « Làm quen kỳ thi » hỏi về đề thi bằng tiếng Việt, không phải ngữ pháp. */
        ? [tr("DELF A1 · Tổng quan", "DELF A1 · Présentation", "DELF A1 · Overview")]
        : [ex.level, exSkills(ex).join(" + ")]), tr(`${ex.questions.length} câu`, `${ex.questions.length} questions`, `${ex.questions.length} questions`), ex.timeLimit && !graded ? tr(`Thời gian làm bài: ${ex.timeLimit} phút`, `Temps limite : ${ex.timeLimit} min`, `Time limit: ${ex.timeLimit} min`) : null]}
      answered={canLam.length - getUnansweredQuestionsCount(answers, canLam)} total={canLam.length}
      remaining={!graded ? remaining : null} mau={{ nen: mauKn.dai, dam, Icon: mauKn.Icon }}>
      {/* Thu vào giữa, chừa hai bên (23/10, theo chủ dự án). */}
      <div className="mx-auto max-w-6xl">
      {toanMan && kyNho && <div className="mb-4"><MeoKyNho ma={kyNho} /></div>}
      <BocSoTu bat={soTu} ex={ex} stickyTop={zen ? FOCUS_TOP : 8}>
      {ex.consigne && <KhoiDeBai html={ex.consigne} dam={dam} ex={ex} />}
      {choSuaTruoc && !graded && !Object.keys(banTruoc).length && (
        <p className="m-0 mb-3 flex items-start gap-2 rounded-2xl bg-warn-soft px-4 py-3 text-[13px] font-semibold leading-relaxed text-ink">
          <RotateCcw size={15} className="mt-0.5 shrink-0 text-warn" />
          {tr("Bạn đã nộp bản đầu của bài này nhưng chưa viết lại. Viết lại, tránh những lỗi đã được chỉ ra lần trước, rồi nộp: lần này được chấm như bản sửa.",
            "Vous avez rendu une première version sans la réécrire. Réécrivez-la d'après la correction précédente, puis renvoyez : elle sera corrigée comme version revue.",
            "You submitted a first version but haven't rewritten it yet. Rewrite it using the previous feedback, then submit: it will be marked as your revised version.")}
        </p>
      )}

      {ex.imageUrl && (
        <div style={{ marginBottom: 16 }}>
          <img src={ex.imageUrl} alt="illustration — cliquez pour agrandir" title={tr("Bấm để phóng to", "Cliquez pour agrandir", "Click to enlarge")}
            onClick={() => setImgZoom(true)}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = 0.9)}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = 1)}
            style={{ display: "block", width: "100%", maxWidth: 900, margin: "0 auto", objectFit: "contain",
              borderRadius: 16, border: `1px solid ${C.line}`, boxShadow: "0 3px 12px rgba(17,24,39,.08)",
              cursor: "zoom-in", transition: "opacity .15s ease" }} />
          <div style={{ textAlign: "center", fontSize: 12, color: C.soft, marginTop: 6 }}>{tr("Bấm vào ảnh để phóng to", "Cliquez sur l'image pour l'agrandir", "Click the image to enlarge")}</div>
        </div>
      )}
      {imgZoom && (
        <div onClick={() => setImgZoom(false)}
          style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(0,0,0,.9)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <button onClick={() => setImgZoom(false)} title={tr("Đóng", "Fermer", "Close")}
            style={{ position: "fixed", top: 16, right: 16, zIndex: 401, width: 44, height: 44, borderRadius: 999,
              border: "none", background: "rgba(255,255,255,.15)", color: "#fff", fontSize: 22, fontWeight: 800,
              cursor: "pointer", display: "grid", placeItems: "center" }}>✕</button>
          <img src={ex.imageUrl} alt="illustration agrandie" onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 8, cursor: "zoom-out" }} />
        </div>
      )}

      <SplitPane audioUrl={ex.audioLuyen || ex.audioUrl} readingText={ex.readingText} stickyTop={zen ? FOCUS_TOP : 8} nen={mauKn.dai} dam={dam}>
        {questionCards}
      </SplitPane>
      </BocSoTu>

      {!graded ? (
        <>
        {/* Chừa bên phải cho nút Léon nổi ở góc màn hình khi màn chưa đủ rộng. */}
        <div className="sticky bottom-3 z-20 mt-5 mr-[4.5rem] flex items-center gap-3 rounded-2xl border border-solid border-line bg-surface p-2.5 shadow-lg 2xl:mr-0">
          {moiCau.length > 0 && <span className="shrink-0 pl-1.5 text-sm font-bold tabular-nums text-ink">{tr(`Đã làm ${soCauXong}/${moiCau.length}`, `${soCauXong}/${moiCau.length} réponses`, `${soCauXong}/${moiCau.length} answered`)}</span>}
          {moiCau.length > 1 && moiCau.length <= 30 && (
            <span className="hidden min-w-0 flex-1 flex-wrap gap-1 sm:flex">
              {moiCau.map((c, i) => (
                <button key={c.id} type="button" onClick={() => toiCau(c.id)} aria-label={tr(`Tới câu ${i + 1}`, `Aller à la question ${i + 1}`, `Go to question ${i + 1}`)}
                  className={`grid h-7 w-7 cursor-pointer place-items-center rounded-lg border-0 font-sans text-xs font-bold tabular-nums ${c.xong ? "text-white" : "bg-surface2 text-soft"}`} style={c.xong ? { background: dam } : undefined}>{i + 1}</button>
              ))}
            </span>
          )}
          {!zen && remaining != null && (
            <span className={`ml-auto rounded-xl px-3 py-2 text-base font-extrabold tabular-nums ${remaining <= 60 ? "bg-danger-soft text-danger" : "bg-surface2 text-ink"}`}>{fmtLeft(remaining)}</span>
          )}
          <button type="button" disabled={dangCham || doiChamNoi} className={`${!zen && remaining != null ? "" : "ml-auto"} h-11 shrink-0 rounded-xl border-0 px-4 font-sans text-sm font-extrabold text-white shadow-md sm:px-6 transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0`}
            style={{ background: dam, opacity: dangCham || doiChamNoi ? 0.6 : 1, cursor: dangCham || doiChamNoi ? "wait" : "pointer" }}
            onClick={nopBai}>
            {dangCham || doiChamNoi ? tr("Đang chấm…", "Correction en cours…", "Grading…") : <>{laNoi ? tr("Hoàn thành bài", "Terminer", "Finish") : <><span className="sm:hidden">{tr("Nộp bài", "Envoyer", "Submit")}</span><span className="hidden sm:inline">{t("submit_button")}</span></>}</>}
          </button>
        </div>
        {confirmCount != null && (
          <ConfirmSubmitModal count={confirmCount}
            onCancel={() => setConfirmCount(null)}
            onConfirm={() => { setConfirmCount(null); grade(false); }} />
        )}
        {hopChanNoi}
        </>
      ) : theKetQua}
      </div>
    </FocusShell>
    </>
  );
}


/* ---- Error Boundary : crash hiện hộp lỗi rõ ràng thay vì trang trắng ---- */
class HubErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (this.state.err) {
      return (
        <div className="mcf-card" style={{ ...S.card, borderTop: "4px solid #DE4B4B", padding: 30 }}>
          <div style={{ fontSize: 34, marginBottom: 8 }}>⚠️</div>
          <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 6 }}>Une erreur est survenue dans la Bibliothèque</div>
          <div style={{ fontSize: 13, color: "#DE4B4B", fontFamily: "monospace", background: "var(--mcf-surface2)", borderRadius: 10, padding: "10px 14px", wordBreak: "break-all" }}>
            {String(this.state.err?.message || this.state.err)}
          </div>
          <button onClick={() => this.setState({ err: null })}
            style={{ marginTop: 14, padding: "10px 22px", borderRadius: 999, border: "none", cursor: "pointer",
              background: "var(--mcf-primary)", color: "#fff", fontWeight: 700, fontFamily: "inherit" }}>
            ↻ Réessayer
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function PracticeHub(props) {
  return <HubErrorBoundary><PracticeHubInner {...props} /></HubErrorBoundary>;
}

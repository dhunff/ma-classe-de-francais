import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  X, Highlighter, StickyNote, Languages, PanelRight, Flag, Moon, Sun, LayoutGrid, Lightbulb, Trash2, Eraser,
  BookMarked, ChevronDown, ChevronLeft, ChevronRight, Check, Pencil, Type, CheckCircle2, XCircle,
} from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { docSoTu, themTu, xoaTu, suaDoanTo } from "../../shared/soTu.js";
import { baoLoiBai, LOAI_BAO_LOI } from "../../shared/baoLoiBai.js";
import HoiLeon from "../../shared/HoiLeon.jsx";
import { chiaTaiLieu, TaiLieuThe } from "./TaiLieuThe.jsx";
import DichDe from "./DichDe.jsx";
import { DAU_PHAP } from "./OTraLoi.jsx";
import { useGiuPhongThi } from "../exam/LuotThi.jsx";
import { tachPhanNoi } from "../../shared/phanNoi.js";
import { ThanhBuocNoi } from "./PhanNoi.jsx";

/* Màn làm bài ĐỌC (và NGHE, 09/12 chiều) chia đôi (09/12, theo chủ dự án: lấy BỐ CỤC và TÍNH NĂNG của một màn luyện đọc mẫu,
 * không lấy nhận diện của trang đó). Dùng cho mọi bài có văn bản đọc ở Luyện tập, giáo trình và bài được
 * giao; thi thử giữ tờ đề riêng.
 *
 *   thanh trên  : thoát · màu tô, bút tô, ghi chú, tra nghĩa · « Làm bài » + đồng hồ · ghi chú, cỡ chữ,
 *                 báo lỗi, bản tối (mỗi nút có lời giải thích hai dòng khi rê chuột)
 *   thân        : văn bản | vạch kéo | câu hỏi, cuộn độc lập; bảng Ghi chú trượt ra thành cột thứ ba.
 *                 Điện thoại: hai tab Văn bản / Câu hỏi.
 *   thanh dưới  : lưới câu · tên bài + « Đã làm » (dòng này màn cũ đã có) · dải số câu · nút phải.
 *
 * Bài NGHE (theo chủ dự án, cùng ngày): `thanhNghe` (AudioBar) ở đầu cột trái, `phuTrai` dưới văn bản
 * (lời nghe và phân tích sau khi nộp, LoiNgheBai), `tenTrai` đổi tên tab điện thoại thành « Bài nghe ».
 *
 * Màn này CHỈ là khung: chấm, nộp, đồng hồ, khoá thứ tự, viết lại vẫn ở nơi gọi (PracticeWorkspace,
 * Taking). Nơi gọi truyền `cau` = [{ id, loai, xong, dung?, node }] với node là thẻ câu đã dựng sẵn.
 *
 * Tô màu bằng CSS Custom Highlight API như SoTuMoi (KHÔNG chèn <mark>: văn bản dựng bằng
 * dangerouslySetInnerHTML, sửa DOM ở đó là có ngày React ghi đè). Đoạn tô và ghi chú lưu ở bảng
 * so_tu (loai 'to', cột mau, ghi_chu; migration 274) khi `luu`; không `luu` (khách, giáo viên, trang
 * xem thử) thì chỉ giữ trong phiên. */

/* Hình trong văn bản (01/01/2027): chạm để xem lớn, vì hình ngang có chữ nhỏ không đọc được ở màn điện thoại. */
function HinhLon({ hinh, onDong }) {
  useEffect(() => {
    const f = (e) => { if (e.key === "Escape") { e.stopPropagation(); onDong(); } };
    window.addEventListener("keydown", f, true);
    return () => window.removeEventListener("keydown", f, true);
  }, [onDong]);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tr("Hình phóng to", "Image agrandie", "Enlarged image")} onClick={onDong} className="fixed inset-0 z-[10000] flex overflow-auto bg-surface p-3">
      <img src={hinh.src} alt={hinh.alt} className="m-auto block h-auto w-full min-w-[820px] max-w-[1400px] shrink-0" />
      <button type="button" autoFocus onClick={onDong} aria-label={tr("Đóng hình", "Fermer l'image", "Close image")}
        className="fixed right-3 top-3 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-solid border-line bg-surface text-ink shadow-lg"><X size={20} /></button>
    </div>, document.body);
}

const MAU = ["vang", "xanh", "hong", "tim"];
/* Màu tô cố ý viết thẳng (như SoTuMoi): nền bán trong suốt nằm dưới chữ, đọc được ở cả bản sáng lẫn tối. */
const MAU_NEN = { vang: "rgb(250 204 21 / .45)", xanh: "rgb(56 189 248 / .38)", hong: "rgb(244 114 182 / .38)", tim: "rgb(167 139 250 / .42)" };
/* Chấm màu đặc cho nút chọn (nền bán trong suốt trông đục trên thanh tối). */
const MAU_DAC = { vang: "#FACC15", xanh: "#38BDF8", hong: "#F472B6", tim: "#A78BFA" };
const TEN_MAU = () => ({ vang: tr("Vàng", "Jaune", "Yellow"), xanh: tr("Xanh", "Bleu", "Blue"), hong: tr("Hồng", "Rose", "Pink"), tim: tr("Tím", "Violet", "Purple") });
const CO_CHU = [0.9, 1, 1.15, 1.3];
const TEN_CO = () => [tr("Nhỏ", "Petit", "Small"), tr("Vừa", "Moyen", "Medium"), tr("Lớn", "Grand", "Large"), tr("Rất lớn", "Très grand", "Extra large")];
const LA_HTML = /<\/?(p|strong|em|b|i|u|br|ul|ol|li|h[1-6]|span|div|img|table)\b[^>]*>/i;

const docLS = (k, md) => { try { const v = localStorage.getItem(k); return v == null ? md : JSON.parse(v); } catch { return md; } };
const ghiLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* trình duyệt chặn lưu trữ */ } };
const coHighlight = () => typeof CSS !== "undefined" && "highlights" in CSS && typeof window.Highlight !== "undefined";
const giamChuyenDong = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function timRange(goc, chuoi) {
  const ra = [];
  if (!goc || !chuoi) return ra;
  const w = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const s = n.nodeValue; let i = s.indexOf(chuoi);
    while (i !== -1) {
      const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + chuoi.length); ra.push(r);
      i = s.indexOf(chuoi, i + chuoi.length);
    }
  }
  return ra;
}

/* Câu chứa đoạn vừa quét, để Léon hiểu nghĩa theo ngữ cảnh. */
function cauChua(range, chu) {
  const goc = range?.startContainer?.parentElement?.closest("p, li, td, th, div, h1, h2, h3, h4");
  const doan = (goc?.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!doan) return "";
  const cau = doan.split(/(?<=[.!?…])\s+/).find((c) => c.includes(chu)) ?? doan;
  return cau.length > 220 ? "" : cau;
}

/* Nhãn khối câu theo dạng câu. */
const NHAN_LOAI = () => ({
  qcm: tr("Chọn đáp án đúng", "Choisissez la bonne réponse", "Choose the correct answer"),
  vf: tr("Đúng, sai hay không có thông tin", "Vrai, faux ou on ne sait pas", "True, false or not given"),
  vraiFaux: tr("Đúng hay sai?", "Vrai ou faux ?", "True or false?"),
  fill: tr("Điền vào chỗ trống", "Complétez", "Fill in the blanks"),
  conj: tr("Chia động từ", "Conjuguez", "Conjugate"),
  tableau: tr("Đánh dấu OUI hoặc NON", "Cochez OUI ou NON", "Tick OUI or NON"),
  ordre: tr("Sắp xếp lại cho đúng thứ tự", "Remettez dans l'ordre", "Put in order"),
  open: tr("Viết câu trả lời", "Rédigez votre réponse", "Write your answer"),
  noi: tr("Ghi âm câu trả lời", "Enregistrez votre réponse", "Record your answer"),
  apparier: tr("Ghép cặp", "Associez", "Match"),
  formulaire: tr("Điền phiếu", "Remplissez le formulaire", "Fill in the form"),
});

/* Nút có lời giải thích hai dòng (tiêu đề + mô tả) khi rê chuột hoặc chọn bằng bàn phím. */
/* 19/12: lời giải thích hiện theo STATE, không theo :hover/:focus-within của CSS. Bấm « Thoát » thì nút còn giữ
   tiêu điểm trong lúc chuyển trang, nên bản CSS cũ để lại bóng tối kẹt trên màn hình. Bấm là ẩn và nhả tiêu điểm. */
function NutGiai({ tieuDe, moTa, onClick, bat = false, canTrai = false, children, className = "", ...con }) {
  const [hien, setHien] = useState(false);
  return (
    <span className="relative inline-flex" onMouseEnter={() => setHien(true)} onMouseLeave={() => setHien(false)}>
      <button type="button" aria-pressed={bat} aria-label={tieuDe}
        onClick={(e) => { setHien(false); e.currentTarget.blur(); onClick?.(e); }}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setHien(true); }} onBlur={() => setHien(false)}
        onKeyDown={(e) => { if (e.key === "Escape") setHien(false); }}
        className={"grid h-9 min-w-9 cursor-pointer place-items-center rounded-xl border-0 px-2 font-sans text-sm font-bold transition-colors "
          + (bat ? "bg-primary-soft text-primary" : "bg-transparent text-soft hover:bg-surface2 hover:text-ink") + " " + className} {...con}>
        {children}
      </button>
      <span role="tooltip" className={"pointer-events-none absolute top-full z-[70] mt-2 w-60 rounded-xl bg-ink px-3 py-2 text-left shadow-lg " + (hien ? "block " : "hidden ") + (canTrai ? "left-0" : "right-0")}>
        <span className="block text-[13px] font-extrabold text-bg">{tieuDe}</span>
        <span className="mt-0.5 block text-xs font-medium leading-snug text-bg opacity-80">{moTa}</span>
      </span>
    </span>
  );
}

function ChamMau({ mau, to = false }) {
  return <span aria-hidden className={"block shrink-0 rounded-full border border-solid border-line " + (to ? "h-5 w-5" : "h-4 w-4")} style={{ background: MAU_DAC[mau] }} />;
}

/* Cột trái của bài VIẾT ở màn chia đôi (Luyện tập và bài được giao dùng chung): đề trong khung « Đề bài »,
   ảnh minh hoạ, rồi tài liệu kèm (readingText) nếu có. Nội dung do giáo viên soạn, cùng mức tin cậy với KhoiDeBai. */
export function DeBaiViet({ ex, dam = "var(--mcf-primary)" }) {
  return (
    <>
      {ex.consigne && (
        <div className="rounded-2xl border border-solid border-line bg-surface px-5 py-4">
          <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white" style={{ background: dam }}>{tr("Đề bài", "Sujet", "Task")}</span>
          <div className="mt-2 text-[16.5px] leading-relaxed text-ink [&_p]:m-0 [&_p+p]:mt-2" dangerouslySetInnerHTML={{ __html: ex.consigne }} />
          <DichDe ex={ex} />
        </div>
      )}
      {ex.imageUrl && (
        <img src={ex.imageUrl} alt="" className="mt-5 mx-auto block h-auto max-w-full rounded-2xl border border-solid border-line object-contain" />
      )}
      {ex.readingText && (/<[a-z][^>]*>/i.test(ex.readingText)
        ? <div className="mcf-van-ban mt-5 text-ink" style={{ lineHeight: 1.85, fontSize: 16.5 }} dangerouslySetInnerHTML={{ __html: ex.readingText }} />
        : <div className="mt-5 text-ink" style={{ whiteSpace: "pre-wrap", lineHeight: 1.85, fontSize: 16 }}>{ex.readingText}</div>)}
    </>
  );
}

/* Đầu tờ bài một cột: tên bài, rồi lời đề. Bài viết một câu (`dinh`) thì lời đề dính ở đầu trang khi cuộn (máy tính). */
function DauDe({ ex, dam, dinh }) {
  return (
    <>
      <h1 lang="fr" className="m-0 font-display text-2xl font-extrabold leading-tight text-ink sm:text-[28px]" style={{ textWrap: "balance" }}>{ex.title}</h1>
      {ex.consigne && (
        <div className={"mb-5 mt-3 border-0 border-b border-solid border-line bg-surface pb-4 pt-2" + (dinh ? " lg:sticky lg:top-0 lg:z-20 lg:max-h-[40vh] lg:overflow-y-auto" : "")}>
          <p className="m-0 text-sm font-extrabold" style={{ color: dam }}>{tr("Đề bài", "Sujet", "Task")}</p>
          <div lang="fr" className="mt-1 text-[17px] font-medium leading-[1.75] text-ink sm:text-lg sm:leading-[1.7] [&_p]:m-0 [&_p+p]:mt-2" dangerouslySetInnerHTML={{ __html: ex.consigne }} />
          <DichDe ex={ex} />
        </div>
      )}
    </>
  );
}

export default function ManDoc({
  ex, luu = false, dam = "var(--mcf-primary)", cau = [], remaining = null, daNop = false,
  onThoat, moTaThoat = null, tenPhan, dongDaLam = null, nutPhai = null, dauCauHoi = null, cuoiCauHoi = null, apiBaoLoi = baoLoiBai,
  thanhNghe = null, phuTrai = null, tenTrai = null, leon = true,
  /* Bài VIẾT (10/12, chủ dự án: « phần Viết cũng bố cục như nghe với đọc »): `deTrai` thay văn bản đọc ở
     cột trái (đề bài, tài liệu), `anHuongDan` bỏ khối consigne ở cột phải vì đề đã nằm bên trái,
     `tenPhai` đổi tên tab điện thoại « Câu hỏi » (thành « Bài làm »). */
  deTrai = null, anTieuDe = false, anHuongDan = false, tenPhai = null,
  /* Bài Ngữ pháp, Từ vựng, Dịch… (22/12, chủ dự án: « đồng bộ phần làm bài màu tím giống mấy bài còn lại »):
     đề chỉ một câu ngắn, nên điện thoại vào thẳng tab Câu hỏi và nhắc lại đề ngay trên câu đầu. */
  vaoCauTruoc = false,
  /* 22/12 (chủ dự án: « thêm hỏi lại khi thoát giữa chừng cho mọi bài »): `hoiThoat` = đã làm dở, chưa nộp. Nút ✕ và
     nút Back của trình duyệt mở hộp hỏi; đóng tab thì trình duyệt tự hỏi. `loiThoat` nói điều gì xảy ra với bài. */
  hoiThoat = false, loiThoat = null,
  /* Trang bài GIÁO TRÌNH (11/12, chủ dự án: « có công cụ hỗ trợ như bài kỹ năng không », « vào học giáo trình
     không hiện sidebar »): `motTrang` = một cột duy nhất là `deTrai` (nội dung bài), không cột câu hỏi, không tab,
     không lưới câu; `tieuDeGiua` thay chữ « Làm bài » giữa thanh trên. `apiBaoLoi={null}` ẩn nút Báo lỗi.
     Không có câu (`cau` rỗng) thì hộp Báo lỗi bỏ ô chọn câu, báo lỗi về cả bài. */
  motTrang = false, tieuDeGiua = null, giuaChan = null,
  /* `deGon`: bài chỉ có lời đề (chiCoDe), một cột, không tab, không vạch kéo. */
  deGon = false,
  /* Bài NÓI (17/12, chủ dự án): `tungCau` = mỗi lần MỘT câu (một câu hỏi giám khảo, một lượt nhập vai), có nút
     câu trước / câu tiếp; bài chỉ một câu thì không hiện điều hướng câu nào cả. */
  tungCau = false,
  /* Bài Nói NHIỀU PHẦN (01/01/2027, chủ dự án): `cau` mang `deGoc` (đề nguyên văn) thì ManDoc tự tách phần theo tiền tố
     (shared/phanNoi.js): thanh bước trên đầu, số câu đếm trong phần, thanh đáy chia cụm. `deTrai` là hàm thì nhận
     { phan, phanDang, cauDang, onCau, onGhiAm } (null khi bài một phần). `nopCuoi` = { bam, khoa, chu } ở câu cuối. */
  nopCuoi = null,
}) {
  const vanRef = useRef(null);       // văn bản đọc
  const cauRef = useRef(null);       // khối câu hỏi
  const cuonCauRef = useRef(null);   // khung cuộn câu hỏi
  const chiaRef = useRef(null);      // vùng hai cột (đo khi kéo vạch)
  const [ds, setDs] = useState([]);  // dòng so_tu của bài: đoạn tô, ghi chú, từ trong sổ
  const [mau, setMau] = useState(() => (MAU.includes(docLS("mcf-doc-mau", "vang")) ? docLS("mcf-doc-mau", "vang") : "vang"));
  const [cheDo, setCheDo] = useState(null);       // null | 'but' | 'ghi' | 'tra'
  const cheDoRef = useRef(null); cheDoRef.current = cheDo;
  const [thanh, setThanh] = useState(null);       // { chu, ngu, x, y }
  const [soan, setSoan] = useState(null);         // { chu, ghiChu, id? }
  const [moGhiChu, setMoGhiChu] = useState(false);
  /* Léon nằm trong bảng ghi chú (09/12): tab 'ghi' | 'leon'; cauLeon = { cau, n } gửi luôn khi n đổi. */
  const [tabGC, setTabGC] = useState("ghi");
  const [cauLeon, setCauLeon] = useState(null);
  const [mo, setMo] = useState(null);             // popover đang mở: 'mau' | 'co' | 'luoi' | null
  const [co, setCo] = useState(() => { const v = docLS("mcf-doc-co", null); return v && CO_CHU[v.k] ? v : { k: 1, vung: "ca" }; });
  const [moBaoLoi, setMoBaoLoi] = useState(false);
  const [dangHoiThoat, setDangHoiThoat] = useState(false);
  useGiuPhongThi(hoiThoat, () => setDangHoiThoat(true));
  const [tab, setTab] = useState(thanhNghe || vaoCauTruoc || deGon ? "cau" : "van");   // điện thoại: 'van' | 'cau'
  const [chia, setChia] = useState(() => { const v = Number(docLS("mcf-doc-chia", 50)); return v >= 30 && v <= 70 ? v : 50; });
  const [cauDang, setCauDang] = useState(cau[0]?.id ?? null);
  const [toi, setToi] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("mcf-dark-root"));
  const [loi, setLoi] = useState("");
  const [baoNhanh, setBaoNhanh] = useState("");

  useEffect(() => ghiLS("mcf-doc-mau", mau), [mau]);
  useEffect(() => ghiLS("mcf-doc-co", co), [co]);
  useEffect(() => ghiLS("mcf-doc-chia", chia), [chia]);
  useEffect(() => { if (!baoNhanh) return undefined; const t = setTimeout(() => setBaoNhanh(""), 3200); return () => clearTimeout(t); }, [baoNhanh]);

  /* Bản tối đi theo App (class trên <html>), nút chỉ phát sự kiện. */
  useEffect(() => {
    const ob = new MutationObserver(() => setToi(document.documentElement.classList.contains("mcf-dark-root")));
    ob.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => ob.disconnect();
  }, []);

  useEffect(() => {
    if (!luu) return undefined;
    let con = true;
    docSoTu(ex.id).then((d) => { if (con) d ? setDs(d) : setLoi(tr("Không đọc được đoạn tô và ghi chú đã lưu.", "Impossible de lire vos surlignages et notes.", "Could not load your highlights and notes.")); });
    return () => { con = false; };
  }, [ex.id, luu]);

  /* Tô lại sau MỖI lần dựng: câu hỏi dựng lại thì text node cũ mất, range theo. */
  useEffect(() => {
    if (!coHighlight()) return;
    const goc = [vanRef.current, cauRef.current];
    const tim = (chuoi) => goc.flatMap((g) => timRange(g, chuoi));
    for (const m of MAU) CSS.highlights.set(`mcf-doc-${m}`, new window.Highlight(...ds.filter((d) => d.loai === "to" && (d.mau || "vang") === m).flatMap((d) => tim(d.tu))));
    CSS.highlights.set("mcf-doc-ghi", new window.Highlight(...ds.filter((d) => d.loai === "to" && d.ghi_chu).flatMap((d) => tim(d.tu))));
    CSS.highlights.set("mcf-doc-tu", new window.Highlight(...ds.filter((d) => d.loai === "tu").flatMap((d) => tim(d.tu))));
  });
  useEffect(() => () => { if (coHighlight()) for (const k of [...MAU.map((m) => `mcf-doc-${m}`), "mcf-doc-ghi", "mcf-doc-tu"]) CSS.highlights.delete(k); }, []);

  /* ── Ghi, sửa, xoá đoạn tô ── */
  const ghiDong = useCallback(async (dong) => {
    setLoi("");
    if (!luu) { const d = { id: `tam-${Date.now()}-${Math.random()}`, exercise_id: ex.id, nghia: null, ghi_chu: null, mau: null, ...dong }; setDs((x) => [d, ...x]); return d; }
    const d = await themTu({ exerciseId: ex.id, tenBai: ex.title, loai: dong.loai, tu: dong.tu, ghiChu: dong.ghi_chu, mau: dong.mau });
    if (!d) { setLoi(tr("Chưa lưu được, thử lại nhé.", "Échec de l'enregistrement, réessayez.", "Could not save, try again.")); return null; }
    setDs((x) => [d, ...x]);
    return d;
  }, [ex.id, ex.title, luu]);

  const suaDong = async (id, moi) => {
    setLoi("");
    if (luu && !String(id).startsWith("tam-")) {
      const d = await suaDoanTo(id, { ghiChu: moi.ghi_chu, mau: moi.mau });
      if (!d) { setLoi(tr("Chưa lưu được, thử lại nhé.", "Échec de l'enregistrement, réessayez.", "Could not save, try again.")); return false; }
    }
    setDs((x) => x.map((d) => (d.id === id ? { ...d, ...moi } : d)));
    return true;
  };

  const xoaDong = async (id) => {
    if (luu && !String(id).startsWith("tam-") && !(await xoaTu(id))) { setLoi(tr("Chưa xoá được, thử lại nhé.", "Échec de la suppression.", "Could not delete.")); return; }
    setDs((x) => x.filter((d) => d.id !== id));
  };

  const daToCua = (chu) => ds.find((d) => d.loai === "to" && d.tu === chu);
  const to = async (chu, m = mau) => {
    const cu = daToCua(chu);
    if (cu) { if ((cu.mau || "vang") !== m) await suaDong(cu.id, { mau: m }); return; }
    await ghiDong({ loai: "to", tu: chu.slice(0, 300), mau: m });
  };
  const moSoan = (chu) => {
    const cu = daToCua(chu);
    setTabGC("ghi");
    setSoan({ chu, ghiChu: cu?.ghi_chu ?? "", id: cu?.id });
    setMoGhiChu(true);
  };
  const luuSoan = async () => {
    if (!soan) return;
    const ok = soan.id ? await suaDong(soan.id, { ghi_chu: soan.ghiChu.trim() || null }) : !!(await ghiDong({ loai: "to", tu: soan.chu.slice(0, 300), mau, ghi_chu: soan.ghiChu.trim() || null }));
    if (ok) setSoan(null);
  };
  const traNghia = (chu, ngu) => {
    const cauHoi = ngu && ngu !== chu
      ? tr(`Trong câu « ${ngu} », « ${chu} » nghĩa là gì?`, `Dans la phrase « ${ngu} », que signifie « ${chu} » ?`, `In the sentence "${ngu}", what does "${chu}" mean?`)
      : tr(`« ${chu} » nghĩa là gì?`, `Que signifie « ${chu} » ?`, `What does "${chu}" mean?`);
    if (!leon) return;
    setMoGhiChu(true); setTabGC("leon"); setSoan(null);
    setCauLeon((x) => ({ cau: cauHoi, n: (x?.n ?? 0) + 1 }));
  };
  const ghiSoTu = async (chu) => {
    if (await ghiDong({ loai: "tu", tu: chu.slice(0, 120) })) setBaoNhanh(tr("Đã ghi vào sổ từ.", "Ajouté au carnet.", "Added to your word list."));
  };

  /* Quét chữ trong văn bản hoặc câu hỏi → thanh thao tác, hoặc làm ngay theo chế độ đang bật. */
  useEffect(() => {
    let hen = null;
    const xet = () => {
      const sel = window.getSelection();
      const chu = sel?.toString().replace(/\s+/g, " ").trim();
      const trong = (n) => [vanRef.current, cauRef.current].some((g) => g && g.contains(n));
      if (!chu || chu.length > 300 || !sel.rangeCount || !trong(sel.anchorNode) || !trong(sel.focusNode)) { setThanh(null); return; }
      const range = sel.getRangeAt(0);
      const r = range.getBoundingClientRect();
      const ngu = cauChua(range, chu);
      const cd = cheDoRef.current;
      if (cd) {
        sel.removeAllRanges(); setThanh(null);
        if (cd === "but") to(chu); else if (cd === "ghi") moSoan(chu); else traNghia(chu, ngu);
        return;
      }
      setThanh({ chu, ngu, x: r.left + r.width / 2, y: r.top, duoi: r.bottom });
    };
    const sau = () => { clearTimeout(hen); hen = setTimeout(xet, 0); };
    /* Điện thoại: tay cầm chọn chữ không phát touchend sau khi kéo, nên nghe selectionchange (chờ tay dừng). */
    const cham = window.matchMedia?.("(pointer: coarse)").matches;
    const doi = () => { clearTimeout(hen); hen = setTimeout(xet, 450); };
    document.addEventListener("mouseup", sau);
    document.addEventListener("keyup", sau);
    if (cham) document.addEventListener("selectionchange", doi);
    return () => { clearTimeout(hen); document.removeEventListener("mouseup", sau); document.removeEventListener("keyup", sau); document.removeEventListener("selectionchange", doi); };
  }); // dựng lại mỗi lần để `to`, `moSoan` thấy ds mới nhất

  /* Vừa nộp: kết quả nằm đầu khung câu hỏi, đưa học sinh tới đó. */
  useEffect(() => {
    if (!daNop) return;
    setTab("cau");
    cuonCauRef.current?.scrollTo({ top: 0, behavior: giamChuyenDong() ? "auto" : "smooth" });
  }, [daNop]);

  /* Bấm ra ngoài thì đóng popover (màu, cỡ chữ, lưới câu). */
  useEffect(() => {
    if (!mo) return undefined;
    const ngoai = (e) => { if (!e.target.closest?.("[data-pop]")) setMo(null); };
    document.addEventListener("pointerdown", ngoai);
    return () => document.removeEventListener("pointerdown", ngoai);
  }, [mo]);

  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") { setMo(null); setThanh(null); setMoBaoLoi(false); setDangHoiThoat(false); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  /* Câu đang xem: câu đầu tiên còn nằm trong nửa trên khung câu hỏi. */
  useEffect(() => {
    const goc = cuonCauRef.current;
    if (!goc || typeof IntersectionObserver === "undefined") return undefined;
    const thay = new Map();
    const ob = new IntersectionObserver((es) => {
      for (const e of es) thay.set(e.target.dataset.docCau, e.isIntersecting);
      const dau = cau.find((c) => thay.get(String(c.id)));
      if (dau) setCauDang(dau.id);
    }, { root: goc, rootMargin: "0px 0px -55% 0px" });
    goc.querySelectorAll("[data-doc-cau]").forEach((n) => ob.observe(n));
    return () => ob.disconnect();
  }, [cau.map((c) => c.id).join("|")]); // eslint-disable-line react-hooks/exhaustive-deps

  const toiCau = (id) => {
    setTab("cau"); setMo(null);
    requestAnimationFrame(() => document.getElementById(`doc-cau-${id}`)?.scrollIntoView({ block: "start", behavior: giamChuyenDong() ? "auto" : "smooth" }));
    setCauDang(id);
  };
  const toiDoan = (chu) => {
    const trongVan = timRange(vanRef.current, chu)[0];
    const r = trongVan ?? timRange(cauRef.current, chu)[0];
    if (!r) return;
    setTab(trongVan ? "van" : "cau");
    requestAnimationFrame(() => r.startContainer.parentElement?.scrollIntoView({ block: "center", behavior: giamChuyenDong() ? "auto" : "smooth" }));
  };

  /* Vạch kéo đổi độ rộng hai cột (máy tính). */
  const keo = (e) => {
    const goc = chiaRef.current;
    if (!goc) return;
    e.preventDefault();
    const rect = goc.getBoundingClientRect();
    const di = (ev) => setChia(Math.round(Math.min(70, Math.max(30, ((ev.clientX - rect.left) / rect.width) * 100))));
    const thoi = () => { window.removeEventListener("pointermove", di); window.removeEventListener("pointerup", thoi); document.body.style.userSelect = ""; };
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", di);
    window.addEventListener("pointerup", thoi);
  };

  const motLan = tungCau && cau.length > 1;
  const phan = motLan ? tachPhanNoi(cau, (c) => c.deGoc) : null;
  /* Chọn đề (bốc hai chọn một) đổi id của câu đang mở: đứng yên ở chỗ cũ thay vì nhảy về câu đầu. */
  const viTri = useRef(0);
  const dayCau = phan ? phan.flatMap((p) => p.cau) : cau;
  const timK = dayCau.findIndex((c) => c.id === cauDang);
  const kDang = timK >= 0 ? timK : Math.min(viTri.current, Math.max(0, dayCau.length - 1));
  useEffect(() => { viTri.current = kDang; }, [kDang]);
  const idDang = motLan ? dayCau[kDang]?.id : cauDang;
  const phanDang = phan?.find((p) => p.cau.some((c) => c.id === idDang)) ?? null;
  /* Sang phần khác: điện thoại mở tab Đề bài trước, vì mỗi phần có hướng dẫn và tài liệu riêng. */
  const sangPhan = (so) => {
    const p = phan.find((x) => x.so === so);
    setCauDang((p.cau.find((c) => !c.xong) ?? p.cau[0]).id); setTab("van"); setMo(null);
  };
  const sangCau = (id) => {
    const p = phan?.find((x) => x.cau.some((c) => c.id === id));
    setCauDang(id);
    if (p && p !== phanDang) setTab("van");
  };
  const deCotTrai = typeof deTrai === "function" ? deTrai(phan ? { phan, phanDang: phanDang.so, cauDang: idDang, onCau: (id) => toiCau(id), onGhiAm: () => setTab("cau") } : null) : deTrai;
  const soTrongPhan = (id) => { const p = phan?.find((x) => x.cau.some((c) => c.id === id)); return p ? [p.so, p.cau.findIndex((c) => c.id === id) + 1] : null; };
  const coSoCau = cau.length > 0 && !((tungCau || deGon) && cau.length <= 1);
  const motCau = deGon && cau.length === 1;
  const nhom = useMemo(() => {
    const ra = [];
    cau.forEach((c, i) => {
      const cuoi = ra[ra.length - 1];
      if (cuoi && cuoi.loai === c.loai) cuoi.cau.push({ ...c, so: i + 1 });
      else ra.push({ loai: c.loai, cau: [{ ...c, so: i + 1 }] });
    });
    return ra;
  }, [cau]);

  const [hinhLon, setHinhLon] = useState(null);
  const dongHinh = useCallback(() => setHinhLon(null), []);
  const kVan = co.vung === "cau" ? 1 : CO_CHU[co.k];
  const kCau = co.vung === "van" && !deGon ? 1 : CO_CHU[co.k];
  const laHtml = LA_HTML.test(String(ex.readingText ?? ""));
  /* Bài nhiều tài liệu: mỗi Document một thẻ; câu hỏi đang xem nói « Document N » thì thẻ đó sáng lên. */
  const chiaTL = useMemo(() => (laHtml && !deTrai && !thanhNghe ? chiaTaiLieu(ex.readingText) : null), [ex.readingText, laHtml, deTrai, thanhNghe]);
  const [soTLDang, setSoTLDang] = useState(null);
  useEffect(() => {
    if (!chiaTL) return;
    const m = (document.getElementById(`doc-cau-${cauDang}`)?.textContent || "").match(/(?:Document|Texte|Doc\.?)\s*(\d+)/i);
    setSoTLDang(m ? m[1] : null);
  }, [cauDang, chiaTL]);
  /* Bấm hoặc chọn đáp án ở một câu cũng làm thẻ tài liệu của câu đó sáng lên (khung ngắn không cuộn được). */
  useEffect(() => {
    const goc = cauRef.current;
    if (!chiaTL || !goc) return undefined;
    const bat = (e) => {
      const m = (e.target.closest?.("[data-doc-cau]")?.textContent || "").match(/(?:Document|Texte|Doc\.?)\s*(\d+)/i);
      if (m) setSoTLDang(m[1]);
    };
    goc.addEventListener("focusin", bat); goc.addEventListener("pointerdown", bat);
    return () => { goc.removeEventListener("focusin", bat); goc.removeEventListener("pointerdown", bat); };
  }, [chiaTL]);
  const ghiChu = ds.filter((d) => d.loai === "to" && d.ghi_chu);
  const doanTo = ds.filter((d) => d.loai === "to" && !d.ghi_chu);
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const nhanLoai = NHAN_LOAI();
  const tenMau = TEN_MAU();
  const nutThanh = "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 font-sans text-xs font-bold text-bg hover:bg-white/15";
  const congCuTrai = [
    { ma: "but", Icon: Highlighter, tieuDe: tr("Bút tô", "Surligneur", "Highlighter"), moTa: tr("Bật rồi quét chữ là tô luôn bằng màu đang chọn.", "Activez-le, puis sélectionnez du texte pour le surligner.", "Turn on, then select text to highlight it at once.") },
    { ma: "ghi", Icon: StickyNote, tieuDe: tr("Ghi chú", "Notes", "Notes"), moTa: tr("Bật rồi quét chữ là mở ô ghi chú cho đoạn đó.", "Activez-le, puis sélectionnez un passage pour l'annoter.", "Turn on, then select a passage to add a note.") },
    leon && { ma: "tra", Icon: Languages, tieuDe: tr("Tra nghĩa", "Sens d'un mot", "Look up"), moTa: tr("Bật rồi quét một từ là hỏi Léon nghĩa của từ đó trong câu.", "Activez-le, puis sélectionnez un mot pour demander son sens à Léon.", "Turn on, then select a word to ask Léon what it means here."), chu: tr("Tra nghĩa", "Sens", "Look up") },
  ].filter(Boolean);

  /* Cột trước (bên trái máy tính) mang độ rộng kéo được. Bài đọc: văn bản | câu hỏi. Bài nghe (09/12, chủ dự án:
     « câu ngay dưới audio bên trái, trans bên phải »): thanh nghe + câu hỏi | lời nghe. */
  /* Bài nghe không có gì cho cột lời nghe (bài được giao chưa chấm, khách): một cột, không tab. */
  const motCot = !!thanhNghe && !phuTrai;
  const coTruoc = motCot || motTrang ? " lg:flex-1" : " lg:flex-none lg:basis-[var(--chia)]";
  const cotVan = (
    <section key="van" aria-label={tenTrai ?? tr("Văn bản", "Texte", "Text")}
      className={(tab === "van" ? "flex" : "hidden") + " min-h-0 min-w-0 flex-1 flex-col lg:flex" + (thanhNghe ? " bg-surface2" : coTruoc)}>
      <div className={"mcf-scroll min-h-0 flex-1 overflow-y-auto" + (chiaTL ? " bg-surface2" : "")}
        onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()} onCut={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}>
        <div className={"mx-auto px-5 py-6 sm:px-8 " + (motTrang ? "max-w-none" : "max-w-3xl")}>
          {ex.audioUrl && !thanhNghe && (
            <audio controls controlsList="nodownload noplaybackrate" onContextMenu={(e) => e.preventDefault()} src={ex.audioLuyen || ex.audioUrl} className="mb-4 w-full" />
          )}
          {ex.imageUrl && !deTrai && <img src={ex.imageUrl} alt="" className="mb-4 mx-auto block h-auto max-w-full rounded-2xl border border-solid border-line object-contain" />}
          {!anTieuDe && <h1 lang="fr" className="m-0 mb-4 font-display text-2xl font-extrabold leading-tight text-ink" style={{ textWrap: "balance" }}>{ex.title}</h1>}
          {/* Nội dung do giáo viên soạn, cùng mức tin cậy với consigne vốn đã dựng bằng HTML. */}
          <div ref={vanRef} lang="fr" onClick={(e) => { if (e.target.tagName === "IMG") setHinhLon({ src: e.target.src, alt: e.target.alt }); }}>
            {deTrai ? <div style={{ zoom: kVan }}>{deCotTrai}</div> : (!ex.readingText ? null : chiaTL
              ? <TaiLieuThe chia={chiaTL} co={15.5 * kVan} dangSo={soTLDang} />
              : laHtml
              ? <div className="mcf-van-ban text-ink" style={{ lineHeight: 1.85, fontSize: 16.5 * kVan }} dangerouslySetInnerHTML={{ __html: ex.readingText }} />
              : <div className="text-ink" style={{ whiteSpace: "pre-wrap", lineHeight: 1.85, fontSize: 16 * kVan }}>{ex.readingText}</div>)}
            {phuTrai && <div className="[&>section:first-child]:mt-0" style={{ zoom: kVan }}>{phuTrai}</div>}
          </div>
          {laHtml && /<img\b/i.test(ex.readingText) && <p className="m-0 mt-3 text-sm font-semibold text-soft">{tr("Chạm vào hình để xem lớn.", "Touchez l'image pour l'agrandir.", "Tap the picture to enlarge it.")}</p>}
          {hinhLon && <HinhLon hinh={hinhLon} onDong={dongHinh} />}
        </div>
      </div>
    </section>
  );
  const vach = (
    <div key="vach" role="separator" aria-orientation="vertical" aria-label={tr("Kéo để đổi độ rộng hai cột", "Glisser pour redimensionner", "Drag to resize")}
      aria-valuenow={chia} aria-valuemin={30} aria-valuemax={70} tabIndex={0} onPointerDown={keo}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") setChia((x) => Math.max(30, x - 5)); if (e.key === "ArrowRight") setChia((x) => Math.min(70, x + 5)); }}
      className="group relative hidden w-3 shrink-0 cursor-col-resize touch-none bg-transparent lg:block">
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line transition-colors group-hover:bg-primary" />
      <span className="absolute left-1/2 top-1/2 h-10 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-line-strong transition-colors group-hover:bg-primary" />
    </div>
  );
  /* Bài nghe: thanh nghe nằm đầu cột câu hỏi và KHÔNG ẩn theo tab trên điện thoại (đang đọc lời nghe vẫn
     điều khiển được audio); chỉ phần câu hỏi cuộn bên dưới nó theo tab. */
  const cotCau = (
    <section key="cau" aria-label={tenPhai ?? tr("Câu hỏi", "Questions", "Questions")}
      className={(tab === "cau" ? "flex flex-1" : thanhNghe ? "flex flex-none" : "hidden") + " min-h-0 min-w-0 flex-col lg:flex" + (deGon ? " bg-surface sm:bg-bg" : " bg-surface") + (thanhNghe ? coTruoc : " flex-1")}>
      {thanhNghe && <div className="shrink-0 px-3 py-3 sm:px-5 lg:px-6 lg:pb-0 lg:pt-5 [&>*]:!mb-0">{thanhNghe}</div>}
      <div ref={cuonCauRef} className={"mcf-scroll min-h-0 flex-1 overflow-y-auto" + (thanhNghe && tab !== "cau" ? " max-lg:hidden" : "")}>
        <div className={deGon ? "mx-auto min-h-full max-w-4xl bg-surface sm:border-0 sm:border-x sm:border-solid sm:border-line sm:py-4" : ""}>
        <div ref={cauRef} className="px-4 py-5 sm:px-8 lg:px-10" style={{ zoom: kCau }}>
          {deGon && !daNop && <DauDe ex={ex} dam={dam} dinh={motCau && cau[0].loai === "open"} />}
          {dauCauHoi}
          {deGon && daNop && <DauDe ex={ex} dam={dam} dinh={false} />}
          {!deGon && ex.consigne && (!anHuongDan || vaoCauTruoc) && (
            <div className={(vaoCauTruoc ? "lg:hidden " : "") + "mb-5 flex items-start gap-3 rounded-2xl border border-solid border-line bg-surface px-4 py-3"}>
              <Lightbulb size={18} className="mt-0.5 shrink-0 text-warn" />
              <div className="min-w-0">
                <p className="m-0 text-xs font-extrabold uppercase tracking-wide text-soft">{tr("Hướng dẫn làm bài", "Consigne", "Instructions")}</p>
                <div lang="fr" className="mt-1 text-[15px] font-semibold leading-relaxed text-ink [&_p]:m-0" dangerouslySetInnerHTML={{ __html: ex.consigne }} />
                <DichDe ex={ex} />
              </div>
            </div>
          )}
          {motLan ? (() => {
            const k = kDang, c = dayCau[k];
            const iP = phan ? phanDang.cau.indexOf(c) : -1;
            const phanSau = phan && iP === phanDang.cau.length - 1 ? phan[phan.indexOf(phanDang) + 1] : null;
            const nut = "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-0 px-4 font-sans text-sm font-bold disabled:cursor-default disabled:opacity-40";
            return (
              <section className="mb-6">
                <div className="mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 px-1">
                  <h3 className="m-0 text-lg font-extrabold tabular-nums text-ink">{phan
                    ? tr(`Phần ${phanDang.so} · Câu ${iP + 1}/${phanDang.cau.length}`, `Partie ${phanDang.so} · Question ${iP + 1}/${phanDang.cau.length}`, `Part ${phanDang.so} · Question ${iP + 1}/${phanDang.cau.length}`)
                    : tr(`Câu ${k + 1}`, `Question ${k + 1}`, `Question ${k + 1}`)}</h3>
                  {nhanLoai[c.loai] && <span className="text-[15px] text-soft">{nhanLoai[c.loai]}</span>}
                </div>
                {phan && (
                  <div className="no-scrollbar mb-3 flex gap-1 overflow-x-auto md:hidden">
                    {phanDang.cau.map((x, i) => <NutSo key={x.id} c={x} so={i + 1} phan={phanDang.so} dang={x.id === c.id} daNop={daNop} dam={dam} onClick={() => toiCau(x.id)} />)}
                  </div>
                )}
                {/* Giữ MỌI câu trong cây (chỉ ẩn), để bộ ghi âm đang ghi hay bản ghi vừa nạp không mất khi chuyển câu. */}
                <div className={TO_GIAY}>{cau.map((x) => <div key={x.id} id={`doc-cau-${x.id}`} hidden={x.id !== c.id}>{x.node}</div>)}</div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <button type="button" className={nut + " bg-surface text-ink"} disabled={k === 0} onClick={() => sangCau(dayCau[k - 1].id)}>
                    <ChevronLeft size={16} />{tr("Câu trước", "Précédente", "Previous")}
                  </button>
                  {phan && nopCuoi && k === dayCau.length - 1 ? (
                    <button type="button" className={nut + " text-white"} style={{ background: dam }} disabled={nopCuoi.khoa} onClick={nopCuoi.bam}>{nopCuoi.chu}<Check size={16} /></button>
                  ) : (
                    <button type="button" className={nut + " text-white"} style={{ background: dam }} disabled={k === dayCau.length - 1} onClick={() => sangCau(dayCau[k + 1].id)}>
                      {phanSau ? tr(`Sang Phần ${phanSau.so}`, `Vers la partie ${phanSau.so}`, `Go to Part ${phanSau.so}`) : tr("Câu tiếp", "Suivante", "Next")}<ChevronRight size={16} />
                    </button>
                  )}
                </div>
              </section>
            );
          })() : nhom.map((g) => {
            const a = g.cau[0].so, b = g.cau[g.cau.length - 1].so;
            return (
              <section key={`${g.loai}-${a}`} className="mb-6">
                {!motCau && <div className="mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 px-1">
                  <h3 className="m-0 text-lg font-extrabold text-ink">
                    {b > a ? tr(`Câu ${a} đến ${b}`, `Questions ${a} à ${b}`, `Questions ${a} to ${b}`) : tr(`Câu ${a}`, `Question ${a}`, `Question ${a}`)}
                  </h3>
                  {nhanLoai[g.loai] && <span className="text-[15px] text-soft">{nhanLoai[g.loai]}</span>}
                </div>}
                {!daNop && g.cau.some((c) => c.dau) && <ThanhDau />}
                <div className={motCau ? "" : TO_GIAY}>
                  {g.cau.map((c, k) => (
                    <div key={c.id} id={`doc-cau-${c.id}`} data-doc-cau={c.id} className={"scroll-mt-14 " + (k ? "border-0 border-t border-solid border-line" : "")}
                      onFocusCapture={() => setCauDang(c.id)} onPointerDown={() => setCauDang(c.id)}>
                      {c.node}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
          {cuoiCauHoi}
        </div>
        </div>
      </div>
    </section>
  );

  return (
    <div data-man-doc className="fixed inset-0 z-50 flex flex-col bg-bg text-ink" style={{ "--mau-kn": dam }}>
      <style>{MAU.map((m) => `::highlight(mcf-doc-${m}){background-color:${MAU_NEN[m]};color:inherit}`).join("")
        + "::highlight(mcf-doc-ghi){text-decoration:underline 2px dotted currentColor;text-underline-offset:4px}"
        + "::highlight(mcf-doc-tu){text-decoration:underline 2px rgb(14 165 233);text-underline-offset:3px}"}</style>

      {/* ── Thanh trên ── */}
      <header className="relative flex h-14 shrink-0 items-center gap-1.5 border-0 border-b border-solid border-line bg-surface px-2 sm:gap-2 sm:px-3">
        <NutGiai tieuDe={tr("Thoát", "Quitter", "Exit")} moTa={moTaThoat ?? tr("Về danh sách bài. Câu trả lời chưa nộp sẽ không được lưu.", "Retour à la liste. Les réponses non envoyées ne sont pas gardées.", "Back to the list. Unsubmitted answers are not kept.")} onClick={() => (hoiThoat ? setDangHoiThoat(true) : onThoat?.())} canTrai
          className="border border-solid border-line">
          <X size={18} />
        </NutGiai>
        <div className="ml-1 hidden items-center gap-0.5 rounded-2xl border border-solid border-line p-0.5 md:flex">
          <span data-pop className="relative inline-flex">
            <NutGiai tieuDe={tr("Màu tô", "Couleur", "Colour")} moTa={tr("Chọn màu cho bút tô và cho nút tô trên thanh thao tác.", "Choisissez la couleur du surligneur.", "Choose the highlighter colour.")} canTrai
              onClick={() => setMo((x) => (x === "mau" ? null : "mau"))} bat={mo === "mau"} aria-haspopup="true">
              <span className="flex items-center gap-1"><ChamMau mau={mau} /><ChevronDown size={13} /></span>
            </NutGiai>
            {mo === "mau" && (
              <div className="absolute left-0 top-full z-[70] mt-2 flex gap-1 rounded-2xl border border-solid border-line bg-surface p-2 shadow-lg">
                {MAU.map((m) => (
                  <button key={m} type="button" onClick={() => { setMau(m); setMo(null); }} aria-label={tenMau[m]} title={tenMau[m]}
                    className={"grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 " + (m === mau ? "bg-surface2" : "bg-transparent hover:bg-surface2")}>
                    <span className="grid h-6 w-6 place-items-center rounded-full" style={{ background: MAU_DAC[m], color: "#111827" /* dấu chọn tối trên chấm màu sáng, cả bản tối */ }}>{m === mau && <Check size={13} />}</span>
                  </button>
                ))}
              </div>
            )}
          </span>
          {congCuTrai.map(({ ma, Icon, tieuDe, moTa, chu }) => (
            <NutGiai key={ma} tieuDe={tieuDe} moTa={moTa} canTrai bat={cheDo === ma} onClick={() => setCheDo((x) => (x === ma ? null : ma))}>
              <span className="flex items-center gap-1.5"><Icon size={17} />{chu && <span className="hidden text-xs uppercase tracking-wide xl:inline">{chu}</span>}</span>
            </NutGiai>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
          <p className="m-0 truncate text-sm font-extrabold text-ink">{tieuDeGiua ?? (daNop ? tr("Xem lại", "Correction", "Review") : tr("Làm bài", "En cours", "In progress"))}</p>
          {remaining != null && !daNop && (
            <span className={"shrink-0 rounded-lg px-2 py-1 text-sm font-extrabold tabular-nums " + (remaining <= 60 ? "bg-danger-soft text-danger" : "bg-surface2 text-ink")}>{fmt(remaining)}</span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <NutGiai tieuDe={tr("Highlight / Ghi chú", "Surlignage / Notes", "Highlight / Notes")} moTa={tr("Mở bảng ghi chú và các đoạn đã tô của bài này.", "Ouvrir vos notes et passages surlignés.", "Open your notes and highlighted passages.")}
            bat={moGhiChu} onClick={() => setMoGhiChu((x) => !x)}><PanelRight size={18} /></NutGiai>
          <span data-pop className="relative inline-flex">
            <NutGiai tieuDe={tr("Cỡ chữ", "Taille du texte", "Text size")} moTa={tr("Chọn cỡ chữ và vùng áp dụng.", "Choisir la taille et la zone concernée.", "Choose the size and where it applies.")}
              bat={mo === "co"} onClick={() => setMo((x) => (x === "co" ? null : "co"))}><Type size={18} /></NutGiai>
            {mo === "co" && (
              <div className="absolute right-0 top-full z-[70] mt-2 w-64 rounded-2xl border border-solid border-line bg-surface p-3 shadow-lg">
                <p className="m-0 mb-2 text-xs font-extrabold uppercase tracking-wide text-soft">{tr("Cỡ chữ", "Taille", "Size")}</p>
                <div className="grid grid-cols-4 gap-1">
                  {CO_CHU.map((k, i) => (
                    <button key={k} type="button" onClick={() => setCo((x) => ({ ...x, k: i }))} title={TEN_CO()[i]} aria-pressed={co.k === i}
                      className={"h-10 cursor-pointer rounded-xl border-0 font-sans font-extrabold " + (co.k === i ? "bg-primary text-on-primary" : "bg-surface2 text-ink hover:bg-primary-soft")}
                      style={{ fontSize: 12 + i * 2.5 }}>A</button>
                  ))}
                </div>
                {!motTrang && !deGon && <>
                <p className="m-0 mb-2 mt-3 text-xs font-extrabold uppercase tracking-wide text-soft">{tr("Áp dụng cho", "Appliquer à", "Apply to")}</p>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface2 p-1">
                  {[["van", tr("Văn bản", "Texte", "Text")], ["cau", tr("Câu hỏi", "Questions", "Questions")], ["ca", tr("Cả hai", "Les deux", "Both")]].map(([v, n]) => (
                    <button key={v} type="button" onClick={() => setCo((x) => ({ ...x, vung: v }))} aria-pressed={co.vung === v}
                      className={"h-8 cursor-pointer rounded-lg border-0 font-sans text-xs font-bold " + (co.vung === v ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft")}>{n}</button>
                  ))}
                </div>
                </>}
              </div>
            )}
          </span>
          {apiBaoLoi && <NutGiai tieuDe={tr("Báo lỗi / Góp ý", "Signaler / Suggérer", "Report / Feedback")} moTa={tr("Gửi phản hồi về câu hỏi hoặc bài này cho FRACILE.", "Envoyer un retour sur une question ou cet exercice.", "Send feedback about a question or this exercise.")}
            onClick={() => setMoBaoLoi(true)}><Flag size={18} /></NutGiai>}
          <NutGiai tieuDe={toi ? tr("Bản sáng", "Mode clair", "Light mode") : tr("Bản tối", "Mode sombre", "Dark mode")} moTa={tr("Đổi màu nền cho dễ đọc. Áp cho cả ứng dụng.", "Changer le fond pour mieux lire. S'applique partout.", "Switch the background for easier reading. Applies everywhere.")}
            onClick={() => window.dispatchEvent(new CustomEvent("mcf-doi-giao-dien"))}>{toi ? <Sun size={18} /> : <Moon size={18} />}</NutGiai>
        </div>
      </header>

      {phan && <ThanhBuocNoi phan={phan} phanDang={phanDang.so} level={ex.level} onChon={sangPhan} />}

      {/* ── Tab điện thoại ── Bài nghe: cột câu hỏi (có thanh nghe) đứng trước, lời nghe sau. */}
      <div className={(motCot || motTrang || deGon ? "hidden" : "flex") + " shrink-0 gap-1 border-0 border-b border-solid border-line bg-surface p-1.5 lg:hidden"} role="tablist">
        {(thanhNghe
          ? [["cau", tr("Câu hỏi", "Questions", "Questions")], ["van", tenTrai ?? tr("Lời nghe", "Transcription", "Transcript")]]
          : [["van", tenTrai ?? tr("Văn bản", "Texte", "Text")], ["cau", tenPhai ?? tr("Câu hỏi", "Questions", "Questions")]]).map(([v, n]) => (
          <button key={v} type="button" role="tab" aria-selected={tab === v} onClick={() => setTab(v)}
            className={"h-9 flex-1 cursor-pointer rounded-xl border-0 font-sans text-sm font-bold " + (tab === v ? "bg-primary-soft text-primary" : "bg-transparent text-soft")}>{n}</button>
        ))}
      </div>

      {loi && <p className="m-0 shrink-0 bg-danger-soft px-4 py-2 text-sm font-semibold text-danger">{loi}</p>}

      {/* ── Thân ── */}
      <div className="relative flex min-h-0 flex-1">
        <div ref={chiaRef} className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row" style={{ "--chia": `${chia}%` }}>
          {motTrang ? cotVan : motCot || deGon ? cotCau : thanhNghe ? <>{cotCau}{vach}{cotVan}</> : <>{cotVan}{vach}{cotCau}</>}
        </div>

        {/* ── Bảng ghi chú: cột thứ ba (máy tính), phủ lên trên (điện thoại) ── */}
        {moGhiChu && (
          <aside aria-label={tr("Ghi chú", "Notes", "Notes")}
            className="absolute inset-y-0 right-0 z-20 flex w-full max-w-sm flex-col border-0 border-l border-solid border-line bg-surface shadow-xl lg:static lg:z-auto lg:w-96 lg:shadow-none">
            <div className="flex shrink-0 items-center justify-between gap-2 border-0 border-b border-solid border-line px-4 py-3">
              {leon ? (
                <div className="flex gap-1 rounded-full bg-surface2 p-1" role="tablist">
                  {[["ghi", tr("Ghi chú", "Notes", "Notes")], ["leon", tr("Hỏi Léon", "Léon", "Ask Léon")]].map(([v, n]) => (
                    <button key={v} type="button" role="tab" aria-selected={tabGC === v} onClick={() => setTabGC(v)}
                      className={"h-8 cursor-pointer rounded-full border-0 px-3.5 font-sans text-sm font-extrabold " + (tabGC === v ? "bg-primary-soft text-primary" : "bg-transparent text-soft hover:text-ink")}>{n}</button>
                  ))}
                </div>
              ) : <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-extrabold text-primary">{tr("Ghi chú", "Notes", "Notes")}</span>}
              <button type="button" onClick={() => { setMoGhiChu(false); setSoan(null); }} aria-label={tr("Đóng", "Fermer", "Close")}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink"><X size={16} /></button>
            </div>
            {/* Léon luôn gắn khi bảng mở (ẩn bằng CSS ở tab Ghi chú) để không mất câu đang chờ trả lời. */}
            {leon && <div className={(tabGC === "leon" ? "flex" : "hidden") + " min-h-0 flex-1 flex-col"}><HoiLeon nhung cauGui={cauLeon} /></div>}
            <div className={"mcf-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4" + (leon && tabGC === "leon" ? " hidden" : "")}>
              {soan && (
                <form className="mb-4 rounded-2xl border border-solid border-line bg-surface2 p-3" onSubmit={(e) => { e.preventDefault(); luuSoan(); }}>
                  <p lang="fr" className="m-0 mb-2 border-0 border-l-4 border-solid pl-2 text-sm italic text-ink" style={{ borderColor: MAU_DAC[mau] }}>« {soan.chu} »</p>
                  <textarea autoFocus value={soan.ghiChu} maxLength={300} rows={3} onChange={(e) => setSoan((x) => ({ ...x, ghiChu: e.target.value }))}
                    placeholder={tr("Nội dung ghi chú…", "Votre note…", "Your note…")}
                    className="block w-full resize-y rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm text-ink" />
                  <div className="mt-2 flex justify-end gap-2">
                    <button type="button" onClick={() => setSoan(null)} className="h-9 cursor-pointer rounded-xl border-0 bg-transparent px-3 font-sans text-sm font-bold text-soft hover:text-ink">{tr("Huỷ", "Annuler", "Cancel")}</button>
                    <button type="submit" disabled={!soan.ghiChu.trim()} className="h-9 cursor-pointer rounded-xl border-0 bg-primary px-4 font-sans text-sm font-bold text-on-primary disabled:cursor-default disabled:opacity-50">{tr("Lưu ghi chú", "Enregistrer", "Save note")}</button>
                  </div>
                </form>
              )}

              {ghiChu.length > 0 ? (
                <ul className="m-0 grid list-none gap-2 p-0">
                  {ghiChu.map((d) => (
                    <li key={d.id} className="rounded-2xl border border-solid border-line p-3">
                      <button type="button" onClick={() => toiDoan(d.tu)} className="block w-full cursor-pointer border-0 bg-transparent p-0 text-left font-sans">
                        <span lang="fr" className="block border-0 border-l-4 border-solid pl-2 text-xs italic text-soft" style={{ borderColor: MAU_DAC[d.mau || "vang"] }}>« {d.tu} »</span>
                        <span className="mt-1.5 block whitespace-pre-line break-words text-sm text-ink">{d.ghi_chu}</span>
                      </button>
                      <div className="mt-2 flex justify-end gap-1">
                        <button type="button" onClick={() => setSoan({ chu: d.tu, ghiChu: d.ghi_chu, id: d.id })} title={tr("Sửa", "Modifier", "Edit")}
                          className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:bg-surface2 hover:text-ink"><Pencil size={14} /></button>
                        <button type="button" onClick={() => xoaDong(d.id)} title={tr("Xoá", "Supprimer", "Delete")}
                          className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:bg-danger-soft hover:text-danger"><Trash2 size={14} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : !soan && (
                <div className="flex flex-col items-center px-2 pt-6 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary"><StickyNote size={22} /></span>
                  <p className="m-0 mt-3 text-base font-extrabold text-ink">{tr("Chưa có ghi chú", "Aucune note", "No notes yet")}</p>
                  <p className="m-0 mt-1 text-sm text-soft">{tr("Ghi chú đã lưu sẽ hiện ở đây để bạn xem lại và chỉnh sửa.", "Vos notes apparaîtront ici pour les relire et les modifier.", "Saved notes appear here so you can review and edit them.")}</p>
                  <ol className="m-0 mt-4 grid w-full list-none gap-2 rounded-2xl bg-surface2 p-3 text-left">
                    {[tr("Quét đoạn bạn muốn ghi chú trong bài đọc.", "Sélectionnez le passage à annoter.", "Select the passage you want to note."),
                      tr("Trên thanh thao tác vừa hiện ra, chọn Ghi chú rồi nhập nội dung.", "Dans la barre qui apparaît, choisissez Note puis écrivez.", "In the bar that appears, choose Note and type it.")].map((b, i) => (
                      <li key={i} className="flex gap-2 text-sm text-ink">
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-surface text-[11px] font-extrabold text-soft">{i + 1}</span>{b}
                      </li>
                    ))}
                  </ol>
                  <p className="m-0 mt-3 text-xs text-soft">{tr("Muốn ghi chú liên tục? Bật Ghi chú trên thanh công cụ trước khi quét.", "Plusieurs notes d'affilée ? Activez Notes dans la barre d'outils avant de sélectionner.", "Many notes in a row? Turn on Notes in the toolbar before selecting.")}</p>
                </div>
              )}

              {doanTo.length > 0 && (
                <div className="mt-6">
                  <p className="m-0 mb-2 text-xs font-extrabold uppercase tracking-wide text-soft">{tr("Đoạn đã tô", "Passages surlignés", "Highlighted passages")}</p>
                  <ul className="m-0 grid list-none gap-1.5 p-0">
                    {doanTo.map((d) => (
                      <li key={d.id} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-surface2">
                        <ChamMau mau={d.mau || "vang"} />
                        <button type="button" onClick={() => toiDoan(d.tu)} lang="fr" className="min-w-0 flex-1 cursor-pointer truncate border-0 bg-transparent p-0 text-left font-sans text-sm text-ink">{d.tu}</button>
                        <button type="button" onClick={() => moSoan(d.tu)} title={tr("Thêm ghi chú", "Ajouter une note", "Add a note")}
                          className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:text-ink"><StickyNote size={13} /></button>
                        <button type="button" onClick={() => xoaDong(d.id)} title={tr("Bỏ tô", "Effacer", "Remove")}
                          className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:text-danger"><Eraser size={13} /></button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {!luu && <p className="m-0 mt-6 text-xs text-soft">{tr("Ghi chú ở chế độ này chỉ giữ tới khi rời bài.", "Ici, les notes ne sont gardées que jusqu'à la sortie.", "In this mode, notes are kept only until you leave.")}</p>}
            </div>
          </aside>
        )}
      </div>

      {/* ── Thanh dưới ── chừa bên phải cho nút Léon nổi. */}
      <footer className="relative flex h-16 shrink-0 items-center gap-2 border-0 border-t border-solid border-line bg-surface pl-2 pr-[4.75rem] sm:gap-3 sm:pl-3" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        {coSoCau && <span data-pop className="relative inline-flex">
          <button type="button" onClick={() => setMo((x) => (x === "luoi" ? null : "luoi"))} aria-label={tr("Danh sách câu", "Liste des questions", "Question list")} aria-expanded={mo === "luoi"}
            className={"grid h-10 w-10 cursor-pointer place-items-center rounded-xl border-0 " + (mo === "luoi" ? "bg-primary-soft text-primary" : "bg-transparent text-soft hover:bg-surface2")}><LayoutGrid size={19} /></button>
          {mo === "luoi" && (
            <div className="absolute bottom-full left-0 z-[70] mb-2 w-72 rounded-2xl border border-solid border-line bg-surface p-3 shadow-lg">
              {(phan ?? [{ so: 0, cau }]).map((p) => (
                <div key={p.so} className={p.so > 0 ? "[&+&]:mt-3" : ""}>
                  {p.so > 0 && <p className="m-0 mb-1.5 text-xs font-extrabold text-soft">{tr(`Phần ${p.so}`, `Partie ${p.so}`, `Part ${p.so}`)}</p>}
                  <div className="grid grid-cols-6 gap-1.5">
                    {p.cau.map((c, i) => <NutSo key={c.id} c={c} so={i + 1} phan={p.so} dang={c.id === idDang} daNop={daNop} dam={dam} onClick={() => toiCau(c.id)} to />)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </span>}
        <div className="hidden min-w-0 max-w-[15rem] sm:block">
          {tenPhan !== "" && <p lang="fr" className="m-0 truncate text-sm font-extrabold text-ink">{tenPhan ?? ex.title}</p>}
          {dongDaLam && <p className="m-0 truncate text-xs text-soft">{dongDaLam}</p>}
        </div>
        <nav aria-label={tr("Số câu", "Questions", "Questions")} className={(coSoCau ? "md:flex" : "") + " hidden min-w-0 flex-1 justify-center"}>
          <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-solid border-line p-1">
            {phan
              /* Màn vừa: chỉ cụm của phần đang làm; màn rộng: đủ ba cụm, có vạch ngăn. */
              ? phan.map((p, n) => (
                <div key={p.so} role="group" aria-label={tr(`Phần ${p.so}`, `Partie ${p.so}`, `Part ${p.so}`)}
                  className={"shrink-0 items-center gap-0.5 " + (p === phanDang ? "flex" : "hidden min-[1400px]:flex") + (n ? " min-[1400px]:ml-1 min-[1400px]:border-0 min-[1400px]:border-l min-[1400px]:border-solid min-[1400px]:border-line min-[1400px]:pl-2" : "")}>
                  <span className={"px-1.5 text-xs font-extrabold " + (p === phanDang ? "text-ink" : "text-soft")}>P{p.so}</span>
                  {p.cau.map((c, i) => <NutSo key={c.id} c={c} so={i + 1} phan={p.so} dang={c.id === idDang} daNop={daNop} dam={dam} onClick={() => toiCau(c.id)} />)}
                </div>
              ))
              : cau.map((c, i) => <NutSo key={c.id} c={c} so={i + 1} dang={c.id === idDang} daNop={daNop} dam={dam} onClick={() => toiCau(c.id)} />)}
          </div>
        </nav>
        {giuaChan && <div className="hidden min-w-0 flex-1 justify-center px-2 sm:flex">{giuaChan}</div>}
        <div className="ml-auto flex shrink-0 items-center gap-2">{nutPhai}</div>
      </footer>

      {/* ── Thanh thao tác khi quét chữ ── */}
      {thanh && createPortal(
        <div onMouseDown={(e) => e.preventDefault()} role="toolbar"
          className="fixed z-[60] flex -translate-x-1/2 -translate-y-full items-center gap-0.5 rounded-xl bg-ink p-1 shadow-lg"
          style={{ left: Math.max(150, Math.min(window.innerWidth - 150, thanh.x)), top: Math.max(56, thanh.y - 8) }}>
          {MAU.map((m) => (
            <button key={m} type="button" onClick={() => { to(thanh.chu, m); setMau(m); window.getSelection()?.removeAllRanges(); setThanh(null); }}
              aria-label={tr(`Tô ${tenMau[m]}`, `Surligner en ${tenMau[m]}`, `Highlight ${tenMau[m]}`)} title={tenMau[m]}
              className="grid h-8 w-7 cursor-pointer place-items-center rounded-lg border-0 bg-transparent hover:bg-white/15">
              <span className="block h-4 w-4 rounded-full" style={{ background: MAU_DAC[m] }} />
            </button>
          ))}
          <span aria-hidden className="mx-1 h-5 w-px bg-white/25" />
          <button type="button" className={nutThanh} onClick={() => { moSoan(thanh.chu); window.getSelection()?.removeAllRanges(); setThanh(null); }}><StickyNote size={14} />{tr("Ghi chú", "Note", "Note")}</button>
          {leon && <button type="button" className={nutThanh} onClick={() => { traNghia(thanh.chu, thanh.ngu); window.getSelection()?.removeAllRanges(); setThanh(null); }}><Languages size={14} />{tr("Tra nghĩa", "Sens", "Look up")}</button>}
          {thanh.chu.length <= 120 && (
            <button type="button" className={nutThanh + " max-sm:hidden"} onClick={() => { ghiSoTu(thanh.chu); window.getSelection()?.removeAllRanges(); setThanh(null); }}><BookMarked size={14} />{tr("Sổ từ", "Carnet", "Words")}</button>
          )}
          {daToCua(thanh.chu) && (
            <button type="button" className={nutThanh} onClick={() => { xoaDong(daToCua(thanh.chu).id); window.getSelection()?.removeAllRanges(); setThanh(null); }}><Eraser size={14} />{tr("Bỏ tô", "Effacer", "Remove")}</button>
          )}
        </div>, document.body)}

      {baoNhanh && createPortal(
        <p role="status" className="fixed bottom-24 left-1/2 z-[60] m-0 -translate-x-1/2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-bg shadow-lg">{baoNhanh}</p>, document.body)}

      {moBaoLoi && apiBaoLoi && <BaoLoi ex={ex} cau={cau} soTrongPhan={soTrongPhan} cauDang={idDang} api={apiBaoLoi} onDong={() => setMoBaoLoi(false)} />}
      {/* Hết giờ tự nộp trong lúc hộp đang mở thì `hoiThoat` tắt và hộp tự đóng. */}
      {dangHoiThoat && hoiThoat && createPortal(
        <div className="mcf-float fixed inset-0 z-[9999] grid place-items-center bg-[rgba(15,23,42,.45)] p-4 backdrop-blur-sm" onClick={() => setDangHoiThoat(false)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="hoi-thoat-tieu-de" aria-describedby="hoi-thoat-mo-ta" onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-solid border-line bg-surface p-6 text-ink shadow-xl">
            <h3 id="hoi-thoat-tieu-de" className="m-0 font-display text-xl font-extrabold">{tr("Bạn đang làm dở, thoát bài này?", "Exercice en cours : quitter ?", "Exercise in progress: leave?")}</h3>
            <p id="hoi-thoat-mo-ta" className="m-0 mt-2 text-sm leading-relaxed text-soft">{loiThoat ?? tr("Câu trả lời chưa nộp sẽ không được lưu.", "Les réponses non envoyées ne seront pas gardées.", "Answers you haven't submitted won't be saved.")}</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => { setDangHoiThoat(false); onThoat?.(); }}
                className="h-11 cursor-pointer rounded-xl border border-solid border-line bg-surface px-4 font-sans text-sm font-bold text-ink hover:bg-surface2">{tr("Thoát", "Quitter", "Leave")}</button>
              <button type="button" autoFocus onClick={() => setDangHoiThoat(false)}
                className="h-11 cursor-pointer rounded-xl border-0 px-5 font-sans text-sm font-extrabold text-white shadow-md" style={{ background: dam }}>{tr("Làm tiếp", "Continuer", "Keep going")}</button>
            </div>
          </div>
        </div>, document.body)}
    </div>
  );
}

/* Một phương án dạng radio, có nền khi chọn (09/12). tt: null | 'dung' | 'sai' | 'dapAn' (sau khi chấm). */
/* Các câu cùng dạng trên tờ đề. 25/12 (chủ dự án: « cho thành hết nửa màn hình còn lại bên phải… không để khung »):
   cả cột câu hỏi là một tờ giấy trắng, câu ngăn bằng gạch mảnh, không còn thẻ bo góc. */
const TO_GIAY = "border-0 border-t border-solid border-line";

/* Một thanh ký tự có dấu cho cả nhóm câu điền (trước mỗi câu một thanh), dính ở đầu cột khi cuộn. Chèn đúng
   chỗ con trỏ của ô đang gõ; chưa bấm vào ô nào thì vào ô trống đầu tiên. Gửi sự kiện input để React nhận. */
function ThanhDau() {
  const cuoi = useRef(null);
  useEffect(() => {
    const nho = (e) => { if (e.target.matches?.("input[data-o-tra-loi]")) cuoi.current = e.target; };
    document.addEventListener("focusin", nho);
    return () => document.removeEventListener("focusin", nho);
  }, []);
  const chen = (k) => {
    const ds = [...document.querySelectorAll("[data-man-doc] input[data-o-tra-loi]")].filter((x) => !x.disabled);
    const o = ds.includes(document.activeElement) ? document.activeElement : ds.includes(cuoi.current) ? cuoi.current : ds.find((x) => !x.value) || ds[0];
    if (!o) return;
    const v = o.value, a = o.selectionStart ?? v.length, b = o.selectionEnd ?? v.length;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(o, v.slice(0, a) + k + v.slice(b));
    o.dispatchEvent(new Event("input", { bubbles: true }));
    requestAnimationFrame(() => { o.focus(); o.setSelectionRange(a + k.length, a + k.length); });
  };
  return (
    <div role="group" aria-label={tr("Ký tự có dấu", "Caractères accentués", "Accented characters")}
      className="sticky top-2 z-10 mb-2.5 flex gap-0.5 overflow-x-auto rounded-xl border border-solid border-line bg-surface p-1 shadow-sm [scrollbar-width:none]">
      {DAU_PHAP.map((k) => (
        <button key={k} type="button" lang="fr" onMouseDown={(e) => e.preventDefault()} onClick={() => chen(k)}
          className="h-9 min-w-9 flex-1 cursor-pointer rounded-lg border-0 bg-transparent font-sans text-[17px] font-semibold text-ink transition-colors hover:bg-surface2 active:bg-primary-soft">{k}</button>
      ))}
    </div>
  );
}

/* Phương án ngắn (tu / vous, le / la…) xếp hai cột như tờ đề; có ảnh hoặc dài thì mỗi phương án một dòng. */
export const luoiChon = (q) => {
  /* Phương án CHỈ là hình (chữ A, B, C đã nằm trong vòng tròn): xếp lưới theo bề rộng cột, khỏi cuộn dài. */
  if (q.optionImages?.length && q.options?.every((o, j) => q.optionImages[j] && o === String.fromCharCode(65 + j))) return "grid gap-1.5 grid-cols-[repeat(auto-fill,minmax(190px,1fr))]";
  const dai = q.optionImages?.some(Boolean) ? 99 : Math.max(0, ...(q.options || []).map((o) => String(o).length));
  return "grid gap-1.5 " + (dai <= 9 ? (q.options?.length === 3 ? "sm:grid-cols-3" : "grid-cols-2") : dai <= 22 ? "sm:grid-cols-2" : "");
};

/* Một phương án: chữ cái nằm trong vòng tròn như phiếu trả lời. `tt`: dung | sai | dapAn (đáp án của câu làm sai). */
export function HangChon({ chon, tt = null, khoa = false, onChon, nhan = null, children }) {
  const xanh = tt === "dung" || tt === "dapAn";
  const vien = xanh ? "border-ok bg-ok-soft" : tt === "sai" ? "border-danger bg-danger-soft" : chon ? "border-[color:var(--mau-kn,var(--mcf-primary))] bg-surface2" : "border-transparent bg-transparent" + (khoa ? "" : " hover:bg-surface2");
  const vong = tt === "dung" ? "border-ok bg-ok text-white" : tt === "dapAn" ? "border-ok bg-surface text-ok" : tt === "sai" ? "border-danger bg-danger text-white"
    : chon ? "border-[color:var(--mau-kn,var(--mcf-primary))] bg-[color:var(--mau-kn,var(--mcf-primary))] text-white" : "border-line-strong bg-surface text-soft";
  return (
    <button type="button" role="radio" aria-checked={!!chon} disabled={khoa} onClick={onChon}
      className={"flex w-full items-center gap-3 rounded-xl border border-solid px-2.5 py-2 text-left font-sans text-base leading-snug text-ink transition-colors " + vien + (khoa ? " cursor-default" : " cursor-pointer")}>
      <span aria-hidden className={"grid h-7 w-7 shrink-0 place-items-center rounded-full border-[1.5px] border-solid text-[13px] font-bold transition-colors " + vong}>
        {nhan ?? (chon ? <span className="block h-2 w-2 rounded-full bg-current" /> : null)}
      </span>
      <span className={"min-w-0 flex-1 " + (chon || xanh ? "font-semibold" : "")}>{children}</span>
      {xanh ? <CheckCircle2 size={18} aria-label={tr("Đáp án đúng", "Bonne réponse", "Correct answer")} className="shrink-0 text-ok" /> : tt === "sai" ? <XCircle size={18} aria-label={tr("Sai", "Faux", "Wrong")} className="shrink-0 text-danger" /> : null}
    </button>
  );
}

function NutSo({ c, so, phan = 0, dang, daNop, dam, onClick, to = false }) {
  const mauChu = daNop && c.dung === true ? "bg-ok-soft text-ok" : daNop && c.dung === false ? "bg-danger-soft text-danger" : c.xong ? "bg-primary-soft text-primary" : "bg-transparent text-soft hover:bg-surface2";
  return (
    <button type="button" onClick={onClick} aria-current={dang ? "true" : undefined}
      aria-label={phan ? tr(`Tới phần ${phan}, câu ${so}`, `Aller à la partie ${phan}, question ${so}`, `Go to part ${phan}, question ${so}`) : tr(`Tới câu ${so}`, `Aller à la question ${so}`, `Go to question ${so}`)}
      className={"grid shrink-0 cursor-pointer place-items-center rounded-full border-0 font-sans text-xs font-bold tabular-nums transition-colors " + (to ? "h-9 w-full rounded-xl" : "h-8 w-8") + " " + (dang ? "text-white" : mauChu)}
      style={dang ? { background: dam } : undefined}>{so}</button>
  );
}

/* Báo lỗi / góp ý: về cả bài hoặc một câu. Ghi qua RPC bao_loi_bai (migration 274). */
function BaoLoi({ ex, cau, soTrongPhan, cauDang, api, onDong }) {
  const [ve, setVe] = useState(cauDang ?? "");
  const [loai, setLoai] = useState("sai_dap_an");
  const [ghiChu, setGhiChu] = useState("");
  const [tt, setTt] = useState(null);   // null | 'dang' | 'xong' | 'het' | 'dang_nhap' | 'loi'
  const tenLoai = { sai_de: tr("Sai đề", "Énoncé erroné", "Wrong prompt"), sai_dap_an: tr("Sai đáp án", "Réponse erronée", "Wrong answer"), chinh_ta: tr("Lỗi chính tả", "Faute de frappe", "Typo"), gop_y: tr("Góp ý", "Suggestion", "Suggestion"), khac: tr("Khác", "Autre", "Other") };
  const gui = async () => {
    setTt("dang");
    const r = await api({ exerciseId: ex.id, questionId: ve || null, loai, ghiChu: ghiChu.trim() });
    setTt(r.ok ? "xong" : r.ly_do);
  };
  return createPortal(
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={onDong}>
      <div role="dialog" aria-modal="true" aria-label={tr("Báo lỗi / Góp ý", "Signaler / Suggérer", "Report / Feedback")} onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-surface p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="m-0 text-lg font-extrabold text-ink">{tr("Báo lỗi / Góp ý", "Signaler / Suggérer", "Report / Feedback")}</h2>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink"><X size={16} /></button>
        </div>
        {tt === "xong" ? (
          <div className="text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-ok-soft text-ok"><Check size={22} /></span>
            <p className="m-0 mt-3 text-sm font-semibold text-ink">{tr("Cảm ơn bạn! Giáo viên sẽ xem phản hồi này.", "Merci ! Un enseignant va lire votre retour.", "Thank you! A teacher will read your feedback.")}</p>
            <button type="button" onClick={onDong} className="mt-4 h-10 cursor-pointer rounded-xl border-0 bg-primary px-5 font-sans text-sm font-bold text-on-primary">{tr("Đóng", "Fermer", "Close")}</button>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (ghiChu.trim() && tt !== "dang") gui(); }}>
            {cau.length > 0 && <label className="block text-xs font-extrabold uppercase tracking-wide text-soft">
              {tr("Về", "Concerne", "About")}
              <select value={ve} onChange={(e) => setVe(e.target.value)}
                className="mt-1.5 block w-full rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm font-semibold normal-case tracking-normal text-ink">
                <option value="">{tr("Cả bài", "Tout l'exercice", "Whole exercise")}</option>
                {cau.map((c, i) => {
                  const p = soTrongPhan(c.id);   // bài Nói nhiều phần: gọi câu đúng như trên màn hình
                  return <option key={c.id} value={c.id}>{p ? tr(`Phần ${p[0]}, câu ${p[1]}`, `Partie ${p[0]}, question ${p[1]}`, `Part ${p[0]}, question ${p[1]}`) : tr(`Câu ${i + 1}`, `Question ${i + 1}`, `Question ${i + 1}`)}</option>;
                })}
              </select>
            </label>}
            <div className={(cau.length > 0 ? "mt-3 " : "") + "flex flex-wrap gap-1.5"}>
              {LOAI_BAO_LOI.map((l) => (
                <button key={l} type="button" onClick={() => setLoai(l)} aria-pressed={loai === l}
                  className={"h-8 cursor-pointer rounded-full border border-solid px-3 font-sans text-xs font-bold " + (loai === l ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-soft hover:text-ink")}>{tenLoai[l]}</button>
              ))}
            </div>
            <textarea value={ghiChu} maxLength={1000} rows={4} onChange={(e) => setGhiChu(e.target.value)}
              placeholder={tr("Mô tả ngắn lỗi hoặc góp ý của bạn…", "Décrivez brièvement le problème ou votre idée…", "Briefly describe the problem or your idea…")}
              className="mt-3 block w-full resize-y rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm text-ink" />
            {tt && tt !== "dang" && (
              <p className="m-0 mt-2 text-xs font-bold text-danger">
                {tt === "het" ? tr("Bạn đã gửi 20 phản hồi trong 24 giờ.", "20 signalements en 24 h atteints.", "20 reports in 24 h reached.")
                  : tt === "dang_nhap" ? tr("Cần đăng nhập để gửi.", "Connexion requise.", "Please sign in to send.")
                  : tr("Chưa gửi được, thử lại nhé.", "Échec de l'envoi, réessayez.", "Could not send, try again.")}
              </p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={onDong} className="h-10 cursor-pointer rounded-xl border-0 bg-transparent px-4 font-sans text-sm font-bold text-soft hover:text-ink">{tr("Huỷ", "Annuler", "Cancel")}</button>
              <button type="submit" disabled={!ghiChu.trim() || tt === "dang"} className="h-10 cursor-pointer rounded-xl border-0 bg-primary px-5 font-sans text-sm font-bold text-on-primary disabled:cursor-default disabled:opacity-50">
                {tt === "dang" ? tr("Đang gửi…", "Envoi…", "Sending…") : tr("Gửi", "Envoyer", "Send")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>, document.body);
}
